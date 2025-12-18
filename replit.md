# NS Server - Roblox Script Sharing Platform

## نظرة عامة
منصة عربية لمشاركة واكتشاف سكريبتات Roblox. تطبيق ويب احترافي مع نظام مستخدمين كامل، تصميم داكن بنمط الألعاب، ودعم RTL للنصوص العربية.

## الحالة الحالية
✅ MVP مكتمل مع جميع الميزات الأساسية
✅ نظام إعجابات تفاعلي (قلب يتغير لونه)
✅ شعار NS Server الجديد في الرأس
✅ جاهز للنشر على Render

## الميزات الرئيسية
- واجهة رئيسية عربية كاملة مع دعم RTL
- عرض شبكة السكريبتات مع البطاقات التفاعلية
- نظام بحث متقدم مع فلترة
- صفحة تفاصيل السكريبت مع عرض الكود
- نظام رفع السكريبتات مع دعم صور مخصصة
- تصميم داكن احترافي بنمط الألعاب
- **نظام تسجيل دخول وحسابات**
- **لوحة إدارة (حذف سكريبتات، حظر/توثيق مستخدمين)**
- **نظام متابعة وتعليقات**
- **صفحة إعدادات الحساب**
- **إحصائيات حقيقية من قاعدة البيانات**

## حساب المدير
- اسم المستخدم: `admin`
- كلمة المرور: `admin`
- صلاحيات: حذف سكريبتات، حظر/إلغاء حظر مستخدمين، توثيق/إلغاء توثيق حسابات

## بنية المشروع
```
├── client/               # الواجهة الأمامية (React + Vite)
│   ├── src/
│   │   ├── components/   # المكونات القابلة لإعادة الاستخدام
│   │   │   ├── Header.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── ScriptCard.tsx
│   │   │   ├── ScriptFilters.tsx
│   │   │   ├── ScriptGrid.tsx
│   │   │   ├── TabNavigation.tsx
│   │   │   └── Footer.tsx
│   │   ├── hooks/        # React Hooks
│   │   │   └── useAuth.tsx   # نظام المصادقة
│   │   ├── pages/        # صفحات التطبيق
│   │   │   ├── Home.tsx
│   │   │   ├── ScriptDetail.tsx
│   │   │   ├── Upload.tsx
│   │   │   ├── Login.tsx     # تسجيل الدخول
│   │   │   ├── Register.tsx  # إنشاء حساب
│   │   │   ├── Profile.tsx   # إعدادات الحساب
│   │   │   └── Admin.tsx     # لوحة الإدارة
│   │   ├── App.tsx
│   │   └── index.css     # التنسيقات مع دعم RTL
├── server/               # الخلفية (Express)
│   ├── routes.ts         # نقاط API
│   ├── storage.ts        # تخزين البيانات PostgreSQL
│   └── db.ts             # اتصال قاعدة البيانات
├── shared/               # الأنواع المشتركة
│   └── schema.ts         # تعريفات البيانات (Drizzle ORM)
└── design_guidelines.md  # إرشادات التصميم
```

## التقنيات المستخدمة
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: express-session
- **State Management**: TanStack Query
- **Routing**: Wouter
- **Styling**: Tailwind CSS مع دعم RTL

## تشغيل المشروع
```bash
npm run dev
```

## API Endpoints

### السكريبتات
- `GET /api/stats` - إحصائيات الموقع
- `GET /api/scripts` - قائمة السكريبتات مع الفلترة
- `GET /api/scripts/:id` - تفاصيل سكريبت معين
- `POST /api/scripts` - إضافة سكريبت جديد (يتطلب تسجيل دخول)
- `DELETE /api/scripts/:id` - حذف سكريبت (مدير فقط)

### المصادقة
- `POST /api/auth/register` - إنشاء حساب جديد
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/logout` - تسجيل الخروج
- `GET /api/auth/me` - الحصول على بيانات المستخدم الحالي
- `PATCH /api/auth/profile` - تحديث الملف الشخصي

### المتابعة والتعليقات
- `GET /api/users/:id/following` - حالة المتابعة
- `POST /api/users/:id/follow` - متابعة مستخدم
- `DELETE /api/users/:id/follow` - إلغاء المتابعة
- `GET /api/scripts/:id/comments` - تعليقات السكريبت
- `POST /api/scripts/:id/comments` - إضافة تعليق

### الإدارة
- `GET /api/admin/users` - قائمة المستخدمين (مدير فقط)
- `PATCH /api/admin/users/:id/ban` - حظر/إلغاء حظر مستخدم
- `PATCH /api/admin/users/:id/verify` - توثيق/إلغاء توثيق مستخدم

## روابط الدعم
- تواصل معنا: https://discord.gg/e7wTfYD5vG
- سيرفر شركائنا: https://discord.gg/swDcUsfxkP

## تفضيلات المستخدم
- تصميم داكن بنمط الألعاب
- واجهة عربية كاملة
- دعم RTL

## التحديثات الأخيرة (ديسمبر 2024)
- ✅ (18 ديسمبر) إضافة نظام إعجابات تفاعلي مع قلب يتغير لونه
- ✅ (18 ديسمبر) استبدال شعار Replit بشعار NS Server الجديد
- ✅ استبدال اسم الموقع من "آر سكريبتس" إلى "NS Server"
- ✅ إضافة نظام تسجيل دخول وحسابات كامل
- ✅ إنشاء لوحة إدارة مع صلاحيات كاملة
- ✅ تحويل البيانات لقاعدة بيانات PostgreSQL
- ✅ إضافة نظام متابعة وتعليقات
- ✅ إضافة دعم رفع صور مخصصة للسكريبتات

## 💾 تخزين الملفات

✅ **App Storage من Replit** - تخزين احترافي للملفات المرفوعة:
- صور السكريبتات
- ملفات المستخدمين
- جميع الملفات المرفوعة

يعمل تلقائياً - لا توجد إعدادات إضافية! 🎯

## 🚀 معلومات النشر على Render

📖 **اقرأ:** `DEPLOYMENT_RENDER.md` لتعليمات النشر المفصلة

الخطوات الأساسية:
1. أنشئ PostgreSQL database في Render
2. أضف DATABASE_URL في Environment
3. استخدم Build Command: `npm install && npm run build && npm run db:push`
4. استخدم Run Command: `npm run start`

## API الأساسية

### نظام الإعجابات
- `POST /api/scripts/:id/like` - إضافة إعجاب
- `DELETE /api/scripts/:id/like` - إزالة إعجاب
- `GET /api/scripts/:id/liked` - التحقق من إعجاب المستخدم

### تحميل الملفات
- `POST /api/uploads/request-url` - طلب رابط لتحميل ملف
- `GET /objects/:path` - تحميل الملفات المحفوظة
