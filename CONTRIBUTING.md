# المساهمة · Contributing

شكرًا إنك بتبص على المشروع.

## البلاغات · Issues

- بلاغ: اكتب نوع المستند، والمتصفح، واللي توقعته واللي حصل.
- اقتراح مستند جديد: اكتب بنوده المطلوبة قبل الكود.

## Pull requests

1. اعمل fork وفرع باسم واضح.
2. المستندات بتتعرّف في `templates.js` كبيانات + دالة `body`، والمنطق في `render.js`.
3. ضيف اختبار لكل سلوك جديد في `render.test.js`.
4. شغّل `node --test` — لازم كل الاختبارات تنجح.
5. مفيش مكتبات خارجية ولا خطوة بناء.

---

- Bug reports: include the document type, your browser, what you expected and what happened.
- New document proposals: describe its clauses before writing code.
- Keep logic in `render.js`, documents in `templates.js`, add a test for every new behavior, and run `node --test`. No external dependencies and no build step.
