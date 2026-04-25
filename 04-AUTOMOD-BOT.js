// 🛡️ بوت الحماية والتصفية الذكي (AutoMod Bot)

const { Pool } = require('pg');
const badWordsFilter = require('bad-words');
const urlRegex = require('url-regex-safe');

// ============================================================
// 1️⃣ تعريف الكلمات البذيئة والممنوعة
// ============================================================

const BANNED_WORDS = [
  // العربية
  'كلمة_بذيئة1', 'كلمة_بذيئة2', 'كلمة_بذيئة3',
  // إضافية
  'spam', 'scam', 'hack',
  // يمكن إضافة المزيد
];

const SPAM_PATTERNS = {
  // روابط وإعلانات
  ADVERTISING: /(\b(http|https):\/\/|www\.|\.(com|net|org|co|tk|ml|ga)$)/i,
  // رموز متكررة
  EXCESSIVE_CAPS: /[A-Z]{10,}/, // أكثر من 10 أحرف كبيرة متتالية
  // نفس الحرف مكرر
  REPEATED_CHARS: /(.)\1{10,}/,
  // أرقام متكررة
  SPAMMY_NUMBERS: /\d{10,}/,
  // رسائل قصيرة متطابقة جداً
  IDENTICAL_SPAM: /^(.{1,10})$/
};

// ============================================================
// 2️⃣ خدمة بوت الحماية (AutoMod Service)
// ============================================================

class AutoModBot {
  constructor(pgPool, io) {
    this.db = pgPool;
    this.io = io;
    this.filter = new badWordsFilter();
    // إضافة الكلمات المحددة
    this.filter.addWords(...BANNED_WORDS);
    
    // تتبع السلوك المريب
    this.userBehavior = new Map();
    this.warningCache = new Map(); // تخزين التحذيرات
  }

  /**
   * فحص الرسالة الشاملة
   */
  async analyzeMessage(message, userId, roomId) {
    const analysis = {
      isSafe: true,
      violations: [],
      action: 'ALLOW',
      severity: 'NONE',
      reason: null,
      details: {}
    };

    // 1. فحص الكلمات البذيئة
    const profanityResult = this.checkProfanity(message.text);
    if (!profanityResult.isSafe) {
      analysis.violations.push('PROFANITY');
      analysis.isSafe = false;
      analysis.details.profanity = profanityResult;
    }

    // 2. فحص الروابط والإعلانات
    const adResult = this.checkAdvertising(message.text);
    if (!adResult.isSafe) {
      analysis.violations.push('ADVERTISING');
      analysis.isSafe = false;
      analysis.details.advertising = adResult;
    }

    // 3. فحص السبام
    const spamResult = await this.checkSpam(userId, message.text);
    if (!spamResult.isSafe) {
      analysis.violations.push('SPAM');
      analysis.isSafe = false;
      analysis.details.spam = spamResult;
    }

    // 4. فحص السلوك المريب
    const behaviorResult = this.checkSuspiciousBehavior(userId, message.text);
    if (!behaviorResult.isSafe) {
      analysis.violations.push('SUSPICIOUS_BEHAVIOR');
      analysis.isSafe = false;
      analysis.details.behavior = behaviorResult;
    }

    // 5. تحديد الإجراء المناسب
    analysis.action = this.determineAction(analysis);
    analysis.severity = this.calculateSeverity(analysis);

    return analysis;
  }

  /**
   * فحص الكلمات البذيئة
   */
  checkProfanity(text) {
    const hasProfanity = this.filter.isProfane(text);
    
    if (hasProfanity) {
      const cleaned = this.filter.clean(text);
      return {
        isSafe: false,
        original: text,
        cleaned: cleaned,
        type: 'PROFANITY',
        replacedWords: this.findProfanities(text)
      };
    }

    return { isSafe: true };
  }

  /**
   * إيجاد الكلمات البذيئة المحددة
   */
  findProfanities(text) {
    const words = text.toLowerCase().split(/\s+/);
    const found = [];

    for (const word of words) {
      if (this.filter.isProfane(word)) {
        found.push(word);
      }
    }

    return found;
  }

  /**
   * فحص الروابط والإعلانات
   */
  checkAdvertising(text) {
    // فحص الروابط
    if (urlRegex({ strict: true }).test(text)) {
      return {
        isSafe: false,
        type: 'URL_DETECTED',
        message: 'تم اكتشاف رابط في الرسالة'
      };
    }

    // فحص الأنماط الإعلانية
    for (const [patternName, pattern] of Object.entries(SPAM_PATTERNS)) {
      if (pattern.test(text)) {
        return {
          isSafe: false,
          type: patternName,
          message: `تم اكتشاف محتوى غير مسموح (${patternName})`
        };
      }
    }

    return { isSafe: true };
  }

  /**
   * فحص السبام - رسائل متكررة
   */
  async checkSpam(userId, text) {
    if (!this.userBehavior.has(userId)) {
      this.userBehavior.set(userId, {
        messages: [],
        flagCount: 0
      });
    }

    const userBehavior = this.userBehavior.get(userId);
    const now = Date.now();

    // تنظيف الرسائل القديمة (أكثر من دقيقة واحدة)
    userBehavior.messages = userBehavior.messages.filter(
      msg => now - msg.time < 60000
    );

    // التحقق من الرسائل المتطابقة
    const identicalCount = userBehavior.messages.filter(
      msg => msg.text === text
    ).length;

    if (identicalCount >= 3) {
      return {
        isSafe: false,
        type: 'IDENTICAL_MESSAGE_SPAM',
        count: identicalCount,
        message: 'رسائل متطابقة متكررة'
      };
    }

    // التحقق من سرعة الرسائل
    if (userBehavior.messages.length >= 5) {
      return {
        isSafe: false,
        type: 'MESSAGE_RATE_SPAM',
        count: userBehavior.messages.length,
        message: 'إرسال رسائل بسرعة كبيرة'
      };
    }

    // إضافة الرسالة
    userBehavior.messages.push({
      text: text,
      time: now
    });

    return { isSafe: true };
  }

  /**
   * فحص السلوك المريب
   */
  checkSuspiciousBehavior(userId, text) {
    // أحرف غريبة أو رموز غريبة
    const strangeChars = (text.match(/[^\u0600-\u06FF\u0020-\u007E]/g) || []).length;
    if (strangeChars > text.length * 0.3) {
      return {
        isSafe: false,
        type: 'SUSPICIOUS_CHARACTERS',
        message: 'أحرف غريبة أو رموز غير معروفة'
      };
    }

    // محاولة حقن كود
    if (text.includes('<script>') || text.includes('javascript:')) {
      return {
        isSafe: false,
        type: 'INJECTION_ATTEMPT',
        message: 'محاولة حقن كود مريبة'
      };
    }

    // عناوين بريد إلكترونية
    const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
    if (emailRegex.test(text) && text.split('@').length > 3) {
      return {
        isSafe: false,
        type: 'PHISHING_ATTEMPT',
        message: 'محاولة تصيد بيانات مريبة'
      };
    }

    return { isSafe: true };
  }

  /**
   * تحديد الإجراء المناسب
   */
  determineAction(analysis) {
    if (analysis.isSafe) return 'ALLOW';

    const violationCount = analysis.violations.length;

    if (violationCount === 1) {
      // تحذير واحد
      return 'FILTER'; // تصفية الرسالة فقط
    } else if (violationCount === 2) {
      // تحذيرات متعددة
      return 'WARN'; // تحذير المستخدم
    } else if (violationCount >= 3) {
      // انتهاكات خطيرة
      return 'MUTE'; // كتم صوت مؤقت
    }

    return 'ALLOW';
  }

  /**
   * حساب درجة الخطورة
   */
  calculateSeverity(analysis) {
    if (analysis.isSafe) return 'SAFE';

    const severity = {
      PROFANITY: 1,
      ADVERTISING: 2,
      SPAM: 1,
      SUSPICIOUS_BEHAVIOR: 3,
      INJECTION_ATTEMPT: 4,
      PHISHING_ATTEMPT: 4
    };

    let totalSeverity = 0;
    for (const violation of analysis.violations) {
      totalSeverity += severity[violation] || 1;
    }

    if (totalSeverity >= 4) return 'CRITICAL';
    if (totalSeverity >= 3) return 'HIGH';
    if (totalSeverity >= 2) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * تطبيق الإجراء
   */
  async executeAction(action, userId, roomId, analysis) {
    switch (action) {
      case 'ALLOW':
        return { allowed: true };

      case 'FILTER':
        // تصفية الرسالة وتنبيه المستخدم
        await this.notifyUser(userId, '⚠️ تم تصفية رسالتك - تحتوي على محتوى غير مسموح');
        return { allowed: false, filtered: true };

      case 'WARN':
        // إرسال تحذير
        await this.warnUser(userId, roomId, analysis);
        return { allowed: false, warned: true };

      case 'MUTE':
        // كتم صوت المستخدم مؤقتاً
        await this.muteUser(userId, roomId, 5); // 5 دقائق
        await this.notifyUser(userId, '🔕 تم كتم صوتك مؤقتاً لمدة 5 دقائق');
        return { allowed: false, muted: true, duration: 5 };

      case 'KICK':
        // طرد من الغرفة
        await this.kickUser(userId, roomId, 'انتهاك القوانين');
        return { allowed: false, kicked: true };

      case 'BAN':
        // حظر دائم
        await this.banUser(userId, 'انتهاكات متكررة');
        return { allowed: false, banned: true };

      default:
        return { allowed: true };
    }
  }

  /**
   * تحذير المستخدم
   */
  async warnUser(userId, roomId, analysis) {
    const warningKey = `warning:${userId}`;
    let warnings = this.warningCache.get(warningKey) || { count: 0, violations: [] };

    warnings.count++;
    warnings.violations.push({
      timestamp: new Date(),
      violations: analysis.violations
    });

    this.warningCache.set(warningKey, warnings);

    // حفظ في قاعدة البيانات
    await this.db.query(
      `INSERT INTO user_warnings (user_id, room_id, violation_type, details)
       VALUES ($1, $2, $3, $4)`,
      [userId, roomId, JSON.stringify(analysis.violations), JSON.stringify(analysis.details)]
    );

    // إذا تجاوز 3 تحذيرات، كتم صوت
    if (warnings.count >= 3) {
      await this.muteUser(userId, roomId, 10);
    }

    // إرسال رسالة تحذير
    const message = `⚠️ تحذير #${warnings.count}: ${analysis.violations.join(', ')}`;
    await this.notifyUser(userId, message);
  }

  /**
   * كتم صوت المستخدم مؤقتاً
   */
  async muteUser(userId, roomId, minutes) {
    const muteKey = `muted:${userId}:${roomId}`;
    
    // حفظ في الـ Cache (بدل قاعدة البيانات للسرعة)
    await this.db.query(
      `INSERT INTO user_mutes (user_id, room_id, muted_until)
       VALUES ($1, $2, NOW() + INTERVAL '${minutes} minutes')
       ON CONFLICT (user_id, room_id) 
       DO UPDATE SET muted_until = NOW() + INTERVAL '${minutes} minutes'`,
      [userId, roomId]
    );

    // إزالة الكتم بعد انتهاء الوقت
    setTimeout(() => {
      this.io.to(roomId).emit('user_unmuted', { userId });
    }, minutes * 60 * 1000);
  }

  /**
   * طرد المستخدم من الغرفة
   */
  async kickUser(userId, roomId, reason) {
    await this.db.query(
      `INSERT INTO user_kicks (user_id, room_id, reason, kicked_at)
       VALUES ($1, $2, $3, NOW())`,
      [userId, roomId, reason]
    );

    // إخراج المستخدم فوراً
    this.io.to(`room:${roomId}`).emit('user_kicked', {
      userId,
      reason
    });
  }

  /**
   * حظر المستخدم نهائياً
   */
  async banUser(userId, reason) {
    await this.db.query(
      `UPDATE users SET is_banned = true WHERE id = $1`,
      [userId]
    );

    await this.db.query(
      `INSERT INTO user_bans (user_id, reason, banned_at)
       VALUES ($1, $2, NOW())`,
      [userId, reason]
    );

    // قطع جميع اتصالات المستخدم
    this.io.to(`user:${userId}`).emit('banned', { reason });
  }

  /**
   * إرسال إشعار للمستخدم
   */
  async notifyUser(userId, message) {
    this.io.to(`user:${userId}`).emit('mod_notification', {
      message,
      timestamp: new Date(),
      type: 'bot_action'
    });
  }

  /**
   * بدء تشغيل البوت
   */
  start() {
    // تنظيف البيانات كل 10 دقائق
    setInterval(() => {
      const now = Date.now();
      for (const [key, behavior] of this.userBehavior.entries()) {
        behavior.messages = behavior.messages.filter(msg => now - msg.time < 600000);
        if (behavior.messages.length === 0) {
          this.userBehavior.delete(key);
        }
      }
      console.log('🤖 تنظيف بيانات البوت انتهى');
    }, 10 * 60 * 1000);

    console.log('🤖 بوت الحماية بدأ العمل');
  }
}

// ============================================================
// 3️⃣ بوت الترحيب (Welcome Bot)
// ============================================================

class WelcomeBot {
  constructor(io) {
    this.io = io;
  }

  /**
   * ترحيب بمستخدم جديد
   */
  welcomeNewUser(userId, roomId, userName) {
    const welcomeMessage = {
      botMessage: true,
      author: '🤖 Welcome Bot',
      text: `🎉 مرحباً ${userName}! اهلاً وسهلاً في غرفة ${roomId}`,
      timestamp: new Date(),
      rules: [
        '✅ احترم الآخرين',
        '❌ لا روابط إعلانية',
        '⚠️ لا كلمات بذيئة',
        '🔇 الامتثال لقوانين الغرفة'
      ]
    };

    this.io.to(`room:${roomId}`).emit('bot_message', welcomeMessage);
  }

  /**
   * إرسال رسالة معلومات عن الغرفة
   */
  sendRoomInfo(roomId, roomInfo) {
    const infoMessage = {
      botMessage: true,
      author: '🤖 Room Bot',
      text: `📋 معلومات الغرفة: ${roomInfo.name}`,
      details: roomInfo,
      timestamp: new Date()
    };

    this.io.to(`room:${roomId}`).emit('bot_message', infoMessage);
  }
}

// ============================================================
// 4️⃣ تصدير الخدمات
// ============================================================

module.exports = {
  AutoModBot,
  WelcomeBot,
  BANNED_WORDS,
  SPAM_PATTERNS
};
