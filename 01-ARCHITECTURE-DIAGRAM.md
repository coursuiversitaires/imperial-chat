# 🏰 إمبراطورية الدردشة العربية - المخطط الهندسي الكامل

---

## 📊 مخطط البنية التحتية (System Architecture)

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER (Frontend)                    │
│                   React.js + Tailwind + Redux                       │
├──────────────┬──────────────┬──────────────┬──────────────┤
│   Main Chat  │  Store       │   Profile    │   Admin      │
│   Component  │  Component   │   Component  │   Dashboard  │
└──────────────┴──────────────┴──────────────┴──────────────┘
                              ↓
                    WebSocket / HTTPS
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    API GATEWAY & LOAD BALANCER                      │
│                      (Node.js + Express)                            │
├──────────────────────────────────────────────────────────────────────┤
│  ├─ Request Validation      ├─ JWT Auth      ├─ Rate Limiting      │
│  ├─ CORS Configuration      ├─ Error Handler ├─ Logging            │
└──────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                  SERVICE LAYER (Business Logic)                     │
├──────────────┬──────────────┬──────────────┬──────────────┤
│ Auth Service │ Chat Service │ Store Service│ Profile Svc  │
├──────────────┼──────────────┼──────────────┼──────────────┤
│ Rank Service │ Voice/Video  │ Bot Service  │ Payment Svc  │
│              │ (WebRTC)     │ (AutoMod)    │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                   REAL-TIME ENGINE (Socket.io)                      │
│  ├─ Message Broadcasting  ├─ User Status  ├─ Live Notifications   │
│  ├─ Voice/Video Signaling ├─ Presence     ├─ Activity Sync         │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┬──────────────────────┐
        ↓                     ↓                      ↓
    PostgreSQL         MongoDB (Archived)      Redis (Cache)
    (Users/Ranks)      (Old Messages)          (Online Users)
    (Profiles)         (Media)                 (Temp Data)
    (Store Items)      (Logs)                  (Sessions)
    (Transactions)
    
    Database Layer
```

---

## 🔧 مكونات النظام التفصيلية

### **1. طبقة العميل (Frontend)**
```
React App Structure:
├── /pages
│   ├── ChatPage.jsx (الشات الرئيسي)
│   ├── StorePage.jsx (المتجر)
│   ├── ProfilePage.jsx (الملف الشخصي)
│   ├── AdminDashboard.jsx (لوحة التحكم)
│   └── VoiceCallPage.jsx (المكالمات)
├── /components
│   ├── RankBadge.jsx (شارات الرتب)
│   ├── Message.jsx (الرسالة)
│   ├── OnlineUsers.jsx (الأعضاء المتصلين)
│   └── StoreItem.jsx (سلعة المتجر)
├── /services
│   ├── socketService.js (اتصال Socket.io)
│   ├── apiService.js (استدعاءات API)
│   └── voiceService.js (WebRTC)
└── /store (Redux)
    ├── userSlice.js
    ├── chatSlice.js
    └── storeSlice.js
```

### **2. طبقة الخادم (Backend)**
```
Node.js Server Structure:
├── /controllers
│   ├── authController.js (التسجيل والدخول)
│   ├── chatController.js (الرسائل)
│   ├── rankController.js (نظام الرتب)
│   ├── storeController.js (المتجر)
│   └── adminController.js (التحكم)
├── /models
│   ├── User.js (نموذج المستخدم)
│   ├── Message.js (نموذج الرسالة)
│   ├── Rank.js (نموذج الرتبة)
│   ├── StoreItem.js (نموذج المتجر)
│   └── Transaction.js (نموذج المعاملات)
├── /services
│   ├── rankService.js (خدمة الرتب)
│   ├── economyService.js (النظام الاقتصادي)
│   ├── botService.js (البوت الذكي)
│   └── voiceService.js (المكالمات)
├── /middleware
│   ├── auth.js (المصادقة)
│   ├── adminOnly.js (صلاحيات الأدمن)
│   └── rateLimiter.js (حد السرعة)
├── /sockets
│   ├── chatSocket.js (إدارة الشات)
│   ├── voiceSocket.js (إدارة الصوت)
│   └── presenceSocket.js (الحضور)
└── /bots
    ├── autoModBot.js (حماية تلقائية)
    └── welcomeBot.js (الترحيب)
```

### **3. قواعد البيانات**
```
PostgreSQL (أساسي):
├── users (المستخدمون)
├── user_profiles (الملفات الشخصية)
├── ranks (نظام الرتب)
├── rooms (الغرف)
├── store_items (سلع المتجر)
├── user_inventory (مخزون المستخدم)
├── transactions (المعاملات المالية)
└── permissions (الصلاحيات)

MongoDB (أرشيف):
├── messages (الرسائل القديمة)
├── deleted_messages (الرسائل المحذوفة - للأدمن فقط)
├── voice_logs (سجلات المكالمات)
└── audit_logs (سجلات الأمان)

Redis (الذاكرة السريعة):
├── online_users (قائمة المتصلين)
├── user_sessions (جلسات المستخدمين)
├── cache_ranks (تخزين مؤقت للرتب)
└── temp_data (البيانات المؤقتة)
```

### **4. خدمات خارجية**
```
- WebRTC Signaling Server (للمكالمات)
- Stripe API (للدفع الحقيقي - اختياري)
- SendGrid (رسائل البريد الإلكتروني)
- AWS S3 (تخزين الصور والملفات)
- Firebase Cloud Messaging (الإشعارات)
```

---

## 🔄 تدفق البيانات الرئيسي

### **أ. تسجيل دخول المستخدم**
```
1. المستخدم يدخل بريده وكلمة مروره
2. Frontend → API POST /auth/login
3. Backend يتحقق من بيانات المستخدم
4. إنشاء JWT Token
5. إرسال الـ Token للعميل
6. Frontend يحفظ Token في localStorage
7. اتصال WebSocket مع بيانات المستخدم
8. تحديث قائمة الأعضاء المتصلين
9. عرض الغرف والمستخدم مع رتبته
```

### **ب. إرسال رسالة**
```
1. المستخدم يكتب رسالة ويضغط إرسال
2. Frontend → emit("message", {...})
3. Server يتحقق من الرسالة (بوت الحماية)
4. حفظ في قاعدة البيانات
5. broadcast لجميع من في الغرفة
6. تحديث عداد النقاط للمستخدم
7. فحص إذا وصل لنقاط الترقية
8. إذا بلغ: تحديث الرتبة وإظهار إشعار
```

### **ج. شراء من المتجر**
```
1. المستخدم يختار سلعة
2. فحص الذهب الكافي
3. خصم من حسابه
4. إضافة السلعة لـ Inventory
5. حفظ المعاملة في قاعدة البيانات
6. تطبيق التأثير (لون الاسم، إطار، إلخ)
7. إرسال إشعار بالشراء
8. تحديث واجهة المتجر
```

---

## 🔐 نظام الصلاحيات (Permissions)

```
المستخدم العادي:
- إرسال رسائل
- المكالمات الصوتية/الفيديو
- تعديل الملف الشخصي
- الخاص

المشرف (Moderator):
- جميع صلاحيات المستخدم
+ حظر/طرد المستخدمين
+ حذف الرسائل
+ قفل الغرف

صاحب الشات (Super Admin):
- جميع الصلاحيات
+ تفعيل/تعطيل الميزات
+ رؤية الرسائل المحذوفة
+ رصيد ذهب غير محدود
+ إدارة المشرفين
+ تغيير قوانين الغرف
+ مراقبة جميع الأنشطة
```

---

## 📈 معادلات الترقية التلقائية

```javascript
نقاط الترقية الإجمالية = 
  (عدد الرسائل × 1) +
  (ساعات التواجد × 2) +
  (الرسائل المعجبة × 5) +
  (الهدايا المستلمة × 10) +
  (عدد الأصدقاء × 3)

الرتب:
- زائر: 0 نقطة
- عضو: 100 نقطة
- فضي: 500 نقطة
- ذهبي: 1,500 نقطة
- ماسي: 3,000 نقطة
- ملك الشات: 5,000+ نقطة
```

---

## 🛡️ نظام الحماية الذكي

```
البوت يفحص:
1. الكلمات البذيئة
2. الروابط والإعلانات
3. السبام والرسائل المتكررة
4. الصور غير الملائمة (API)
5. أنماط السلوك المريب

الإجراءات:
- تحذير أول
- كتم الصوت مؤقتاً
- طرد من الغرفة
- حظر دائم (للعصاة)
```

---

هذا هو المخطط الشامل! التفاصيل التقنية تأتي بعده... 🏛️
