/**
 * Mo Tech HR Kit — document templates.
 * Every template is data plus a body function, so the UI, the tests and the
 * Word export all read from one place.
 *
 * MIT License · Copyright (c) 2026 Mo Tech
 */

import { MESSAGES, isValidDate } from './render.js';

const issueDate = {
  key: 'issueDate',
  label: 'تاريخ المستند',
  type: 'date',
  required: true,
};

export const TEMPLATES = [
  {
    id: 'offer',
    title: 'عرض عمل',
    short: 'عرض وظيفي براتب مكتوب بالحروف',
    description: 'عرض عمل رسمي بالمسمى والراتب ومدة التجربة، والراتب مكتوب بالأرقام وبالحروف مع بعض.',
    fields: [
      issueDate,
      { key: 'employeeName', label: 'اسم الموظف', type: 'text', required: true, placeholder: 'محمد أحمد كامل' },
      { key: 'position', label: 'المسمى الوظيفي', type: 'text', required: true, placeholder: 'مطوّر واجهات' },
      { key: 'department', label: 'القسم', type: 'text', placeholder: 'قسم البرمجة' },
      { key: 'startDate', label: 'تاريخ بداية العمل', type: 'date', required: true },
      { key: 'salary', label: 'الراتب الشهري (جنيه)', type: 'number', min: 'positive', required: true, placeholder: '12000' },
      { key: 'probationMonths', label: 'مدة التجربة (شهور)', type: 'number', placeholder: '3' },
      { key: 'workHours', label: 'مواعيد العمل', type: 'text', placeholder: 'من ٩ صباحًا إلى ٥ مساءً، السبت إلى الخميس' },
      { key: 'notes', label: 'ملاحظات إضافية', type: 'lines', placeholder: 'سطر لكل ملاحظة' },
    ],
    body(data, { esc, formatDate, tafqeet, bullets, company }) {
      const probation = String(data.probationMonths || '').trim();
      const hours = String(data.workHours || '').trim();
      return `
        <p>السيد/ة <strong>${esc(data.employeeName)}</strong> المحترم/ة،</p>
        <p>يسعدنا في ${esc(company.name || 'الشركة')} أن نعرض عليكم العمل بوظيفة <strong>${esc(data.position)}</strong>${
          data.department ? ` بقسم <strong>${esc(data.department)}</strong>` : ''
        }، وذلك وفق الشروط الآتية:</p>
        <table>
          <tr><th>البند</th><th>التفاصيل</th></tr>
          <tr><td>المسمى الوظيفي</td><td>${esc(data.position)}</td></tr>
          ${data.department ? `<tr><td>القسم</td><td>${esc(data.department)}</td></tr>` : ''}
          <tr><td>تاريخ بداية العمل</td><td>${esc(formatDate(data.startDate))}</td></tr>
          <tr><td>الراتب الشهري</td><td>${esc(Number(data.salary).toLocaleString('en-US'))} جنيهًا مصريًا</td></tr>
          <tr><td>الراتب كتابةً</td><td>فقط ${esc(tafqeet(Number(data.salary)))} لا غير</td></tr>
          ${probation ? `<tr><td>مدة التجربة</td><td>${esc(probation)} شهور من تاريخ بداية العمل</td></tr>` : ''}
          ${hours ? `<tr><td>مواعيد العمل</td><td>${esc(hours)}</td></tr>` : ''}
        </table>
        <p>يُصرف الراتب شهريًا وفقًا للائحة الشركة، ويخضع هذا العرض لسياسة العمل الداخلية المعتمدة.</p>
        ${data.notes ? `<p>ملاحظات:</p><ul>${bullets(data.notes)}</ul>` : ''}
        <p>برجاء التوقيع بالعلم والموافقة على البنود أعلاه في حال قبول العرض.</p>`;
    },
  },

  {
    id: 'experience',
    title: 'شهادة خبرة',
    short: 'شهادة بمدة العمل والمهام',
    description: 'شهادة خبرة رسمية على ترويسة الشركة، فيها المدة والمهام، وتصلح لتقديمها لجهة أخرى.',
    fields: [
      issueDate,
      { key: 'employeeName', label: 'اسم الموظف', type: 'text', required: true, placeholder: 'محمد أحمد كامل' },
      { key: 'position', label: 'المسمى الوظيفي', type: 'text', required: true, placeholder: 'مطوّر واجهات' },
      { key: 'fromDate', label: 'من تاريخ', type: 'date', required: true },
      { key: 'toDate', label: 'إلى تاريخ', type: 'date', required: true },
      { key: 'duties', label: 'أهم المهام', type: 'lines', required: true, placeholder: 'سطر لكل مهمة' },
    ],
    validate(data) {
      if (isValidDate(data.fromDate) && isValidDate(data.toDate) && data.toDate < data.fromDate) {
        return [{ key: 'toDate', label: 'إلى تاريخ', code: 'date_order', message: MESSAGES.date_order }];
      }
      return [];
    },
    body(data, { esc, formatDate, bullets, company }) {
      return `
        <p>إلى من يهمه الأمر،</p>
        <p>تشهد ${esc(company.name || 'الشركة')} بأن السيد/ة <strong>${esc(data.employeeName)}</strong> قد عمل/ت لدينا بوظيفة
        <strong>${esc(data.position)}</strong> في الفترة من <strong>${esc(formatDate(data.fromDate))}</strong>
        إلى <strong>${esc(formatDate(data.toDate))}</strong>.</p>
        <p>وقد كان من أهم مهامه/ا خلال هذه الفترة:</p>
        <ul>${bullets(data.duties)}</ul>
        <p>وقد أظهر/ت خلال فترة عمله/ا الجدية والالتزام، ونتمنى له/ا التوفيق في خطواته/ا القادمة.</p>
        <p>أُعطيت هذه الشهادة بناءً على طلبه/ا دون أدنى مسؤولية على الشركة تجاه أي جهة أخرى.</p>`;
    },
  },

  {
    id: 'warning',
    title: 'إنذار كتابي',
    short: 'تنبيه رسمي موثّق',
    description: 'إنذار مكتوب بمخالفة محددة وتاريخها والإجراء المتخذ، بشكل موثّق يصلح لملف الموظف.',
    fields: [
      issueDate,
      { key: 'employeeName', label: 'اسم الموظف', type: 'text', required: true, placeholder: 'محمد أحمد كامل' },
      { key: 'position', label: 'المسمى الوظيفي', type: 'text', placeholder: 'مطوّر واجهات' },
      { key: 'incidentDate', label: 'تاريخ المخالفة', type: 'date', required: true },
      { key: 'description', label: 'وصف المخالفة', type: 'textarea', required: true, placeholder: 'اكتب ما حدث بالتفصيل وبدون تعليق شخصي' },
      { key: 'action', label: 'الإجراء المتخذ', type: 'text', placeholder: 'خصم يوم من الراتب / إنذار أول' },
    ],
    body(data, { esc, formatDate }) {
      return `
        <p>السيد/ة <strong>${esc(data.employeeName)}</strong>${data.position ? ` — ${esc(data.position)}` : ''}،</p>
        <p>بالإشارة إلى المخالفة التي حدثت بتاريخ <strong>${esc(formatDate(data.incidentDate))}</strong>،
        ووفقًا للائحة العمل بالشركة، نوجه إليكم هذا الإنذار لما يلي:</p>
        <p>${esc(data.description)}</p>
        ${data.action ? `<p><strong>الإجراء المتخذ:</strong> ${esc(data.action)}</p>` : ''}
        <p>نرجو الالتزام بتعليمات العمل وتجنّب تكرار المخالفة، حيث إن تكرارها يعرّضكم لإجراءات أشد
        تصل إلى إنهاء التعاقد وفقًا للقانون ولوائح الشركة.</p>
        <p>هذا الإنذار يُحفظ في ملفكم الوظيفي، ولكم حق الرد عليه كتابةً خلال أسبوع من تاريخه.</p>`;
    },
  },

  {
    id: 'handover',
    title: 'إقرار استلام عهدة',
    short: 'أجهزة ومستندات باسم الموظف',
    description: 'إقرار باستلام عهدة (لابتوب، موبايل، مفاتيح، مستندات) بسردها والالتزام بردّها.',
    fields: [
      issueDate,
      { key: 'employeeName', label: 'اسم الموظف', type: 'text', required: true, placeholder: 'محمد أحمد كامل' },
      { key: 'position', label: 'المسمى الوظيفي', type: 'text', placeholder: 'مطوّر واجهات' },
      { key: 'items', label: 'العهدة (سطر لكل عنصر)', type: 'lines', required: true, placeholder: 'لابتوب Dell — رقم مسلسل 12345\nموبايل — رقم 01000000000' },
    ],
    body(data, { esc, formatDate }) {
      const rows = String(data.items || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, index) => `<tr><td>${index + 1}</td><td>${esc(line)}</td></tr>`)
        .join('');

      return `
        <p>أقر أنا الموقّع أدناه <strong>${esc(data.employeeName)}</strong>${
          data.position ? ` — ${esc(data.position)}` : ''
        } باستلام العهدة الموضّحة أدناه بتاريخ <strong>${esc(formatDate(data.issueDate))}</strong>:</p>
        <table>
          <tr><th style="width:12%">م</th><th>البيان</th></tr>
          ${rows}
        </table>
        <p>وأتعهد بالمحافظة عليها واستخدامها في أغراض العمل فقط، وبردّها بحالة سليمة عند طلب الشركة
        أو عند انتهاء العلاقة الوظيفية.</p>
        <p>وفي حال الفقد أو التلف بسبب الإهمال، أتحمل قيمة العهدة أو تكلفة إصلاحها وفق تقدير الشركة.</p>`;
    },
  },

  {
    id: 'jd',
    title: 'وصف وظيفي',
    short: 'المهام والمتطلبات',
    description: 'وصف وظيفي جاهز للنشر في إعلان التوظيف أو لتسليمه للموظف الجديد.',
    fields: [
      issueDate,
      { key: 'jobTitle', label: 'المسمى الوظيفي', type: 'text', required: true, placeholder: 'مطوّر واجهات' },
      { key: 'department', label: 'القسم', type: 'text', required: true, placeholder: 'قسم البرمجة' },
      { key: 'reportsTo', label: 'يتبع مباشرةً', type: 'text', placeholder: 'مدير قسم البرمجة' },
      { key: 'purpose', label: 'الغرض من الوظيفة', type: 'textarea', required: true, placeholder: 'جملتين عن سبب وجود الوظيفة' },
      { key: 'duties', label: 'المهام والمسؤوليات', type: 'lines', required: true },
      { key: 'requirements', label: 'المتطلبات', type: 'lines', required: true },
    ],
    body(data, { esc, bullets }) {
      return `
        <p><strong>الغرض من الوظيفة:</strong> ${esc(data.purpose)}</p>
        <table>
          <tr><th style="width:30%">البند</th><th>التفاصيل</th></tr>
          <tr><td>المسمى الوظيفي</td><td>${esc(data.jobTitle)}</td></tr>
          <tr><td>القسم</td><td>${esc(data.department)}</td></tr>
          ${data.reportsTo ? `<tr><td>يتبع مباشرةً</td><td>${esc(data.reportsTo)}</td></tr>` : ''}
        </table>
        <p><strong>المهام والمسؤوليات:</strong></p>
        <ul>${bullets(data.duties)}</ul>
        <p><strong>المتطلبات:</strong></p>
        <ul>${bullets(data.requirements)}</ul>`;
    },
  },
];

export function findTemplate(id) {
  return TEMPLATES.find((template) => template.id === id) || null;
}
