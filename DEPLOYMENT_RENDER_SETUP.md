# تحديث Build Command في Render

## المشكلة الحالية

Build Command القديم يتضمن `npm run db:push` التي لا توجد بعد الآن.

## الحل

غيّر Build Command من:
```
npm install && npm run build && npm run db:push
```

إلى:
```
npm install && npm run build
```

## خطوات التحديث

1. افتح Render Dashboard
2. اذهب إلى إعدادات Web Service
3. ابحث عن "Build Command"
4. استبدل القديم بالجديد
5. احفظ وأعد النشر

الآن سيعمل بدون مشاكل! ✅
