import { TEMPLATES, findTemplate } from './templates.js';
import { renderDocument, toWordHtml, validate } from './render.js';

const $ = (id) => document.getElementById(id);

const STORE_COMPANY = 'motech-hr-company-v1';
const STORE_DATA = 'motech-hr-data-v1';

const SAMPLES = {
  offer: {
    employeeName: 'محمد أحمد كامل',
    position: 'مطوّر واجهات',
    department: 'قسم البرمجة',
    startDate: '2027-01-01',
    salary: '12000',
    probationMonths: '3',
    workHours: 'من ٩ صباحًا إلى ٥ مساءً، السبت إلى الخميس',
    notes: 'الراتب يُراجع بعد ستة أشهر\nبدل انتقال شهري منفصل',
  },
  experience: {
    employeeName: 'محمد أحمد كامل',
    position: 'مطوّر واجهات',
    fromDate: '2024-02-01',
    toDate: '2026-11-30',
    duties: 'بناء وتطوير واجهات المنصة\nمراجعة كود بقية الفريق\nتوثيق المكوّنات المشتركة',
  },
  warning: {
    employeeName: 'محمد أحمد كامل',
    position: 'مطوّر واجهات',
    incidentDate: '2026-12-20',
    description: 'التأخر عن موعد العمل أربع مرات في شهر ديسمبر بدون إذن مسبق، آخرها يوم ٢٠ ديسمبر بتأخير ساعتين.',
    action: 'إنذار أول مكتوب يُحفظ في ملف الموظف',
  },
  handover: {
    employeeName: 'محمد أحمد كامل',
    position: 'مطوّر واجهات',
    items: 'لابتوب Dell Latitude — رقم مسلسل 12345\nموبايل سامسونج — خط 01000000000\nكارت دخول المكتب',
  },
  jd: {
    jobTitle: 'مطوّر واجهات',
    department: 'قسم البرمجة',
    reportsTo: 'مدير قسم البرمجة',
    purpose: 'بناء واجهات المنصة العربية بحيث تكون سريعة وواضحة وتعمل على الموبايل قبل الكمبيوتر.',
    duties: 'تنفيذ شاشات جديدة من التصميم\nصيانة الشاشات القائمة وإصلاح الأخطاء\nمراجعة كود الزملاء',
    requirements: 'خبرة سنة في JavaScript\nمعرفة عملية بـHTML وCSS\nمعرفة بـGit',
  },
};

const state = {
  templateId: TEMPLATES[0].id,
  company: {
    name: '',
    address: '',
    phone: '',
    signerName: '',
    signerTitle: 'مدير الموارد البشرية',
  },
  data: {},
};

/* ---------------- storage ---------------- */

function load() {
  try {
    const company = JSON.parse(localStorage.getItem(STORE_COMPANY) || '{}');
    Object.assign(state.company, company || {});
  } catch { /* ignore */ }

  try {
    const saved = JSON.parse(localStorage.getItem(STORE_DATA) || '{}');
    if (saved && typeof saved === 'object') state.data = saved;
  } catch { /* ignore */ }
}

function save() {
  try {
    localStorage.setItem(STORE_COMPANY, JSON.stringify(state.company));
    localStorage.setItem(STORE_DATA, JSON.stringify(state.data));
  } catch { /* ignore */ }
}

/* ---------------- company panel ---------------- */

function fillCompanyInputs() {
  for (const input of document.querySelectorAll('[data-company]')) {
    input.value = state.company[input.dataset.company] || '';
    input.addEventListener('input', () => {
      state.company[input.dataset.company] = input.value;
      save();
      updatePreview();
    });
  }
}

/* ---------------- templates ---------------- */

function renderTemplateButtons() {
  const box = $('templates');
  box.replaceChildren();
  for (const template of TEMPLATES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tpl';
    button.setAttribute('aria-pressed', String(template.id === state.templateId));
    const strong = document.createElement('strong');
    strong.textContent = template.title;
    const span = document.createElement('span');
    span.textContent = template.short;
    button.append(strong, span);
    button.addEventListener('click', () => {
      state.templateId = template.id;
      renderTemplateButtons();
      renderForm();
      updatePreview();
    });
    box.append(button);
  }
}

/* ---------------- form ---------------- */

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function valuesFor(templateId) {
  const saved = state.data[templateId] || {};
  return { issueDate: todayIso(), ...saved };
}

function renderForm() {
  const template = findTemplate(state.templateId);
  const form = $('form');
  const values = valuesFor(template.id);
  $('form-title').textContent = `بيانات ${template.title}`;
  form.replaceChildren();

  for (const field of template.fields) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    wrap.dataset.key = field.key;

    const label = document.createElement('label');
    label.htmlFor = `f-${field.key}`;
    label.textContent = field.label;
    if (field.required) {
      const star = document.createElement('span');
      star.className = 'req';
      star.textContent = ' *';
      label.append(star);
    }
    wrap.append(label);

    const control = field.type === 'textarea' || field.type === 'lines'
      ? document.createElement('textarea')
      : document.createElement('input');

    control.id = `f-${field.key}`;
    control.name = field.key;
    if (control.tagName === 'INPUT') {
      control.type = field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text';
      if (field.type === 'number') control.min = '0';
      if (field.type === 'date' || field.type === 'number') control.dir = 'ltr';
    } else {
      control.rows = field.type === 'lines' ? 4 : 3;
    }
    control.value = values[field.key] ?? '';
    if (field.placeholder) control.placeholder = field.placeholder;

    control.addEventListener('input', () => {
      state.data[template.id] = { ...valuesFor(template.id), [field.key]: control.value };
      save();
      clearFieldError(wrap);
      updatePreview();
    });

    wrap.append(control);
    form.append(wrap);
  }
}

function clearFieldError(wrap) {
  wrap.classList.remove('has-error');
  const old = wrap.querySelector('.error');
  if (old) old.remove();
}

function showErrors(errors) {
  const summary = $('summary');
  summary.replaceChildren();
  for (const wrap of document.querySelectorAll('.field')) clearFieldError(wrap);

  if (!errors.length) return;

  for (const error of errors) {
    const wrap = document.querySelector(`.field[data-key="${error.key}"]`);
    if (wrap) {
      wrap.classList.add('has-error');
      const note = document.createElement('span');
      note.className = 'error';
      note.textContent = error.message;
      wrap.append(note);
    }
    const line = document.createElement('div');
    line.textContent = `${error.label}: ${error.message}`;
    summary.append(line);
  }
  summary.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------------- preview ---------------- */

function currentData() {
  const template = findTemplate(state.templateId);
  const saved = valuesFor(template.id);
  const data = {};
  for (const field of template.fields) {
    const control = document.getElementById(`f-${field.key}`);
    data[field.key] = control ? control.value : (saved[field.key] ?? '');
  }
  return data;
}

function updatePreview() {
  const template = findTemplate(state.templateId);
  const data = currentData();
  const check = validate(template, data);
  const preview = $('preview');

  if (!data.employeeName && !data.jobTitle && !check.ok && check.errors.every((e) => e.code === 'required' || e.code === 'empty_list')) {
    preview.innerHTML = '<p class="empty">املأ البيانات المطلوبة (العلامة * ) وهتظهر المعاينة هنا.</p>';
    return;
  }

  preview.innerHTML = renderDocument(template, data, state.company);
}

/* ---------------- actions ---------------- */

function withValidation(callback) {
  const template = findTemplate(state.templateId);
  const data = currentData();
  const check = validate(template, data);
  showErrors(check.errors);
  if (!check.ok) {
    updatePreview();
    return;
  }
  callback(template, data);
}

$('preview-btn').addEventListener('click', () => withValidation(() => updatePreview()));

$('print-btn').addEventListener('click', () => withValidation((template, data) => {
  $('preview').innerHTML = renderDocument(template, data, state.company);
  window.print();
}));

$('word-btn').addEventListener('click', () => withValidation((template, data) => {
  const html = toWordHtml(renderDocument(template, data, state.company), template.title);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const safeName = (data.employeeName || data.jobTitle || template.id).replace(/[\\/:*?"<>|]+/g, '-');
  link.download = `${template.title} - ${safeName}.doc`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}));

$('sample-btn').addEventListener('click', () => {
  const sample = SAMPLES[state.templateId] || {};
  state.data[state.templateId] = { ...valuesFor(state.templateId), ...sample };
  if (!state.company.name) {
    state.company = {
      name: 'شركة مو تك',
      address: 'الزقازيق — الشرقية',
      phone: '01000000000',
      signerName: 'محمد أحمد',
      signerTitle: 'مدير الموارد البشرية',
    };
    for (const input of document.querySelectorAll('[data-company]')) {
      input.value = state.company[input.dataset.company] || '';
    }
  }
  save();
  renderForm();
  showErrors([]);
  updatePreview();
});

$('reset-btn').addEventListener('click', () => {
  state.data[state.templateId] = {};
  save();
  renderForm();
  showErrors([]);
  updatePreview();
  $('summary').replaceChildren();
});

/* ---------------- boot ---------------- */

load();
fillCompanyInputs();

const params = new URLSearchParams(location.search);
const requested = params.get('sample');
if (requested) {
  const match = findTemplate(requested);
  if (match) state.templateId = match.id;
}

renderTemplateButtons();
renderForm();

if (requested) {
  $('sample-btn').click();
} else {
  updatePreview();
}
