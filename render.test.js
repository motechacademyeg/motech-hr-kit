import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  escapeHtml,
  formatDate,
  isValidDate,
  numberToArabicWords,
  tafqeet,
  validate,
  renderDocument,
  toWordHtml,
  bullets,
} from './render.js';
import { TEMPLATES, findTemplate } from './templates.js';

const company = {
  name: 'شركة مو تك',
  address: 'الزقازيق — الشرقية',
  phone: '01000000000',
  email: 'hr@example.com',
  signerName: 'محمد أحمد',
  signerTitle: 'مدير الموارد البشرية',
};

test('escapeHtml neutralises markup', () => {
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(escapeHtml('a & b'), 'a &amp; b');
  assert.equal(escapeHtml('say "hi"'), 'say &quot;hi&quot;');
  assert.equal(escapeHtml(undefined), '');
});

test('formatDate reads ISO dates and rejects junk', () => {
  assert.equal(formatDate('2026-12-23'), '23 ديسمبر 2026');
  assert.equal(formatDate('2027-01-01'), '1 يناير 2027');
  assert.equal(formatDate('2026-13-01'), '');
  assert.equal(formatDate('23/12/2026'), '');
  assert.equal(formatDate(''), '');
});

test('isValidDate catches impossible dates', () => {
  assert.equal(isValidDate('2026-02-28'), true);
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('2026-2-3'), false);
  assert.equal(isValidDate(''), false);
});

test('numberToArabicWords covers the tricky shapes', () => {
  assert.equal(numberToArabicWords(0), 'صفر');
  assert.equal(numberToArabicWords(1), 'واحد');
  assert.equal(numberToArabicWords(11), 'أحد عشر');
  assert.equal(numberToArabicWords(21), 'واحد وعشرون');
  assert.equal(numberToArabicWords(100), 'مئة');
  assert.equal(numberToArabicWords(215), 'مئتان وخمسة عشر');
  assert.equal(numberToArabicWords(1000), 'ألف');
  assert.equal(numberToArabicWords(2000), 'ألفان');
  assert.equal(numberToArabicWords(3000), 'ثلاثة آلاف');
  assert.equal(numberToArabicWords(11000), 'أحد عشر ألف');
  assert.equal(numberToArabicWords(1000000), 'مليون');
  assert.equal(numberToArabicWords(2000000), 'مليونان');
  assert.equal(numberToArabicWords(-5), '');
  assert.equal(numberToArabicWords(1.5), '');
});

test('tafqeet adds the currency and handles piastres', () => {
  assert.equal(tafqeet(12000), 'اثنا عشر ألف جنيهًا مصريًا');
  assert.equal(tafqeet(3500), 'ثلاثة آلاف وخمسمئة جنيهًا مصريًا');
  assert.equal(tafqeet(1234.5), 'ألف ومئتان وأربعة وثلاثون جنيهًا مصريًا وخمسون قرشًا');
  assert.equal(tafqeet(-1), '');
});

test('bullets drop blank lines and escape content', () => {
  const html = bullets('أولى\n\nثانية <b>\n');
  assert.equal(html, '<li>أولى</li><li>ثانية &lt;b&gt;</li>');
});

test('every template is complete: id, title, fields, body', () => {
  assert.equal(TEMPLATES.length, 5);
  for (const template of TEMPLATES) {
    assert.ok(template.id, 'template needs an id');
    assert.ok(template.title, `${template.id} needs a title`);
    assert.ok(Array.isArray(template.fields) && template.fields.length > 2, `${template.id} needs fields`);
    assert.equal(typeof template.body, 'function', `${template.id} needs a body`);
    assert.equal(findTemplate(template.id), template);
    assert.ok(template.fields.some((field) => field.required), `${template.id} needs a required field`);
  }
  assert.equal(findTemplate('nope'), null);
});

test('validate enforces required fields and reports their labels', () => {
  const offer = findTemplate('offer');
  const result = validate(offer, {});
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.key === 'employeeName' && error.code === 'required'));
  assert.ok(result.errors.every((error) => error.message));
});

test('validate rejects a zero or negative salary', () => {
  const offer = findTemplate('offer');
  const base = {
    issueDate: '2026-12-23',
    employeeName: 'محمد',
    position: 'مطوّر',
    startDate: '2027-01-01',
  };
  assert.equal(validate(offer, { ...base, salary: '0' }).ok, false);
  assert.equal(validate(offer, { ...base, salary: '-5' }).ok, false);
  assert.equal(validate(offer, { ...base, salary: 'abc' }).ok, false);
  assert.equal(validate(offer, { ...base, salary: '12000' }).ok, true);
});

test('validate rejects a bad date and a reversed period', () => {
  const experience = findTemplate('experience');
  const bad = validate(experience, {
    issueDate: '2026-12-23',
    employeeName: 'محمد',
    position: 'مطوّر',
    fromDate: '2026-02-30',
    toDate: '2026-01-01',
    duties: 'أ',
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((error) => error.code === 'invalid_date'));

  const reversed = validate(experience, {
    issueDate: '2026-12-23',
    employeeName: 'محمد',
    position: 'مطوّر',
    fromDate: '2026-05-01',
    toDate: '2026-01-01',
    duties: 'أ',
  });
  assert.equal(reversed.ok, false);
  assert.ok(reversed.errors.some((error) => error.code === 'date_order'));
});

test('validate rejects an empty list field', () => {
  const handover = findTemplate('handover');
  const result = validate(handover, {
    issueDate: '2026-12-23',
    employeeName: 'محمد',
    items: '   \n  \n',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.code === 'empty_list'));
});

test('renderDocument produces a full document and escapes user input', () => {
  const offer = findTemplate('offer');
  const html = renderDocument(
    offer,
    {
      issueDate: '2026-12-23',
      employeeName: '<script>alert(1)</script>',
      position: 'مطوّر واجهات',
      startDate: '2027-01-01',
      salary: 12000,
      probationMonths: 3,
    },
    company,
  );

  assert.ok(html.includes('شركة مو تك'));
  assert.ok(html.includes('عرض عمل'));
  assert.ok(html.includes('اثنا عشر ألف جنيهًا مصريًا'));
  assert.ok(html.includes('12,000'));
  assert.ok(html.includes('1 يناير 2027'));
  assert.ok(html.includes('23 ديسمبر 2026'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('data-template="offer"'));
});

test('every template renders without throwing on complete data', () => {
  const samples = {
    offer: { employeeName: 'أ', position: 'ب', startDate: '2027-01-01', salary: 1000 },
    experience: { employeeName: 'أ', position: 'ب', fromDate: '2025-01-01', toDate: '2026-01-01', duties: 'ج' },
    warning: { employeeName: 'أ', incidentDate: '2026-12-01', description: 'د' },
    handover: { employeeName: 'أ', items: 'لابتوب\nموبايل' },
    jd: { jobTitle: 'أ', department: 'ب', purpose: 'ج', duties: 'د', requirements: 'ه' },
  };

  for (const template of TEMPLATES) {
    const data = { issueDate: '2026-12-23', ...samples[template.id] };
    const check = validate(template, data);
    assert.equal(check.ok, true, `${template.id}: ${JSON.stringify(check.errors)}`);
    const html = renderDocument(template, data, company);
    assert.ok(html.includes('<article class="doc"'), template.id);
    assert.ok(html.includes(template.title), template.id);
  }
});

test('toWordHtml wraps content for Word with RTL settings', () => {
  const doc = toWordHtml('<p>مرحبا</p>', 'عرض عمل');
  assert.ok(doc.startsWith('<html'));
  assert.ok(doc.includes('dir="rtl"'));
  assert.ok(doc.includes('urn:schemas-microsoft-com:office:word'));
  assert.ok(doc.includes('<p>مرحبا</p>'));
  assert.ok(doc.includes('<title>عرض عمل</title>'));
});
