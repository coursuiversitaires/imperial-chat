// 🏰 خادم إمبراطورية الدردشة الرئيسي (Main Server)

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { Pool } = require('pg');
const Redis = require('redis');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

// استيراد الخدمات
const { RankService, RANKS, checkPermission } = require('./03-RANK-SYSTEM');
const { AutoModBot, WelcomeBot } = require('./04-AUTOMOD-BOT');
const { StoreService, CurrencySystem } = require('./05-STORE-ECONOMY');

// ============================================================
// ⚙️ إعداد الخادم الأساسي
// ============================================================

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// قاعدة البيانات
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Redis
const redisClient = Redis.createClient({
  url: process.env.REDIS_URL
});

redisClient.connect();

// ============================================================
// 🔐 Middleware للمصادقة
// ============================================================

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'لا يوجد توكن' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.db = pgPool;
    req.redis = redisClient;
    next();
  } catch (error) {
    res.status(401).json({ error: 'توكن غير صحيح' });
  }
};

// ============================================================
// 🔑 Routes للمصادقة
// ============================================================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, username, password } = req.body;

    // التحقق من البيانات
    if (!email || !username || !password) {
      return res.status(400).json({ error: 'بيانات ناقصة' });
    }

    // فحص وجود المستخدم
    const existingUser = await pgPool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'المستخدم موجود بالفعل' });
    }

    // إنشاء حساب جديد
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pgPool.query(
      `INSERT INTO users (email, username, password_hash, rank, total_points, gold_balance)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, username, rank`,
      [email, username, hashedPassword, 'member', 0, 100]
    );

    const user = result.rows[0];

    // إنشاء توكن
    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    res.json({ success: true, user, token });
  } catch (error) {
    console.error('خطأ في التسجيل:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'بيانات ناقصة' });
    }

    const result = await pgPool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (!result.rows.length) {
      return res.status(401).json({ error: 'بيانات غير صحيحة' });
    }

    const user = result.rows[0];
    const bcrypt = require('bcrypt');
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'بيانات غير صحيحة' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    // تحديث حالة المستخدم
    await pgPool.query(
      'UPDATE users SET is_online = true, last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    res.json({ success: true, user, token });
  } catch (error) {
    console.error('خطأ في الدخول:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// 📊 Routes للرتب والنقاط
// ============================================================

app.get('/api/user/rank', authMiddleware, async (req, res) => {
  try {
    const rankService = new RankService(pgPool, redisClient);
    const userRank = await rankService.getUserRank(req.user.id);
    const permissions = rankService.getPermissions(userRank.rank);
    const features = rankService.getFeatures(userRank.rank);

    res.json({
      rank: userRank.rank,
      points: userRank.points,
      permissions,
      features
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/user/check-promotion', authMiddleware, async (req, res) => {
  try {
    const rankService = new RankService(pgPool, redisClient);
    const result = await rankService.checkAndPromoteUser(req.user.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// 🏪 Routes للمتجر
// ============================================================

app.get('/api/store/items', async (req, res) => {
  try {
    const storeService = new StoreService(pgPool);
    const items = await storeService.getAllItems();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/store/purchase', authMiddleware, async (req, res) => {
  try {
    const { itemId, paymentMethod } = req.body;
    const storeService = new StoreService(pgPool);
    const result = await storeService.purchaseItem(req.user.id, itemId, paymentMethod);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/user/inventory', authMiddleware, async (req, res) => {
  try {
    const storeService = new StoreService(pgPool);
    const inventory = await storeService.getUserInventory(req.user.id);
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/gift/send', authMiddleware, async (req, res) => {
  try {
    const { toUserId, giftId } = req.body;
    const storeService = new StoreService(pgPool);
    const result = await storeService.sendGift(req.user.id, toUserId, giftId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================
// 💰 Routes للعملات
// ============================================================

app.post('/api/currency/transfer', authMiddleware, async (req, res) => {
  try {
    const { toUserId, amount } = req.body;
    const currencyService = new CurrencySystem(pgPool);
    const result = await currencyService.transferGold(req.user.id, toUserId, amount);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================
// 🔐 Routes للأدمن فقط
// ============================================================

app.get('/api/admin/stats', authMiddleware, async (req, res) => {
  try {
    // التحقق من صلاحيات الأدمن
    const userResult = await pgPool.query(
      'SELECT is_super_admin FROM users WHERE id = $1',
      [req.user.id]
    );

    if (!userResult.rows[0]?.is_super_admin) {
      return res.status(403).json({ error: 'صلاحيات غير كافية' });
    }

    // جلب الإحصائيات
    const stats = {
      totalUsers: 0,
      onlineUsers: 0,
      totalMessages: 0,
      bannedUsers: 0
    };

    const usersResult = await pgPool.query('SELECT COUNT(*) FROM users');
    stats.totalUsers = parseInt(usersResult.rows[0].count);

    const onlineResult = await pgPool.query('SELECT COUNT(*) FROM users WHERE is_online = true');
    stats.onlineUsers = parseInt(onlineResult.rows[0].count);

    const messagesResult = await pgPool.query('SELECT COUNT(*) FROM messages');
    stats.totalMessages = parseInt(messagesResult.rows[0].count);

    const bannedResult = await pgPool.query('SELECT COUNT(*) FROM users WHERE is_banned = true');
    stats.bannedUsers = parseInt(bannedResult.rows[0].count);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// 🔌 Socket.io - الدردشة الفورية
// ============================================================

// تهيئة الخدمات
const autoModBot = new AutoModBot(pgPool, io);
const welcomeBot = new WelcomeBot(io);
const rankService = new RankService(pgPool, redisClient);

autoModBot.start();

// الاتصالات
io.on('connection', (socket) => {
  console.log(`✅ مستخدم جديد متصل: ${socket.id}`);

  // الحصول على معلومات المستخدم من الـ Token
  socket.on('authenticate', async (token) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.username = decoded.username;

      // تحديث حالة المستخدم
      await pgPool.query(
        'UPDATE users SET is_online = true WHERE id = $1',
        [socket.userId]
      );

      // إضافة إلى قائمة المتصلين
      await redisClient.setex(`user:online:${socket.userId}`, 3600, JSON.stringify({
        userId: socket.userId,
        username: socket.username,
        socketId: socket.id,
        connectedAt: new Date()
      }));

      io.emit('user_online', { userId: socket.userId, username: socket.username });
    } catch (error) {
      console.error('خطأ في المصادقة:', error);
    }
  });

  // الانضمام لغرفة
  socket.on('join_room', async (roomId) => {
    socket.join(`room:${roomId}`);
    console.log(`👤 ${socket.username} انضم إلى الغرفة ${roomId}`);

    io.to(`room:${roomId}`).emit('user_joined', {
      username: socket.username,
      userId: socket.userId
    });

    // ترحيب المستخدم
    welcomeBot.welcomeNewUser(socket.userId, roomId, socket.username);
  });

  // استقبال رسالة
  socket.on('message', async (data) => {
    try {
      const { text, roomId } = data;

      // فحص الرسالة
      const analysis = await autoModBot.analyzeMessage({ text }, socket.userId, roomId);

      if (!analysis.isSafe) {
        // تطبيق الإجراء
        const actionResult = await autoModBot.executeAction(
          analysis.action,
          socket.userId,
          roomId,
          analysis
        );

        if (!actionResult.allowed) {
          return socket.emit('message_filtered', {
            reason: analysis.violations,
            severity: analysis.severity
          });
        }
      }

      // حفظ الرسالة
      const messageResult = await pgPool.query(
        `INSERT INTO messages (sender_id, room_id, message_text, created_at)
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
         RETURNING id, created_at`,
        [socket.userId, roomId, text]
      );

      const message = messageResult.rows[0];

      // إضافة نقاط
      const promotion = await rankService.addPointsForMessage(socket.userId, roomId);

      // بث الرسالة
      io.to(`room:${roomId}`).emit('new_message', {
        id: message.id,
        author: socket.username,
        userId: socket.userId,
        text: text,
        roomId: roomId,
        timestamp: message.created_at,
        promotion: promotion?.promoted ? {
          newRank: promotion.newRank,
          newRankName: promotion.newRankName
        } : null
      });
    } catch (error) {
      console.error('خطأ في إرسال الرسالة:', error);
      socket.emit('error', { message: error.message });
    }
  });

  // الإعجاب بالرسالة
  socket.on('like_message', async (messageId) => {
    try {
      await pgPool.query(
        `UPDATE messages 
         SET likes_count = likes_count + 1,
             likes_by = array_append(likes_by, $1)
         WHERE id = $2`,
        [socket.userId, messageId]
      );

      io.emit('message_liked', { messageId, userId: socket.userId });
    } catch (error) {
      console.error('خطأ في الإعجاب:', error);
    }
  });

  // المكالمة الصوتية
  socket.on('start_voice_call', (data) => {
    const { recipientId, roomId } = data;
    io.to(`user:${recipientId}`).emit('incoming_voice_call', {
      callerId: socket.userId,
      callerName: socket.username,
      roomId: roomId
    });
  });

  // مكالمة الفيديو
  socket.on('start_video_call', (data) => {
    const { recipientId, roomId } = data;
    io.to(`user:${recipientId}`).emit('incoming_video_call', {
      callerId: socket.userId,
      callerName: socket.username,
      roomId: roomId
    });
  });

  // قبول المكالمة
  socket.on('accept_call', (data) => {
    const { callerId, roomId } = data;
    io.to(`user:${callerId}`).emit('call_accepted', {
      accepterId: socket.userId,
      accepterName: socket.username
    });
  });

  // إنهاء الاتصال
  socket.on('disconnect', async () => {
    try {
      await pgPool.query(
        'UPDATE users SET is_online = false WHERE id = $1',
        [socket.userId]
      );

      await redisClient.del(`user:online:${socket.userId}`);

      io.emit('user_offline', { userId: socket.userId, username: socket.username });
      console.log(`🔴 المستخدم ${socket.username} قطع الاتصال`);
    } catch (error) {
      console.error('خطأ في قطع الاتصال:', error);
    }
  });
});

// ============================================================
// 🚀 بدء تشغيل الخادم
// ============================================================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`
    🏰 إمبراطورية الدردشة العربية
    ================================
    🚀 الخادم يعمل على المنفذ: ${PORT}
    🌐 الرابط: http://localhost:${PORT}
    🔌 Socket.io: ws://localhost:${PORT}
    ================================
  `);
});

// معالجة الأخطاء العامة
process.on('unhandledRejection', (err) => {
  console.error('❌ خطأ غير معالج:', err);
});

process.on('uncaughtException', (err) => {
  console.error('❌ استثناء غير معالج:', err);
  process.exit(1);
});

module.exports = server;
