# صَفّ | Saff CSV

أداة عربية لفحص ملفات CSV محليًا. افتح index.html في متصفح حديث واضغط «جرّب مثالًا» أو اختر sample.csv. ستجد أربعة صفوف وخانتين فارغتين وصفًا مكررًا. نزّل النسخة المنقحة لتحصل على ثلاثة صفوف.

## حدود المعالجة

- الصف الأول للعناوين. يُستنتج الفاصل من السطر الأول، لذا استخدم عناوين في سطر واحد.
- يدعم الفاصلة العربية والإنجليزية والفاصلة المنقوطة الإنجليزية والجدولة. استخدم UTF-8 حتى 2 MiB و200 عمود و150 ألف خانة.
- تُحسب الفراغات قبل إزالة التكرار. تُتجاهل الأسطر الفارغة ويُحتفظ بأول صف مطابق حرفيًا.
- التصدير بفاصلة إنجليزية. تُضاف علامة اقتباس مفردة لبعض النصوص الشبيهة بالصيغ. راجع البيانات غير الموثوقة قبل فتحها ببرنامج جداول.
- لا حاجة إلى خادم أو مكتبات خارجية للتشغيل.

## Development

Open index.html directly or serve the folder with python -m http.server 8000. No build step. Run node test.cjs for parser and export tests. For the optional browser test, install Playwright with pip install playwright and python -m playwright install chromium, then run python test.py.

Contributions are welcome. Include a minimal synthetic CSV and expected output with bug reports. Never share personal data.

MIT license.

## فحص Excel وتقرير المشكلات

نزّل المشروع كاملًا وفك الضغط، ثم افتح index.html مع إبقاء excel.js بجانبه. اختر ملف XLSX في متصفح حديث يدعم DecompressionStream مع deflate-raw. تبقى بياناتك على الجهاز.

- تُقرأ أول ورقة ظاهرة تلقائيًا ويمكن تبديل الورقة من القائمة. تُفحص الورقة المختارة فقط، بما فيها الصفوف المخفية. الحد ٢ ميغابايت للملف و١٢ ميغابايت لأجزاء XML المقروءة بعد فك الضغط.
- تُقرأ القيم الخام، لذلك قد تظهر التواريخ كأرقام وتختفي الأصفار التي يضيفها تنسيق الخلية. حوّل المعرّفات إلى نصوص قبل الاستيراد. لا تُقبل الصيغ أو خلايا الأخطاء أو الملفات المشفرة أو XLS القديم.
- يعرض الفحص أول عشر مشكلات. يتضمن issues.csv جميع الخانات الفارغة وأرقام السجلات المكررة ومرجع أول نسخة. يبدأ الترقيم من ١ للعناوين بعد تجاوز الأسطر الخالية، وقد يختلف عن رقم الصف في Excel.
- يحتوي clean.csv على القيم فقط، دون تنسيقات المصنف أو أوراقه الأخرى. احتفظ بالأصل.

Browser tests also require XlsxWriter (pip install XlsxWriter). Set CHROMIUM_PATH to use a custom Chromium executable.
