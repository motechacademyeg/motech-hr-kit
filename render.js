/**
 * Mo Tech HR Kit — rendering, validation and formatting logic.
 * Zero dependencies. Runs in the browser and in Node.
 *
 * MIT License · Copyright (c) 2026 Mo Tech
 */

export const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

/** Escape text for safe insertion into HTML. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** ISO date (YYYY-MM-DD) to "23 ديسمبر 2026". Returns '' for junk. */
export function formatDate(iso) {
  const text = String(iso ?? '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return '';
  const [, year, month, day] = match;
  const monthIndex = Number(month) - 1;
  if (monthIndex < 0 || monthIndex > 11) return '';
  return `${Number(day)} ${MONTHS_AR[monthIndex]} ${year}`;
}

/** True for a real calendar date in YYYY-MM-DD form. */
export function isValidDate(iso) {
  const text = String(iso ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/* ------------------------------------------------------------------ */
/* Amount in Arabic words (تفقيط)                                      */
/* ------------------------------------------------------------------ */

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const TEENS = [
  'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
  'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر',
];
const TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

const SCALES = [
  { single: '', dual: '', plural: '', many: '' },
  { single: 'ألف', dual: 'ألفان', plural: 'آلاف', many: 'ألف' },
  { single: 'مليون', dual: 'مليونان', plural: 'ملايين', many: 'مليون' },
  { single: 'مليار', dual: 'ملياران', plural: 'مليارات', many: 'مليار' },
];

function under1000ToWords(number) {
  const parts = [];
  const hundreds = Math.floor(number / 100);
  const rest = number % 100;

  if (hundreds > 0) parts.push(HUNDREDS[hundreds]);

  if (rest > 0) {
    if (rest < 10) {
      parts.push(ONES[rest]);
    } else if (rest < 20) {
      parts.push(TEENS[rest - 10]);
    } else {
      const ones = rest % 10;
      const tens = Math.floor(rest / 10);
      parts.push(ones > 0 ? `${ONES[ones]} و${TENS[tens]}` : TENS[tens]);
    }
  }

  return parts.join(' و');
}

function groupToWords(group, scaleIndex) {
  if (scaleIndex === 0) return under1000ToWords(group);

  const scale = SCALES[scaleIndex];

  if (group === 1) return scale.single;
  if (group === 2) return scale.dual;

  const words = under1000ToWords(group);
  if (group >= 3 && group <= 10) return `${words} ${scale.plural}`;
  return `${words} ${scale.many}`;
}

/**
 * Whole number (0 .. 999,999,999,999) to Arabic words.
 * Returns '' for anything that is not a non-negative integer.
 */
export function numberToArabicWords(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || !Number.isInteger(number)) return '';
  if (number === 0) return 'صفر';
  if (number > 999999999999) return '';

  const groups = [];
  let rest = number;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }

  const parts = [];
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    if (group === 0) continue;
    parts.push(groupToWords(group, index));
  }

  return parts.join(' و');
}

/**
 * Egyptian pounds in words: "ثلاثة آلاف وستمئة جنيهًا مصريًا"
 * and piastres when the amount has a fraction.
 */
export function tafqeet(amount, currency = 'جنيهًا مصريًا', fraction = 'قرشًا') {
  const number = Number(amount);
  if (!Number.isFinite(number) || number < 0) return '';

  const pounds = Math.floor(number);
  const piastres = Math.round((number - pounds) * 100);

  const poundsWords = `${numberToArabicWords(pounds)} ${currency}`;
  if (piastres === 0) return poundsWords;

  const piastresWords = `${numberToArabicWords(piastres)} ${fraction}`;
  return `${poundsWords} و${piastresWords}`;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export const MESSAGES = {
  required: 'الخانة دي مطلوبة.',
  invalid_date: 'التاريخ مش صحيح (يوم/شهر/سنة).',
  invalid_number: 'لازم رقم.',
  not_positive: 'لازم رقم أكبر من صفر.',
  date_order: 'تاريخ النهاية لازم يكون بعد تاريخ البداية.',
  empty_list: 'اكتب عنصر واحد على الأقل، كل عنصر في سطر.',
};

/**
 * Validate one template's data.
 * fields: [{ key, label, type, required }]
 * Returns { ok, errors: [{ key, label, code, message }] }
 */
export function validate(template, data) {
  const errors = [];
  const values = data || {};

  for (const field of template.fields) {
    const raw = values[field.key];
    const text = typeof raw === 'string' ? raw.trim() : raw;

    if (field.type === 'lines' && field.required) {
      const lines = String(raw ?? '').split(/\r?\n/).filter((line) => line.trim());
      if (lines.length === 0) {
        errors.push({ key: field.key, label: field.label, code: 'empty_list', message: MESSAGES.empty_list });
        continue;
      }
    }

    if (field.required && (text === undefined || text === null || text === '')) {
      errors.push({ key: field.key, label: field.label, code: 'required', message: MESSAGES.required });
      continue;
    }

    if (text === undefined || text === null || text === '') continue;

    if (field.type === 'date') {
      if (!isValidDate(String(text))) {
        errors.push({ key: field.key, label: field.label, code: 'invalid_date', message: MESSAGES.invalid_date });
      }
    }

    if (field.type === 'number') {
      const number = Number(text);
      if (!Number.isFinite(number)) {
        errors.push({ key: field.key, label: field.label, code: 'invalid_number', message: MESSAGES.invalid_number });
      } else if (field.min === 'positive' && number <= 0) {
        errors.push({ key: field.key, label: field.label, code: 'not_positive', message: MESSAGES.not_positive });
      }
    }

  }

  if (template.validate) {
    errors.push(...template.validate(values));
  }

  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

export function bullets(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join('');
}

/**
 * Render a document.
 * company: { name, address, phone, email, signerName, signerTitle }
 */
export function renderDocument(template, data, company) {
  const esc = escapeHtml;
  const today = data.issueDate || new Date().toISOString().slice(0, 10);

  const header = `
    <header class="doc-head">
      <div class="doc-company">
        <strong>${esc(company.name || 'اسم الشركة')}</strong>
        ${company.address ? `<span>${esc(company.address)}</span>` : ''}
        ${company.phone || company.email
          ? `<span>${esc([company.phone, company.email].filter(Boolean).join(' · '))}</span>`
          : ''}
      </div>
      <div class="doc-date">التاريخ: ${esc(formatDate(today) || today)}</div>
    </header>`;

  const signature = `
    <footer class="doc-sign">
      <div>
        <span>${esc(company.signerTitle || 'مدير الموارد البشرية')}</span>
        <strong>${esc(company.signerName || '')}</strong>
        <span class="line">التوقيع</span>
      </div>
      <div>
        <span>توقيع الموظف بالعلم</span>
        <span class="line">التوقيع</span>
      </div>
    </footer>`;

  return `<article class="doc" data-template="${esc(template.id)}">
    ${header}
    <h1 class="doc-title">${esc(template.title)}</h1>
    ${template.body(data, { esc, formatDate, tafqeet, bullets, company })}
    ${signature}
  </article>`;
}

/** Wrap rendered HTML as a Word-openable document. */
export function toWordHtml(innerHtml, title) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:w="urn:schemas-microsoft-com:office:word"
  xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title || 'مستند')}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
<style>
  @page { size: A4; margin: 2cm; }
  body { font-family: "Times New Roman", "Traditional Arabic", serif; direction: rtl; font-size: 13pt; line-height: 1.9; color: #000; }
  .doc-head { display: flex; justify-content: space-between; border-bottom: 1px solid #000; padding-bottom: 6pt; margin-bottom: 14pt; }
  .doc-company span { display: block; font-size: 10pt; color: #333; }
  .doc-company strong { font-size: 15pt; }
  .doc-title { text-align: center; font-size: 17pt; margin: 12pt 0 16pt; }
  p { margin: 0 0 10pt; text-align: justify; }
  ul { margin: 0 0 10pt; padding-inline-start: 18pt; }
  table { width: 100%; border-collapse: collapse; margin: 0 0 12pt; }
  th, td { border: 1px solid #000; padding: 5pt 7pt; font-size: 11pt; }
  th { background: #eee; }
  .doc-sign { margin-top: 28pt; display: flex; justify-content: space-between; }
  .doc-sign span { display: block; font-size: 11pt; }
  .doc-sign .line { margin-top: 26pt; border-top: 1px solid #000; padding-top: 4pt; }
</style>
</head>
<body>${innerHtml}</body>
</html>`;
}
