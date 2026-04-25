# 🏰 إمبراطورية الدردشة العربية
## منصة دردشة متكاملة مع نظام اقتصادي وصلاحيات مطلقة

---

## 📋 فهرس الملفات والمشروع

```
imperial-chat/
├── 01-ARCHITECTURE-DIAGRAM.md       # المخطط الهندسي الكامل
├── 02-DATABASE-MODELS.js             # نماذج قاعدة البيانات
├── 03-RANK-SYSTEM.js                 # نظام الرتب والصلاحيات
├── 04-AUTOMOD-BOT.js                 # بوت الحماية الذكي
├── 05-STORE-ECONOMY.js               # نظام المتجر والاقتصاد
├── server.js                         # خادم Node.js الرئيسي
├── frontend/                         # تطبيق React
└── database/                         # سكريبتات قاعدة البيانات
```

---

## 🚀 المميزات الرئيسية

### 1️⃣ **نظام الهوية والرتب المتقدم**
```
✅ 6 رتب أساسية + Super Admin
✅ ترقية تلقائية بناءً على:
   - عدد الرسائل
   - ساعات التواجد
   - نقاط التفاعل
✅ صلاحيات مختلفة لكل رتبة
✅ تاج ولون مميز لكل رتبة
```

### 2️⃣ **التواصل المتعدد الوسائط**
```
✅ دردشة نصية فورية
✅ مكالمات صوتية (WebRTC)
✅ مكالمات فيديو عالية الجودة
✅ مشاركة الملفات والصور
✅ التحكم في المكالمات من الأدمن
```

### 3️⃣ **المتجر والنظام الاقتصادي**
```
✅ 5 فئات سلع متنوعة
✅ عملات افتراضية (Gold/Credits)
✅ نظام هدايا الذهب
✅ تحويل ذهب بين الأعضاء
✅ شراء وتفعيل السلع فوراً
```

### 4️⃣ **بوت الحماية الذكي**
```
✅ تصفية الكلمات البذيئة تلقائياً
✅ منع الروابط الإعلانية
✅ حظر السبام والرسائل المتكررة
✅ كتم الصوت والطرد والحظر
✅ تنبيهات فورية للمستخدمين
```

### 5️⃣ **الملف الشخصي المتقدم**
```
✅ صور متعددة
✅ إطار صورة مزخرف
✅ لقب براق
✅ خلفية ملف شخصي
✅ أغنية ترحيبية
✅ جدار تعليقات
✅ عرض الأوسمة والهدايا
```

### 6️⃣ **صلاحيات صاحب الموقع**
```
✅ رصيد ذهب غير محدود
✅ حصانة من الحظر
✅ رؤية الرسائل المحذوفة
✅ تفعيل/تعطيل الميزات
✅ إدارة الأدمن
✅ عرض الإحصائيات
✅ التحكم في جميع الإعدادات
```

---

## 🛠️ المتطلبات التقنية

### الخادم (Backend)
```bash
Node.js >= 14.0
Express.js >= 4.17
Socket.io >= 4.0
PostgreSQL >= 12
MongoDB >= 4.0
Redis >= 6.0
```

### العميل (Frontend)
```bash
React >= 17.0
Redux >= 4.0
Tailwind CSS >= 3.0
WebRTC >= Latest
```

---

## 📥 التثبيت والإعداد

### 1. استنساخ المشروع
```bash
git clone https://github.com/yourusername/imperial-chat.git
cd imperial-chat
```

### 2. تثبيت المكتبات
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. إعداد قاعدة البيانات
```bash
# إنشاء قاعدة البيانات
createdb imperial_chat

# تشغيل السكريبتات
psql imperial_chat < database/schema.sql
```

### 4. متغيرات البيئة (.env)
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/imperial_chat
MONGODB_URL=mongodb://localhost:27017/imperial_chat
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=7d

# WebRTC
TURN_SERVER=your_turn_server
STUN_SERVER=your_stun_server

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_password

# Payment (Optional)
STRIPE_KEY=your_stripe_key
```

### 5. تشغيل المشروع
```bash
# تشغيل الخادم
npm run server

# تشغيل الواجهة الأمامية
npm run dev

# في نافذة أخرى - تشغيل بوت الحماية
npm run bot
```

---

## 💡 أمثلة الاستخدام

### استدعاء API للشراء
```javascript
// شراء سلعة من المتجر
POST /api/store/purchase
{
  "itemId": "frame_gold",
  "paymentMethod": "gold"
}

Response:
{
  "success": true,
  "message": "تم شراء ✨ إطار ذهبي بنجاح",
  "newBalance": 450
}
```

### إرسال رسالة مع التحقق من الحماية
```javascript
// على Socket.io
socket.emit('message', {
  text: 'مرحباً يا جميع!',
  roomId: 'general',
  type: 'text'
});

// الخادم يفحص الرسالة
// يطبق الإجراء المناسب
```

### تحويل ذهب
```javascript
// تحويل 50 ذهب لمستخدم آخر
POST /api/currency/transfer
{
  "toUserId": "user_id_here",
  "amount": 50,
  "note": "هدية"
}
```

### التحقق من الرتبة والصلاحيات
```javascript
// الحصول على صلاحيات المستخدم
GET /api/user/permissions

Response:
{
  "rank": "gold",
  "permissions": {
    "can_create_room": true,
    "can_moderate": true,
    "can_see_deleted_messages": true,
    "voice_call_duration": -1,
    "video_call_duration": -1
  },
  "features": {
    "gold_per_message": 5,
    "daily_gold_reward": 100,
    "gift_multiplier": 1.5,
    "store_discount": 10
  }
}
```

---

## 📊 نقاط الترقية الإجمالية

```
إجمالي النقاط = 
  (عدد الرسائل × 1) +
  (ساعات التواجد × 2) +
  (الرسائل المعجبة × 5) +
  (الهدايا المستلمة × 10)

الرتب:
┌─────────────┬───────┬──────────┬────────┐
│ الرتبة      │ نقاط  │ الإيموجي │ اللون  │
├─────────────┼───────┼──────────┼────────┤
│ زائر        │ 0     │ 👤       │ رمادي  │
│ عضو         │ 100   │ ⭐       │ أزرق   │
│ فضي         │ 500   │ 🥈       │ فضي    │
│ ذهبي        │ 1500  │ 🥇       │ ذهبي   │
│ ماسي        │ 3000  │ 💎       │ سماوي  │
│ ملك الشات   │ 5000  │ 👑       │ بنفسجي │
└─────────────┴───────┴──────────┴────────┘
```

---

## 🔐 معادلات الأمان والحماية

### قواعد تصفية الرسائل
```
1. فحص الكلمات البذيئة
2. البحث عن الروابط الإعلانية
3. اكتشاف السبام والرسائل المتكررة
4. تحليل السلوك المريب
5. منع محاولات الحقن والتصيد
```

### مستويات الإجراء
```
تحذير واحد  → تصفية الرسالة فقط
تحذيرات متعددة → تحذير المستخدم
3+ انتهاكات → كتم صوت مؤقت (5 دقائق)
انتهاكات متكررة → طرد من الغرفة
عصاة → حظر دائم
```

---

## 📈 الإحصائيات والتقارير

### عرض الإحصائيات (Super Admin فقط)
```javascript
GET /api/admin/stats

Response:
{
  "totalUsers": 5243,
  "onlineUsers": 1247,
  "totalRooms": 15,
  "totalMessages": 234567,
  "totalTransactions": 12345,
  "topSellingItems": [
    { "name": "إطار ذهبي", "sold": 234 },
    { "name": "إطار ألماسي", "sold": 156 }
  ],
  "totalGoldSpent": 45000,
  "bannedUsers": 23,
  "warnings": 456
}
```

---

## 🔄 معادلات الاقتصاد

### نظام الذهب
```
الحصول على الذهب:
- رسالة واحدة    = 1-20 ذهب (حسب الرتبة)
- مكافأة يومية   = 0-500 ذهب (حسب الرتبة)
- هدايا من الآخرين = متغير
- الشحن الحقيقي    = 1000+ ذهب

إنفاق الذهب:
- سلع المتجر     = 10-500 ذهب
- إرسال هدايا    = 10-100 ذهب
- خدمات خاصة     = متغير

التخفيفات حسب الرتبة:
- زائر/عضو  = 0%
- فضي       = 5%
- ذهبي      = 10%
- ماسي      = 20%
- ملك       = 30%
```

---

## 🌐 معايير البيانات الشاملة

### معايير الأمان
```
✅ تشفير كلمات المرور (bcrypt)
✅ JWT للمصادقة
✅ HTTPS/WSS للاتصالات
✅ تشفير البيانات في الراحة
✅ حد السرعة على الطلبات
✅ عزل المعاملات في قاعدة البيانات
```

### معايير الأداء
```
✅ Redis للتخزين المؤقت
✅ CDN للملفات الثابتة
✅ ضغط الرسائل
✅ Lazy Loading للصور
✅ Pagination للقوائم
```

---

## 📝 هيكل قاعدة البيانات

### الجداول الأساسية
```sql
-- المستخدمون
users (id, email, username, password_hash, rank, points, gold_balance, ...)

-- الرتب
ranks (id, rank_key, rank_name, min_points, permissions, ...)

-- الغرف
rooms (id, room_name, room_slug, creator_id, members_count, ...)

-- الرسائل
messages (id, sender_id, room_id, message_text, created_at, ...)

-- سلع المتجر
store_items (id, item_name, category, price_in_gold, rarity, ...)

-- مخزون المستخدم
user_inventory (user_id, item_id, quantity, activated_at, expires_at, ...)

-- المعاملات المالية
transactions (user_id, transaction_type, amount, currency, status, ...)

-- الهدايا
user_gifts (from_user_id, to_user_id, gift_id, sent_at, ...)

-- التحذيرات
user_warnings (user_id, room_id, violation_type, details, ...)

-- الحظر
user_bans (user_id, reason, banned_at, banned_by, ...)
```

---

## 🔗 روابط مفيدة

- [WebRTC Documentation](https://webrtc.org/)
- [Socket.io Docs](https://socket.io/docs/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)

---

## 🤝 المساهمة

نرحب بمساهماتك! من فضلك:

1. Fork المشروع
2. أنشئ فرع جديد (`git checkout -b feature/AmazingFeature`)
3. Commit تغييراتك (`git commit -m 'Add some AmazingFeature'`)
4. Push إلى الفرع (`git push origin feature/AmazingFeature`)
5. افتح Pull Request

---

## 📄 الترخيص

هذا المشروع مرخص تحت MIT License - انظر ملف [LICENSE](LICENSE) للتفاصيل.

---

## 📞 الدعم والتواصل

- 📧 البريد الإلكتروني: support@imperialchat.com
- 💬 Discord: discord.gg/imperialchat
- 🐛 Report Issues: github.com/imperialchat/issues

---

**تم تطويره بـ ❤️ من أجل مجتمع الدردشة العربية**

🏰 **إمبراطورية الدردشة - حيث يلتقي الجميع**
