// 🏪 نظام المتجر والاقتصاد الافتراضي (Virtual Economy)

const { Pool } = require('pg');

// ============================================================
// 1️⃣ تعريف سلع المتجر (Store Items)
// ============================================================

const STORE_ITEMS_CATALOG = {
  AVATAR_FRAMES: {
    id: 'avatar_frames',
    category: 'إطارات الصور',
    items: [
      {
        id: 'frame_gold',
        name: '✨ إطار ذهبي',
        description: 'إطار ذهبي براق حول صورتك الشخصية',
        price: { gold: 50, credits: null },
        rarity: 'rare',
        emoji: '✨',
        duration: -1, // دائم
        preview: 'https://...'
      },
      {
        id: 'frame_diamond',
        name: '💎 إطار ألماسي',
        description: 'إطار ألماسي لامع وفخم',
        price: { gold: 100, credits: null },
        rarity: 'epic',
        emoji: '💎',
        duration: -1,
        preview: 'https://...'
      },
      {
        id: 'frame_rainbow',
        name: '🌈 إطار قوس قزح',
        description: 'إطار متعدد الألوان يتغير باستمرار',
        price: { gold: 200, credits: null },
        rarity: 'legendary',
        emoji: '🌈',
        duration: -1,
        preview: 'https://...'
      },
      {
        id: 'frame_neon',
        name: '⚡ إطار نيون',
        description: 'إطار نيون متوهج يومي',
        price: { gold: 75, credits: null },
        rarity: 'epic',
        emoji: '⚡',
        duration: 30, // 30 يوم
        preview: 'https://...'
      }
    ]
  },

  CHAT_COLORS: {
    id: 'chat_colors',
    category: 'ألوان الخط',
    items: [
      {
        id: 'color_red',
        name: '🔴 أحمر ملكي',
        description: 'لون أحمر فاخر للخط',
        price: { gold: 30, credits: 100 },
        rarity: 'common',
        color: '#FF0000',
        duration: -1
      },
      {
        id: 'color_gold',
        name: '🟡 ذهبي',
        description: 'لون ذهبي براق',
        price: { gold: 40, credits: null },
        rarity: 'rare',
        color: '#FFD700',
        duration: -1
      },
      {
        id: 'color_hologram',
        name: '🌊 هولوجرام',
        description: 'لون متغير يشبه الهولوجرام',
        price: { gold: 150, credits: null },
        rarity: 'legendary',
        color: 'gradient',
        duration: -1
      }
    ]
  },

  TITLES: {
    id: 'titles',
    category: 'ألقاب براقة',
    items: [
      {
        id: 'title_king',
        name: '👑 الملك',
        description: 'لقب "الملك" بجانب اسمك',
        price: { gold: 200, credits: null },
        rarity: 'legendary',
        prefix: '👑',
        duration: -1
      },
      {
        id: 'title_legend',
        name: '⚔️ الأسطورة',
        description: 'لقب "الأسطورة" الشهير',
        price: { gold: 100, credits: null },
        rarity: 'epic',
        prefix: '⚔️',
        duration: -1
      },
      {
        id: 'title_admin',
        name: '🛡️ الحارس',
        description: 'لقب "الحارس" للأدمن',
        price: { gold: 50, credits: null },
        rarity: 'rare',
        prefix: '🛡️',
        duration: -1
      }
    ]
  },

  BACKGROUNDS: {
    id: 'backgrounds',
    category: 'خلفيات الملف',
    items: [
      {
        id: 'bg_space',
        name: '🌌 الفضاء',
        description: 'خلفية فضائية جميلة',
        price: { gold: 75, credits: null },
        rarity: 'rare',
        image: 'https://...',
        duration: -1
      },
      {
        id: 'bg_forest',
        name: '🌲 الغابة',
        description: 'خلفية غابة خضراء',
        price: { gold: 60, credits: null },
        rarity: 'common',
        image: 'https://...',
        duration: -1
      },
      {
        id: 'bg_ocean',
        name: '🌊 المحيط',
        description: 'خلفية بحرية هادئة',
        price: { gold: 80, credits: null },
        rarity: 'rare',
        image: 'https://...',
        duration: -1
      }
    ]
  },

  GIFTS: {
    id: 'gifts',
    category: 'هدايا افتراضية',
    items: [
      {
        id: 'gift_rose',
        name: '🌹 وردة حمراء',
        description: 'هدية رومانسية - وردة حمراء جميلة',
        price: { gold: 10, credits: 25 },
        rarity: 'common',
        emoji: '🌹',
        animation: 'fall',
        duration: -1
      },
      {
        id: 'gift_diamond',
        name: '💎 ماسة',
        description: 'هدية فاخرة - ماسة براقة',
        price: { gold: 50, credits: null },
        rarity: 'epic',
        emoji: '💎',
        animation: 'sparkle',
        duration: -1
      },
      {
        id: 'gift_crown',
        name: '👑 التاج الملكي',
        description: 'هدية رسمية - تاج ملكي',
        price: { gold: 100, credits: null },
        rarity: 'legendary',
        emoji: '👑',
        animation: 'rotate',
        duration: -1
      },
      {
        id: 'gift_fireworks',
        name: '🎆 الألعاب النارية',
        description: 'احتفالية - ألعاب نارية',
        price: { gold: 75, credits: null },
        rarity: 'epic',
        emoji: '🎆',
        animation: 'burst',
        duration: -1
      }
    ]
  },

  BADGES: {
    id: 'badges',
    category: 'شارات خاصة',
    items: [
      {
        id: 'badge_vip',
        name: '⭐ شارة VIP',
        description: 'شارة تميزك كعضو VIP',
        price: { gold: 200, credits: null },
        rarity: 'epic',
        emoji: '⭐',
        duration: 30
      },
      {
        id: 'badge_founder',
        name: '🏆 مؤسس',
        description: 'شارة المؤسسين',
        price: { gold: 500, credits: null },
        rarity: 'legendary',
        emoji: '🏆',
        duration: -1
      }
    ]
  }
};

// ============================================================
// 2️⃣ خدمة المتجر (Store Service)
// ============================================================

class StoreService {
  constructor(pgPool) {
    this.db = pgPool;
    this.catalog = STORE_ITEMS_CATALOG;
  }

  /**
   * الحصول على جميع سلع المتجر
   */
  async getAllItems() {
    const items = [];
    
    for (const [categoryKey, categoryData] of Object.entries(this.catalog)) {
      items.push({
        category: categoryData.id,
        categoryName: categoryData.category,
        items: categoryData.items
      });
    }

    return items;
  }

  /**
   * الحصول على سلع فئة معينة
   */
  async getItemsByCategory(categoryId) {
    for (const categoryData of Object.values(this.catalog)) {
      if (categoryData.id === categoryId) {
        return categoryData.items;
      }
    }
    return [];
  }

  /**
   * الحصول على تفاصيل سلعة
   */
  async getItemDetails(itemId) {
    for (const categoryData of Object.values(this.catalog)) {
      const item = categoryData.items.find(i => i.id === itemId);
      if (item) {
        return {
          ...item,
          category: categoryData.id,
          categoryName: categoryData.category
        };
      }
    }
    return null;
  }

  /**
   * شراء سلعة
   */
  async purchaseItem(userId, itemId, paymentMethod = 'gold') {
    try {
      // الحصول على بيانات السلعة
      const item = await this.getItemDetails(itemId);
      if (!item) {
        throw new Error('السلعة غير موجودة');
      }

      // الحصول على رصيد المستخدم
      const userQuery = `
        SELECT gold_balance, credits FROM users WHERE id = $1
      `;
      const userResult = await this.db.query(userQuery, [userId]);
      if (!userResult.rows.length) {
        throw new Error('المستخدم غير موجود');
      }

      const user = userResult.rows[0];
      const price = paymentMethod === 'gold' ? item.price.gold : item.price.credits;

      // التحقق من الرصيد
      if (paymentMethod === 'gold' && user.gold_balance < price) {
        throw new Error('رصيد ذهبي غير كافي');
      }
      if (paymentMethod === 'credits' && user.credits < price) {
        throw new Error('نقاط غير كافية');
      }

      // بدء المعاملة
      await this.db.query('BEGIN');

      try {
        // خصم الرصيد
        const updateQuery = paymentMethod === 'gold'
          ? `UPDATE users SET gold_balance = gold_balance - $1, gold_spent = gold_spent + $1 WHERE id = $2`
          : `UPDATE users SET credits = credits - $1 WHERE id = $2`;

        await this.db.query(updateQuery, [price, userId]);

        // إضافة السلعة للمخزون
        const inventoryQuery = `
          INSERT INTO user_inventory (user_id, item_id, quantity, purchased_at, activated_at)
          VALUES ($1, $2, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          ON CONFLICT (user_id, item_id)
          DO UPDATE SET quantity = quantity + 1, activated_at = CURRENT_TIMESTAMP
          RETURNING *
        `;
        const inventoryResult = await this.db.query(inventoryQuery, [userId, itemId]);

        // تسجيل المعاملة
        const transactionQuery = `
          INSERT INTO transactions (user_id, transaction_type, amount, currency, description, related_item_id, status)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `;
        await this.db.query(transactionQuery, [
          userId,
          'purchase',
          price,
          paymentMethod,
          `شراء: ${item.name}`,
          itemId,
          'completed'
        ]);

        // حفظ التصميمات المفعلة (مثل الإطار أو اللون)
        await this.activateItem(userId, itemId, item);

        await this.db.query('COMMIT');

        return {
          success: true,
          message: `تم شراء ${item.name} بنجاح`,
          item: item,
          newBalance: paymentMethod === 'gold' ? user.gold_balance - price : user.credits - price,
          currency: paymentMethod
        };
      } catch (error) {
        await this.db.query('ROLLBACK');
        throw error;
      }
    } catch (error) {
      throw new Error(`خطأ في الشراء: ${error.message}`);
    }
  }

  /**
   * تفعيل السلعة (تطبيق التأثير)
   */
  async activateItem(userId, itemId, itemData) {
    if (itemData.category === 'chat_colors') {
      // تغيير لون الخط
      await this.db.query(
        `UPDATE users SET font_color = $1 WHERE id = $2`,
        [itemData.color, userId]
      );
    }

    if (itemData.category === 'avatar_frames') {
      // تعيين إطار الصورة
      await this.db.query(
        `UPDATE users SET avatar_frame = $1 WHERE id = $2`,
        [itemData.id, userId]
      );
    }

    if (itemData.category === 'titles') {
      // إضافة اللقب
      await this.db.query(
        `UPDATE users SET rank_title = $1 WHERE id = $2`,
        [itemData.name, userId]
      );
    }

    if (itemData.category === 'backgrounds') {
      // تعيين الخلفية
      await this.db.query(
        `UPDATE users SET custom_profile_background = $1 WHERE id = $2`,
        [itemData.image, userId]
      );
    }
  }

  /**
   * إرسال هدية لمستخدم آخر
   */
  async sendGift(fromUserId, toUserId, giftId) {
    try {
      // الحصول على بيانات الهدية
      const gift = await this.getItemDetails(giftId);
      if (!gift || gift.category !== 'gifts') {
        throw new Error('الهدية غير موجودة');
      }

      // الحصول على رصيد المرسل
      const fromUserQuery = `
        SELECT gold_balance FROM users WHERE id = $1
      `;
      const fromUserResult = await this.db.query(fromUserQuery, [fromUserId]);
      if (!fromUserResult.rows.length) {
        throw new Error('المستخدم المرسل غير موجود');
      }

      const fromUser = fromUserResult.rows[0];
      if (fromUser.gold_balance < gift.price.gold) {
        throw new Error('رصيد ذهبي غير كافي');
      }

      // تنفيذ التحويل
      await this.db.query('BEGIN');

      try {
        // خصم الذهب من المرسل
        await this.db.query(
          `UPDATE users SET gold_balance = gold_balance - $1, gold_spent = gold_spent + $1 WHERE id = $2`,
          [gift.price.gold, fromUserId]
        );

        // إضافة مكافأة للمستقبل
        const bonusGold = Math.floor(gift.price.gold * 0.5); // 50% مكافأة
        await this.db.query(
          `UPDATE users SET gold_balance = gold_balance + $1, gold_earned = gold_earned + $1 WHERE id = $2`,
          [bonusGold, toUserId]
        );

        // تسجيل الهدية
        await this.db.query(
          `INSERT INTO user_gifts (from_user_id, to_user_id, gift_id, sent_at)
           VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
          [fromUserId, toUserId, giftId]
        );

        // تسجيل المعاملات
        await this.db.query(
          `INSERT INTO transactions (user_id, transaction_type, amount, currency, description, related_user_id)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [fromUserId, 'gift', gift.price.gold, 'gold', `إرسال هدية: ${gift.name}`, toUserId]
        );

        await this.db.query('COMMIT');

        return {
          success: true,
          message: `تم إرسال ${gift.name} بنجاح`,
          gift: gift,
          bonusAwarded: bonusGold
        };
      } catch (error) {
        await this.db.query('ROLLBACK');
        throw error;
      }
    } catch (error) {
      throw new Error(`خطأ في إرسال الهدية: ${error.message}`);
    }
  }

  /**
   * الحصول على مخزون المستخدم
   */
  async getUserInventory(userId) {
    const query = `
      SELECT 
        ui.item_id,
        ui.quantity,
        ui.purchased_at,
        ui.activated_at,
        ui.expires_at
      FROM user_inventory ui
      WHERE ui.user_id = $1
      ORDER BY ui.purchased_at DESC
    `;

    const result = await this.db.query(query, [userId]);
    
    const inventory = [];
    for (const row of result.rows) {
      const item = await this.getItemDetails(row.item_id);
      inventory.push({
        ...row,
        itemDetails: item
      });
    }

    return inventory;
  }

  /**
   * حساب التخفيف على أساس الرتبة
   */
  getDiscountByRank(rank) {
    const discounts = {
      'zair': 0,
      'member': 0,
      'silver': 5,
      'gold': 10,
      'diamond': 20,
      'king': 30,
      'super_admin': 50
    };
    return discounts[rank] || 0;
  }

  /**
   * حساب السعر النهائي مع التخفيف
   */
  calculateFinalPrice(basePrice, discountPercent) {
    return Math.ceil(basePrice * (1 - discountPercent / 100));
  }

  /**
   * إحصائيات المبيعات
   */
  async getSalesStats() {
    const query = `
      SELECT 
        related_item_id,
        COUNT(*) as total_sold,
        SUM(amount) as total_revenue,
        transaction_type
      FROM transactions
      WHERE transaction_type IN ('purchase', 'gift')
      GROUP BY related_item_id, transaction_type
      ORDER BY total_sold DESC
    `;

    const result = await this.db.query(query);
    return result.rows;
  }

  /**
   * الحصول على أفضل السلع مبيعاً
   */
  async getTopSellingItems(limit = 10) {
    const stats = await this.getSalesStats();
    const topItems = [];

    for (const stat of stats.slice(0, limit)) {
      const item = await this.getItemDetails(stat.related_item_id);
      topItems.push({
        item,
        sold: stat.total_sold,
        revenue: stat.total_revenue
      });
    }

    return topItems;
  }
}

// ============================================================
// 3️⃣ نظام العملات الافتراضية (Currency System)
// ============================================================

class CurrencySystem {
  constructor(pgPool) {
    this.db = pgPool;
  }

  /**
   * شحن ذهب حقيقي (للدفع الحقيقي)
   */
  async chargeRealGold(userId, amount, paymentMethod, transactionId) {
    try {
      await this.db.query(
        `UPDATE users 
         SET gold_balance = gold_balance + $1, 
             gold_earned = gold_earned + $1
         WHERE id = $2`,
        [amount, userId]
      );

      await this.db.query(
        `INSERT INTO transactions (user_id, transaction_type, amount, currency, description, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [userId, 'charge', amount, 'gold', `شحن ذهب عبر ${paymentMethod}`, 'completed']
      );

      return { success: true, newBalance: amount };
    } catch (error) {
      throw new Error(`خطأ في الشحن: ${error.message}`);
    }
  }

  /**
   * تحويل ذهب بين الأعضاء
   */
  async transferGold(fromUserId, toUserId, amount, note = '') {
    try {
      await this.db.query('BEGIN');

      // خصم من المرسل
      await this.db.query(
        `UPDATE users SET gold_balance = gold_balance - $1 WHERE id = $2`,
        [amount, fromUserId]
      );

      // إضافة للمستقبل
      await this.db.query(
        `UPDATE users SET gold_balance = gold_balance + $1 WHERE id = $2`,
        [amount, toUserId]
      );

      // تسجيل التحويل
      await this.db.query(
        `INSERT INTO transactions (user_id, transaction_type, amount, currency, description, related_user_id)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [fromUserId, 'transfer', amount, 'gold', note || 'تحويل ذهب', toUserId]
      );

      await this.db.query('COMMIT');

      return { success: true, message: 'تم التحويل بنجاح' };
    } catch (error) {
      await this.db.query('ROLLBACK');
      throw new Error(`خطأ في التحويل: ${error.message}`);
    }
  }
}

// ============================================================
// 4️⃣ تصدير الخدمات
// ============================================================

module.exports = {
  StoreService,
  CurrencySystem,
  STORE_ITEMS_CATALOG
};
