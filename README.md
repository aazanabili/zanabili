This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


Conversation with Gemini
انا أستضيف موقعي على vps

أتصل به من خلال التيرمينال

عندما أغلق التيرمينال لا يعمل الموقع

ماذا أفعل لحل هذه المشكلة

المشكلة التي تواجهها هي أن عملية تشغيل الموقع (Next.js) مرتبطة بـ "جلسة" (Session) التيرمينال الحالية. بمجرد إغلاقك للتيرمينال، يقوم نظام التشغيل بإنهاء جميع العمليات التابعة لتلك الجلسة، مما يؤدي لتوقف الموقع.

لحل هذه المشكلة، تحتاج إلى تشغيل الموقع في الخلفية (Background) بحيث يظل يعمل حتى بعد إغلاق الاتصال. إليك أفضل الطرق للقيام بذلك:

1. الحل الاحترافي: استخدام PM2 (موصى به)
PM2 هو مدير عمليات لمشاريع Node.js. يقوم بتشغيل موقعك في الخلفية، ويعيد تشغيله تلقائياً إذا حدث خطأ أو إذا تعطل السيرفر.

تثبيت PM2 عالمياً:

Bash
npm install pm2 -g
تشغيل مشروعك: بدلاً من npm run dev (الذي يُستخدم للتطوير فقط)، يفضل بناء المشروع أولاً ثم تشغيله:

Bash
npm run build
ثم تشغيله عبر PM2:

Bash
pm2 start npm --name "my-portfolio" -- run start
لحفظ القائمة ليعمل مع بداية تشغيل السيرفر:

Bash
pm2 save
ملاحظة: يفضل دائماً استخدام npm run start بدلاً من dev على السيرفر (VPS) لأنها أسرع وأكثر استقراراً.


1. مراقبة الموقع (Monitoring)
لرؤية استهلاك المعالج والذاكرة لكل العمليات بشكل حي:

Bash

pm2 monit
2. رؤية سجلات الأحداث (Logs)
إذا أردت رؤية ما يحدث "خلف الكواليس" أو تتبع الأخطاء:

Bash

pm2 logs my-portfolio
3. إعداد التشغيل التلقائي عند إعادة تشغيل السيرفر
أنت قمت بعمل pm2 save وهذا ممتاز، ولكن لضمان أن PM2 نفسه يبدأ العمل تلقائياً إذا أعيد تشغيل السيرفر بالكامل (Reboot)، نفذ هذا الأمر:

Bash

pm2 startup
سيعطيك النظام سطراً نصياً طويلاً يبدأ بكلمة sudo.. قم بنسخ ذلك السطر ولصقه في التيرمينال واضغط Enter.