# نشر NS Server على Render

## معلومات مهمة عن التخزين

NS Server يستخدم **App Storage من Replit** لتخزين صور السكريبتات والملفات المرفوعة. لا حاجة لإعدادات تخزين إضافية - كل شيء جاهز! ✅

---

## خطوات النشر على Render

### 1️⃣ إعداد قاعدة البيانات على Render

1. في Render dashboard، انتقل إلى PostgreSQL
2. أنشئ database جديد
3. انتظر حتى تكون جاهزة تماماً (1-2 دقيقة)
4. انسخ رابط الاتصال (Connection String):
   ```
   postgresql://username:password@host:5432/database_name
   ```

### 2️⃣ عيّن متغيرات البيئة في Render

في إعدادات خدمة NS Server، قسم "Environment"، أضف:

```
DATABASE_URL = postgresql://username:password@host:5432/database_name
```

ملاحظة: App Storage تعمل تلقائياً على Replit وتتطلب إعدادات فقط للنشر المحلي.

### 3️⃣ اختر Build Command

**اختيار واحد فقط:**

**الخيار الأول (الأفضل):**
```bash
npm install && npm run build && npm run db:push
```

**الخيار الثاني (إذا واجهت مشاكل):**
```bash
npm install && npm run build
```

### 4️⃣ إعدادات الخادم

**Run Command:**
```bash
npm run start
```

**Port:**
```
5000
```

---

## ✅ قائمة التحقق قبل النشر

```
☐ 1. أنشئت PostgreSQL database في Render
☐ 2. انتظرت حتى تكون جاهزة تماماً
☐ 3. نسخت DATABASE_URL صحيح
☐ 4. عيّنت DATABASE_URL في Environment
☐ 5. عيّنت Build Command صحيح
☐ 6. عيّنت Run Command: npm run start
☐ 7. عيّنت Port: 5000
```

---

## 🎯 اختبر التطبيق بعد النشر

✅ **تسجيل الدخول:** استخدم الحساب الافتراضي
- Username: `admin`
- Password: `admin`

✅ **إنشاء حساب جديد:** جرب التسجيل برقم مستخدم جديد

✅ **رفع السكريبتات:** جرب رفع سكريبت مع صورة

✅ **إعجابات:** جرب الإعجاب بالسكريبتات

---

## ❌ الأخطاء الشائعة والحل

| المشكلة | السبب | الحل |
|--------|------|------|
| `DATABASE_URL, ensure the database is provisioned` | DATABASE_URL غير معين | تأكد من رابط الاتصال الصحيح في Environment |
| تسجيل الدخول لا يعمل | الجداول غير موجودة | استخدم Build Command مع `npm run db:push` |
| رفع الملفات لا يعمل | قد تحتاج إلى إعادة تشغيل | أعد تشغيل الخدمة من Render |
| Build يفشل | قاعدة البيانات غير جاهزة | انتظر 2-3 دقائق وأعد المحاولة |

---

## 📝 ملاحظات مهمة

- **الحساب الافتراضي:** username: `admin`, password: `admin`
- **أول تشغيل:** قد يستغرق `npm run db:push` دقيقة أو دقيتين
- **App Storage:** يعمل تلقائياً بدون إعدادات إضافية
- **Render Shell:** ليس مجاني، لذلك استخدم Build Command فقط

---

## في حالة المشاكل

1. تأكد من أن جميع الخطوات تمت بالترتيب
2. افحص السجلات (Logs) في Render للأخطاء
3. إذا استمرت المشاكل، أعد النشر من جديد
