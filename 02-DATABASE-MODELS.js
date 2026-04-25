// 🏰 إمبراطورية الدردشة - نموذج البيانات الكامل (Database Models)

// ============================================================
// 1️⃣ MODEL: المستخدم (User Model)
// ============================================================

class User {
  constructor() {
    this.schema = {
      // المعلومات الأساسية
      id: UUID,
      email: String, // فريد
      username: String, // فريد ومميز
      password_hash: String, // مشفرة بـ bcrypt
      
      // البيانات الشخصية
      full_name: String,
      avatar_url: String,
      avatar_frame: String, // ذهبي، ماسي، الخ
      bio: String,
      age: Integer,
      gender: Enum('M', 'F', 'Other'),
      country: String,
      
      // نظام الرتب والنقاط
      rank: Enum('zair', 'member', 'silver', 'gold', 'diamond', 'king'),
      rank_title: String, // نص مخصص للرتبة
      total_points: Integer, // إجمالي النقاط
      message_count: Integer, // عدد الرسائل
      online_hours: Float, // ساعات التواجد
      
      // النظام الاقتصادي
      gold_balance: Decimal, // الرصيد الذهبي
      gold_spent: Decimal, // الذهب المنفق
      gold_earned: Decimal, // الذهب المكتسب
      credits: Integer, // النقاط الداخلية
      
      // الصلاحيات والإعدادات
      is_admin: Boolean, // هل هو مشرف
      is_super_admin: Boolean, // هل هو صاحب الشات
      is_banned: Boolean, // محظور
      is_verified: Boolean, // موثق
      is_online: Boolean, // متصل الآن
      
      // الخصوصية
      allow_private_messages: Boolean,
      allow_voice_calls: Boolean,
      allow_video_calls: Boolean,
      blocked_users: Array<UUID>, // قائمة المحظورين
      friends: Array<UUID>, // قائمة الأصدقاء
      
      // البيانات الإحصائية
      last_login: DateTime,
      login_count: Integer,
      created_at: DateTime,
      updated_at: DateTime,
      deleted_at: DateTime, // soft delete
      
      // الوسوم والشارات
      badges: Array<String>, // أوسمة مختلفة
      achievements: Array<String>, // إنجازات
      welcome_song: String, // أغنية الترحيب (URL)
      custom_profile_background: String,
      
      // الإعدادات المتقدمة
      theme_preference: Enum('light', 'dark'),
      font_color: String, // لون الخط (hex)
      font_style: Enum('normal', 'bold', 'italic'),
      message_sound_enabled: Boolean,
      notifications_enabled: Boolean
    };
  }
}

// SQL Schema for PostgreSQL
const USER_SQL = `
  CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    avatar_url TEXT,
    avatar_frame VARCHAR(50),
    bio TEXT,
    age INTEGER,
    gender VARCHAR(20),
    country VARCHAR(100),
    rank VARCHAR(50) DEFAULT 'member',
    rank_title VARCHAR(100),
    total_points INTEGER DEFAULT 0,
    message_count INTEGER DEFAULT 0,
    online_hours DECIMAL(10, 2) DEFAULT 0,
    gold_balance DECIMAL(15, 2) DEFAULT 0,
    gold_spent DECIMAL(15, 2) DEFAULT 0,
    gold_earned DECIMAL(15, 2) DEFAULT 0,
    credits INTEGER DEFAULT 0,
    is_admin BOOLEAN DEFAULT false,
    is_super_admin BOOLEAN DEFAULT false,
    is_banned BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    is_online BOOLEAN DEFAULT false,
    allow_private_messages BOOLEAN DEFAULT true,
    allow_voice_calls BOOLEAN DEFAULT true,
    allow_video_calls BOOLEAN DEFAULT true,
    blocked_users UUID[] DEFAULT ARRAY[]::UUID[],
    friends UUID[] DEFAULT ARRAY[]::UUID[],
    last_login TIMESTAMP,
    login_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    badges TEXT[] DEFAULT ARRAY[]::TEXT[],
    achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
    welcome_song TEXT,
    custom_profile_background TEXT,
    theme_preference VARCHAR(20) DEFAULT 'dark',
    font_color VARCHAR(7) DEFAULT '#FFFFFF',
    font_style VARCHAR(20) DEFAULT 'normal',
    message_sound_enabled BOOLEAN DEFAULT true,
    notifications_enabled BOOLEAN DEFAULT true,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_rank (rank),
    INDEX idx_is_online (is_online)
  );
`;

// ============================================================
// 2️⃣ MODEL: نظام الرتب (Rank Model)
// ============================================================

class Rank {
  constructor() {
    this.schema = {
      id: UUID,
      rank_key: String, // "zair", "member", "king"
      rank_name: String, // "زائر", "عضو", "ملك الشات"
      rank_arabic_name: String, // النص العربي
      
      // متطلبات الترقية
      min_points: Integer, // الحد الأدنى للنقاط
      min_messages: Integer, // عدد الرسائل المطلوب
      min_online_hours: Float, // ساعات التواجد المطلوبة
      
      // المميزات البصرية
      color: String, // لون الرتبة (hex)
      crown_emoji: String, // الإيموجي التاج
      badge_image: String, // صورة الشارة
      title_prefix: String, // البادئة أمام الاسم
      
      // الصلاحيات
      can_create_rooms: Boolean,
      can_moderate: Boolean,
      can_see_deleted_messages: Boolean,
      can_give_gifts: Boolean,
      can_broadcast_message: Boolean, // إرسال رسالة عامة
      
      // الميزات الاقتصادية
      daily_gold_reward: Decimal, // مكافأة يومية
      gift_multiplier: Float, // ضارب الهدايا
      discount_percentage: Float, // خصم على المتجر
      
      created_at: DateTime,
      updated_at: DateTime
    };
  }
}

const RANK_SQL = `
  CREATE TABLE ranks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rank_key VARCHAR(50) UNIQUE NOT NULL,
    rank_name VARCHAR(100) NOT NULL,
    rank_arabic_name VARCHAR(100) NOT NULL,
    min_points INTEGER DEFAULT 0,
    min_messages INTEGER DEFAULT 0,
    min_online_hours DECIMAL(10, 2) DEFAULT 0,
    color VARCHAR(7) NOT NULL,
    crown_emoji VARCHAR(10),
    badge_image TEXT,
    title_prefix VARCHAR(50),
    can_create_rooms BOOLEAN DEFAULT false,
    can_moderate BOOLEAN DEFAULT false,
    can_see_deleted_messages BOOLEAN DEFAULT false,
    can_give_gifts BOOLEAN DEFAULT false,
    can_broadcast_message BOOLEAN DEFAULT false,
    daily_gold_reward DECIMAL(10, 2) DEFAULT 0,
    gift_multiplier DECIMAL(5, 2) DEFAULT 1.0,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

// ============================================================
// 3️⃣ MODEL: الغرف (Room Model)
// ============================================================

class Room {
  constructor() {
    this.schema = {
      id: UUID,
      room_name: String, // اسم الغرفة
      room_slug: String, // رابط الغرفة
      description: String,
      category: String, // عام، ترفيه، رياضة
      
      // الإعدادات
      is_private: Boolean, // غرفة خاصة
      requires_approval: Boolean, // تحتاج موافقة للدخول
      max_members: Integer, // عدد الأعضاء الأقصى
      
      // الحماية
      banned_words: Array<String>, // كلمات ممنوعة
      allow_voice_calls: Boolean,
      allow_video_calls: Boolean,
      allow_images: Boolean,
      allow_videos: Boolean,
      
      // المعلومات
      creator_id: UUID,
      members_count: Integer,
      created_at: DateTime,
      updated_at: DateTime,
      
      // الإحصائيات
      total_messages: Integer,
      last_message_at: DateTime
    };
  }
}

const ROOM_SQL = `
  CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_name VARCHAR(255) NOT NULL,
    room_slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    category VARCHAR(100),
    is_private BOOLEAN DEFAULT false,
    requires_approval BOOLEAN DEFAULT false,
    max_members INTEGER,
    banned_words TEXT[] DEFAULT ARRAY[]::TEXT[],
    allow_voice_calls BOOLEAN DEFAULT true,
    allow_video_calls BOOLEAN DEFAULT true,
    allow_images BOOLEAN DEFAULT true,
    allow_videos BOOLEAN DEFAULT true,
    creator_id UUID REFERENCES users(id),
    members_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_messages INTEGER DEFAULT 0,
    last_message_at TIMESTAMP,
    INDEX idx_room_slug (room_slug),
    INDEX idx_creator_id (creator_id)
  );
`;

// ============================================================
// 4️⃣ MODEL: الرسائل (Message Model)
// ============================================================

class Message {
  constructor() {
    this.schema = {
      id: UUID,
      sender_id: UUID,
      room_id: UUID,
      
      // محتوى الرسالة
      message_text: String,
      message_type: Enum('text', 'image', 'video', 'audio', 'file'), // نوع الرسالة
      media_url: String, // رابط الملف
      
      // التفاعلات
      likes_count: Integer,
      likes_by: Array<UUID>, // من أعجب بالرسالة
      replies_count: Integer,
      
      // الحالة
      is_deleted: Boolean,
      is_edited: Boolean,
      edited_at: DateTime,
      
      // الوقت
      created_at: DateTime,
      updated_at: DateTime,
      
      // للأدمن فقط
      visibility: Enum('public', 'admin_only', 'deleted') // إذا حُذفت
    };
  }
}

const MESSAGE_SQL = `
  CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id),
    room_id UUID NOT NULL REFERENCES rooms(id),
    message_text TEXT,
    message_type VARCHAR(50) DEFAULT 'text',
    media_url TEXT,
    likes_count INTEGER DEFAULT 0,
    likes_by UUID[] DEFAULT ARRAY[]::UUID[],
    replies_count INTEGER DEFAULT 0,
    is_deleted BOOLEAN DEFAULT false,
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    visibility VARCHAR(50) DEFAULT 'public',
    INDEX idx_room_id (room_id),
    INDEX idx_sender_id (sender_id),
    INDEX idx_created_at (created_at)
  );
`;

// MongoDB Schema for Archived Messages
const MESSAGE_MONGO = `
  db.createCollection("messages_archive", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "sender_id", "room_id", "message_text"],
        properties: {
          _id: { bsonType: "objectId" },
          sender_id: { bsonType: "string" },
          room_id: { bsonType: "string" },
          message_text: { bsonType: "string" },
          message_type: { enum: ["text", "image", "video", "audio"] },
          media_url: { bsonType: "string" },
          created_at: { bsonType: "date" },
          is_deleted: { bsonType: "bool" }
        }
      }
    }
  });
  
  db.messages_archive.createIndex({ room_id: 1, created_at: -1 });
  db.messages_archive.createIndex({ sender_id: 1 });
`;

// ============================================================
// 5️⃣ MODEL: المتجر والسلع (Store Model)
// ============================================================

class StoreItem {
  constructor() {
    this.schema = {
      id: UUID,
      item_name: String,
      item_description: String,
      category: Enum('avatar_frames', 'colors', 'titles', 'backgrounds', 'gifts'),
      
      // السعر والشحن
      price_in_gold: Decimal,
      price_in_credits: Integer,
      
      // المظهر
      thumbnail_url: String,
      preview_url: String,
      
      // الخصائص
      rarity: Enum('common', 'rare', 'epic', 'legendary'), // نادرة
      duration: Integer, // مدة الاستخدام بالأيام (null = دائم)
      
      // المبيعات والإحصائيات
      total_sold: Integer,
      stock_limit: Integer, // كمية محدودة (null = غير محدود)
      current_stock: Integer,
      
      // الوقت
      created_at: DateTime,
      updated_at: DateTime,
      removed_at: DateTime // للحذف الناعم
    };
  }
}

const STOREITEM_SQL = `
  CREATE TABLE store_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_name VARCHAR(255) NOT NULL,
    item_description TEXT,
    category VARCHAR(50) NOT NULL,
    price_in_gold DECIMAL(10, 2) NOT NULL,
    price_in_credits INTEGER,
    thumbnail_url TEXT,
    preview_url TEXT,
    rarity VARCHAR(50) DEFAULT 'common',
    duration INTEGER,
    total_sold INTEGER DEFAULT 0,
    stock_limit INTEGER,
    current_stock INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    removed_at TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_rarity (rarity)
  );
`;

// ============================================================
// 6️⃣ MODEL: مخزون المستخدم (User Inventory)
// ============================================================

class UserInventory {
  constructor() {
    this.schema = {
      id: UUID,
      user_id: UUID,
      item_id: UUID,
      
      // الكمية والاستخدام
      quantity: Integer,
      is_active: Boolean, // هل مفعل الآن
      activated_at: DateTime,
      expires_at: DateTime, // تاريخ الانتهاء
      
      purchased_at: DateTime
    };
  }
}

const USERINVENTORY_SQL = `
  CREATE TABLE user_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    item_id UUID NOT NULL REFERENCES store_items(id),
    quantity INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT false,
    activated_at TIMESTAMP,
    expires_at TIMESTAMP,
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, item_id),
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at)
  );
`;

// ============================================================
// 7️⃣ MODEL: المعاملات المالية (Transaction)
// ============================================================

class Transaction {
  constructor() {
    this.schema = {
      id: UUID,
      user_id: UUID,
      transaction_type: Enum('purchase', 'gift', 'reward', 'refund', 'transfer'),
      
      // المبلغ
      amount: Decimal,
      currency: Enum('gold', 'credits'),
      
      // التفاصيل
      description: String,
      related_item_id: UUID, // السلعة المشتراة
      related_user_id: UUID, // في حالة التحويل
      
      // الحالة
      status: Enum('completed', 'pending', 'failed'),
      
      created_at: DateTime,
      updated_at: DateTime
    };
  }
}

const TRANSACTION_SQL = `
  CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    transaction_type VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(20) NOT NULL,
    description TEXT,
    related_item_id UUID,
    related_user_id UUID,
    status VARCHAR(50) DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_created_at (created_at)
  );
`;

// ============================================================
// 8️⃣ MODEL: الهدايا (Gift Model)
// ============================================================

class Gift {
  constructor() {
    this.schema = {
      id: UUID,
      gift_name: String,
      gift_emoji: String,
      price_in_gold: Decimal,
      
      // التأثير
      animation: String, // رابط الحركة
      sound: String, // صوت الهدية
      
      created_at: DateTime
    };
  }
}

const GIFT_SQL = `
  CREATE TABLE gifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gift_name VARCHAR(255) NOT NULL,
    gift_emoji VARCHAR(10),
    price_in_gold DECIMAL(10, 2) NOT NULL,
    animation TEXT,
    sound TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

// ============================================================
// تصدير جميع الـ Models
// ============================================================

module.exports = {
  User,
  Rank,
  Room,
  Message,
  StoreItem,
  UserInventory,
  Transaction,
  Gift,
  // SQL Schemas
  SQL: {
    USER_SQL,
    RANK_SQL,
    ROOM_SQL,
    MESSAGE_SQL,
    STOREITEM_SQL,
    USERINVENTORY_SQL,
    TRANSACTION_SQL,
    GIFT_SQL
  }
};
