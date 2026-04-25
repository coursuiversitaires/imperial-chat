// 🏰 نظام الرتب والصلاحيات المتقدم (Rank & Permission System)

const { Pool } = require('pg');
const Redis = require('redis');

// ============================================================
// 1️⃣ تعريف الرتب والصلاحيات (Rank Definitions)
// ============================================================

const RANKS = {
  VISITOR: {
    id: 'zair',
    name: 'زائر',
    emoji: '👤',
    color: '#888888',
    crown: '⭕',
    min_points: 0,
    min_messages: 0,
    min_hours: 0,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: false,
      can_moderate: false,
      can_see_deleted_messages: false,
      can_gift: false,
      can_buy_items: false,
      can_broadcast: false,
      daily_message_limit: 50,
      max_messages_per_minute: 5,
      voice_call_duration: 0, // ممنوع
      video_call_duration: 0 // ممنوع
    },
    features: {
      gold_per_message: 0,
      daily_gold_reward: 0,
      gift_multiplier: 0,
      store_discount: 0
    }
  },

  MEMBER: {
    id: 'member',
    name: 'عضو',
    emoji: '⭐',
    color: '#3B82F6',
    crown: '⭐',
    min_points: 100,
    min_messages: 10,
    min_hours: 0.5,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: false,
      can_moderate: false,
      can_see_deleted_messages: false,
      can_gift: true,
      can_buy_items: true,
      can_broadcast: false,
      daily_message_limit: 200,
      max_messages_per_minute: 10,
      voice_call_duration: 30, // 30 دقيقة
      video_call_duration: 10 // 10 دقائق
    },
    features: {
      gold_per_message: 1,
      daily_gold_reward: 5,
      gift_multiplier: 1.0,
      store_discount: 0
    }
  },

  SILVER: {
    id: 'silver',
    name: 'فضي',
    emoji: '🥈',
    color: '#C0C0C0',
    crown: '🥈',
    min_points: 500,
    min_messages: 100,
    min_hours: 5,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: true,
      can_moderate: false,
      can_see_deleted_messages: false,
      can_gift: true,
      can_buy_items: true,
      can_broadcast: true, // واحدة يومياً
      daily_message_limit: 500,
      max_messages_per_minute: 20,
      voice_call_duration: 120,
      video_call_duration: 60
    },
    features: {
      gold_per_message: 2,
      daily_gold_reward: 25,
      gift_multiplier: 1.2,
      store_discount: 5
    }
  },

  GOLD: {
    id: 'gold',
    name: 'ذهبي',
    emoji: '🥇',
    color: '#FFD700',
    crown: '🥇',
    min_points: 1500,
    min_messages: 500,
    min_hours: 20,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: true,
      can_moderate: true,
      can_see_deleted_messages: true,
      can_gift: true,
      can_buy_items: true,
      can_broadcast: true, // 3 مرات يومياً
      daily_message_limit: -1, // غير محدود
      max_messages_per_minute: 30,
      voice_call_duration: -1,
      video_call_duration: -1
    },
    features: {
      gold_per_message: 5,
      daily_gold_reward: 100,
      gift_multiplier: 1.5,
      store_discount: 10
    }
  },

  DIAMOND: {
    id: 'diamond',
    name: 'ماسي',
    emoji: '💎',
    color: '#00FFFF',
    crown: '💎',
    min_points: 3000,
    min_messages: 1000,
    min_hours: 50,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: true,
      can_moderate: true,
      can_see_deleted_messages: true,
      can_gift: true,
      can_buy_items: true,
      can_broadcast: true, // غير محدود
      daily_message_limit: -1,
      max_messages_per_minute: -1,
      voice_call_duration: -1,
      video_call_duration: -1,
      can_unban_users: true
    },
    features: {
      gold_per_message: 10,
      daily_gold_reward: 250,
      gift_multiplier: 2.0,
      store_discount: 20
    }
  },

  KING: {
    id: 'king',
    name: 'ملك الشات',
    emoji: '👑',
    color: '#FF00FF',
    crown: '👑',
    min_points: 5000,
    min_messages: 5000,
    min_hours: 200,
    permissions: {
      can_send_messages: true,
      can_receive_messages: true,
      can_see_messages: true,
      can_create_room: true,
      can_moderate: true,
      can_see_deleted_messages: true,
      can_gift: true,
      can_buy_items: true,
      can_broadcast: true,
      daily_message_limit: -1,
      max_messages_per_minute: -1,
      voice_call_duration: -1,
      video_call_duration: -1,
      can_unban_users: true,
      can_promote_users: true,
      can_edit_room_settings: true,
      immunity_to_ban: true
    },
    features: {
      gold_per_message: 20,
      daily_gold_reward: 500,
      gift_multiplier: 3.0,
      store_discount: 30
    }
  },

  SUPER_ADMIN: {
    id: 'super_admin',
    name: 'صاحب الامبراطورية',
    emoji: '⚜️',
    color: '#000000',
    crown: '⚜️',
    permissions: {
      can_do_everything: true,
      immunity_to_ban: true,
      unlimited_gold: true,
      can_see_all_deleted_messages: true,
      can_toggle_features: true,
      can_manage_admins: true,
      can_view_analytics: true
    },
    features: {
      gold_per_message: -1,
      daily_gold_reward: -1,
      gift_multiplier: -1,
      store_discount: -1
    }
  }
};

// ============================================================
// 2️⃣ خدمة نظام الرتب (Rank Service)
// ============================================================

class RankService {
  constructor(pgPool, redisClient) {
    this.db = pgPool;
    this.redis = redisClient;
    this.RANKS = RANKS;
  }

  /**
   * حساب النقاط الإجمالية للمستخدم
   * الصيغة: (عدد الرسائل × 1) + (الساعات × 2) + (الرسائل المعجبة × 5)
   */
  async calculateTotalPoints(userId) {
    const query = `
      SELECT 
        message_count,
        online_hours,
        (SELECT COUNT(*) FROM messages WHERE sender_id = $1) as total_messages
      FROM users 
      WHERE id = $1
    `;

    const result = await this.db.query(query, [userId]);
    if (!result.rows.length) return 0;

    const user = result.rows[0];
    const { message_count, online_hours } = user;

    // الحصول على عدد الإعجابات على رسائل المستخدم
    const likesQuery = `
      SELECT COUNT(*) as total_likes
      FROM (
        SELECT unnest(likes_by) as liker_id
        FROM messages
        WHERE sender_id = $1
      ) t
    `;
    const likesResult = await this.db.query(likesQuery, [userId]);
    const totalLikes = likesResult.rows[0]?.total_likes || 0;

    // حساب إجمالي النقاط
    const totalPoints = 
      (message_count * 1) + 
      (Math.floor(online_hours) * 2) + 
      (totalLikes * 5);

    return totalPoints;
  }

  /**
   * الترقية التلقائية - التحقق من استحقاق الترقية
   */
  async checkAndPromoteUser(userId) {
    const currentUser = await this.getUserRank(userId);
    if (!currentUser) return null;

    // حساب النقاط الحالية
    const totalPoints = await this.calculateTotalPoints(userId);

    // العثور على أعلى رتبة مستحقة
    let newRank = RANKS.VISITOR;
    for (const [key, rankDef] of Object.entries(RANKS)) {
      if (key === 'SUPER_ADMIN') continue;

      if (
        totalPoints >= rankDef.min_points &&
        currentUser.message_count >= rankDef.min_messages &&
        currentUser.online_hours >= rankDef.min_hours
      ) {
        newRank = rankDef;
      }
    }

    // إذا تغيرت الرتبة
    if (newRank.id !== currentUser.rank) {
      await this.updateUserRank(userId, newRank.id, totalPoints);
      return {
        promoted: true,
        oldRank: currentUser.rank,
        newRank: newRank.id,
        newRankName: newRank.name
      };
    }

    return { promoted: false };
  }

  /**
   * تحديث رتبة المستخدم
   */
  async updateUserRank(userId, rankId, points) {
    const query = `
      UPDATE users 
      SET rank = $1, total_points = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING rank, total_points
    `;

    const result = await this.db.query(query, [rankId, points, userId]);
    
    // حفظ في الـ Cache
    await this.redis.setex(
      `rank:${userId}`,
      3600, // 1 ساعة
      JSON.stringify({
        rank: rankId,
        points: points,
        updatedAt: new Date()
      })
    );

    return result.rows[0];
  }

  /**
   * الحصول على رتبة المستخدم الحالية
   */
  async getUserRank(userId) {
    // البحث في الـ Cache أولاً
    const cached = await this.redis.get(`rank:${userId}`);
    if (cached) return JSON.parse(cached);

    // البحث في قاعدة البيانات
    const query = `
      SELECT 
        id, rank, total_points, message_count, online_hours
      FROM users 
      WHERE id = $1
    `;

    const result = await this.db.query(query, [userId]);
    if (!result.rows.length) return null;

    const user = result.rows[0];
    const cacheData = {
      id: user.id,
      rank: user.rank,
      points: user.total_points,
      messageCount: user.message_count,
      onlineHours: user.online_hours
    };

    // حفظ في الـ Cache
    await this.redis.setex(`rank:${userId}`, 3600, JSON.stringify(cacheData));

    return cacheData;
  }

  /**
   * الحصول على صلاحيات الرتبة
   */
  getPermissions(rankId) {
    for (const rankDef of Object.values(RANKS)) {
      if (rankDef.id === rankId) {
        return rankDef.permissions;
      }
    }
    return RANKS.VISITOR.permissions;
  }

  /**
   * التحقق من الصلاحية
   */
  hasPermission(rankId, permissionName) {
    const perms = this.getPermissions(rankId);
    return perms[permissionName] === true || perms.can_do_everything === true;
  }

  /**
   * الحصول على ميزات الرتبة الاقتصادية
   */
  getFeatures(rankId) {
    for (const rankDef of Object.values(RANKS)) {
      if (rankDef.id === rankId) {
        return rankDef.features;
      }
    }
    return RANKS.VISITOR.features;
  }

  /**
   * إضافة نقاط للمستخدم عند إرسال رسالة
   */
  async addPointsForMessage(userId, roomId) {
    const userRank = await this.getUserRank(userId);
    const features = this.getFeatures(userRank.rank);

    if (features.gold_per_message > 0) {
      const query = `
        UPDATE users 
        SET 
          total_points = total_points + $1,
          message_count = message_count + 1,
          gold_balance = gold_balance + $2,
          gold_earned = gold_earned + $2
        WHERE id = $3
      `;

      await this.db.query(query, [
        1, // نقطة واحدة
        features.gold_per_message, // الذهب
        userId
      ]);

      // التحقق من الترقية
      return await this.checkAndPromoteUser(userId);
    }
  }

  /**
   * المكافآت اليومية
   */
  async grantDailyReward(userId) {
    const userRank = await this.getUserRank(userId);
    const features = this.getFeatures(userRank.rank);

    if (features.daily_gold_reward > 0) {
      const query = `
        UPDATE users 
        SET 
          gold_balance = gold_balance + $1,
          gold_earned = gold_earned + $1
        WHERE id = $2
      `;

      await this.db.query(query, [features.daily_gold_reward, userId]);
      return { success: true, reward: features.daily_gold_reward };
    }

    return { success: false, reward: 0 };
  }

  /**
   * نقل الذهب بين المستخدمين (للملوك فقط)
   */
  async transferGold(fromUserId, toUserId, amount) {
    const fromUser = await this.getUserRank(fromUserId);

    if (!this.hasPermission(fromUser.rank, 'can_gift')) {
      throw new Error('ليس لديك صلاحية التحويل');
    }

    if (fromUser.goldBalance < amount) {
      throw new Error('رصيد غير كافي');
    }

    // نقل الذهب
    await this.db.query('BEGIN');

    try {
      // خصم من المرسل
      await this.db.query(
        'UPDATE users SET gold_balance = gold_balance - $1 WHERE id = $2',
        [amount, fromUserId]
      );

      // إضافة للمستقبل
      await this.db.query(
        'UPDATE users SET gold_balance = gold_balance + $1 WHERE id = $2',
        [amount, toUserId]
      );

      // تسجيل المعاملة
      await this.db.query(
        `INSERT INTO transactions (user_id, transaction_type, amount, currency, description, related_user_id)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [fromUserId, 'transfer', amount, 'gold', `تحويل ذهب إلى ${toUserId}`, toUserId]
      );

      await this.db.query('COMMIT');
      return { success: true, message: 'تم التحويل بنجاح' };
    } catch (error) {
      await this.db.query('ROLLBACK');
      throw error;
    }
  }

  /**
   * إضافة الحصانة للمستخدم (Super Admin فقط)
   */
  async grantImmunity(adminId, targetUserId) {
    const admin = await this.getUserRank(adminId);

    if (admin.rank !== 'super_admin') {
      throw new Error('صلاحية غير كافية');
    }

    await this.db.query(
      'UPDATE users SET is_banned = false WHERE id = $1',
      [targetUserId]
    );

    return { success: true, message: 'تم رفع الحظر' };
  }

  /**
   * عرض الرسائل المحذوفة (للأدمن فقط)
   */
  async viewDeletedMessages(userId, roomId) {
    const userRank = await this.getUserRank(userId);

    if (!this.hasPermission(userRank.rank, 'can_see_deleted_messages')) {
      throw new Error('لا توجد صلاحية');
    }

    const query = `
      SELECT * FROM messages 
      WHERE room_id = $1 AND is_deleted = true
      ORDER BY created_at DESC
      LIMIT 100
    `;

    const result = await this.db.query(query, [roomId]);
    return result.rows;
  }
}

// ============================================================
// 3️⃣ Middleware للتحقق من الصلاحيات
// ============================================================

const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const rankService = new RankService(req.db, req.redis);
      const userRank = await rankService.getUserRank(userId);

      if (!rankService.hasPermission(userRank.rank, permissionName)) {
        return res.status(403).json({
          error: 'صلاحيات غير كافية',
          required_permission: permissionName
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
};

// ============================================================
// 4️⃣ تصدير الخدمة والـ Middleware
// ============================================================

module.exports = {
  RankService,
  RANKS,
  checkPermission
};
