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
