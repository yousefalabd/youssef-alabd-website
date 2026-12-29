موقع يوسف العبد — نسخة جاهزة للتجهيز على Netlify

محتويات المشروع:
- src/index.template.html: الصفحة الأصلية التي أرسلتها، محفوظة كما هي كأساس للتصميم.
- static/admin: لوحة إدارة المقالات.
- content/posts: المقالات المنشورة (ملفات Markdown).
- build.mjs: ينشئ صفحة المقالات وصفحات المقالات الفردية.
- netlify.toml: إعدادات النشر.

قبل النشر:
1) أنشئ مستودعًا جديدًا على GitHub وارفع جميع محتويات هذا المجلد إليه.
2) عدّل static/admin/config.yml واستبدل YOUR_GITHUB_USERNAME/YOUR_REPOSITORY باسم حسابك ومستودعك.
3) اربط المستودع بمشروع جديد في Netlify. أمر البناء: npm run build، ومجلد النشر: dist.
4) لإعداد تسجيل الدخول بلوحة /admin، أنشئ OAuth App في GitHub واجعل Callback URL:
   https://api.netlify.com/auth/done
   ثم أضف Client ID وClient Secret في Netlify: Project configuration > Security > OAuth > Install Provider > GitHub.
5) افتح https://اسم-موقعك.netlify.app/admin/ وسجّل الدخول بحساب GitHub الذي لديه صلاحية الكتابة على المستودع.

مهم:
- لا تضع Client Secret أو Personal Access Token داخل ملفات الموقع.
- لا تستخدم Netlify Identity أو Git Gateway؛ لم نعد نعتمد عليهما في هذا المشروع.
- كل مقال جديد تنشره من لوحة التحكم يُحفظ في content/posts، ثم يُطلق Netlify عملية بناء ونشر تلقائية.
- هذا المشروع لا يتضمن بيانات دخول أو إعدادات حسابك؛ هذه الخطوات تتطلب موافقتك وتسجيل الدخول بنفسك.
