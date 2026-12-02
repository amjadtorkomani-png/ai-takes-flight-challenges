// ============================================================
//  AI TAKES FLIGHT — محتوى التحديات (مصدر الحقيقة الوحيد)
//  المصدر: docs/reference/AI-Takes-Flight-Challenges__.pdf
//  أي تعديل على نص سؤال/خيار/شرح يصير هنا فقط — مو داخل Stage.jsx
// ============================================================

export const CHAPTERS = [
  { id: 'ch02', number: '02', title: 'جوّا الطيارة' },
  { id: 'ch03', number: '03', title: 'بعد الهبوط' },
  { id: 'ch04', number: '04', title: 'ورا الكواليس' },
];

/**
 * شكل كل تحدي:
 *  id          رقم التحدي (1..6) — نفس الرقم في قاعدة البيانات
 *  slug        اسم مجلد التحدي داخل src/challenges
 *  chapter     id الفصل
 *  owner       المطوّر المسؤول
 *  title       عنوان التحدي
 *  limit       "الحد" اللي يوضحه التحدي (من العرض)
 *  slide       رقم السلايد اللي يناسبه
 *  pattern     نمط التفاعل
 *  prompt      نص القصة فوق المحاكاة
 *  question    السؤال تحت المحاكاة
 *  options     الخيارات [{ id, label }]
 *  answer      id الخيار الصح — أو null إذا ما فيه جواب صح (كل الخيارات تعرض نفس الشرح)
 *  answerText  سطر "الجواب" في صندوق الشرح
 *  feedback    { correct, wrong } أو { any } لما answer = null
 *  data        بيانات خاصة بالمحاكاة (يستخدمها Stage.jsx)
 *  reference   رابط الدرس المرجعي في Brilliant
 *  durationSec وقت السؤال بالثواني في المسابقة (30 افتراضي، تحدي 1 = 45 لأن فيه سحب)
 *  learn       (اختياري) تعديلات للوضع الفردي /learn بس — تغلب على القيم فوق، والمسابقة ما تتأثر:
 *                intro      صفحة قبل التحدي: [سطور]
 *                answerBy   'stage' = الحل من المحاكاة نفسها (بدون اختيارات) ← زر «التالي»
 *                prompt / question / feedback / data  ← بدل القيم الأصلية
 */
export const CHALLENGES = [
  // ───────────────────────── Chapter 02 ─────────────────────────
  {
    id: 1,
    durationSec: 45,
    slug: 'c1-overhead-bin',
    chapter: 'ch02',
    owner: 'أحمد باحاذق',
    title: 'دبّر مكان لشنطتك',
    limit: 'الحد المكاني',
    slide: 11,
    pattern: 'Logic — Rearrangement · رتّب العناصر في الخانات (سحب وإفلات)',
    prompt: 'دخلت متأخر والكبينة اللي فوق كرسيك مليانة. اسحب الشنط ورتّبها عشان تدخّل شنطتك في أقرب كبينة لك.',
    question: 'فين أقرب كبينة تدخل فيها شنطتك؟',
    options: [
      { id: 'r29', label: 'صف 29' },
      { id: 'r27', label: 'صف 27' },
      { id: 'r24', label: 'صف 24' },
    ],
    answer: 'r24',
    answerText: 'صف 24، بعد تحريك شنطتين.',
    feedback: {
      correct: 'صح، بس شنطتك صارت 5 صفوف قدّامك، بعيدة عن عينك.',
      wrong: '29 مليانة، و27 ما تفضى فيها إلا خانة وحدة مهما رتّبت.',
    },
    data: {
      // كل كبينة 8 خانات. size = عدد الخانات اللي تاخذها الشنطة. null = خانة فاضية
      seatRow: 29,
      myBagSize: 2,
      bins: [
        { row: 29, slots: 8, bags: [{ size: 2, color: 'blue' }, { size: 2, color: 'orange' }, { size: 2, color: 'purple' }, { size: 2, color: 'teal' }] },
        { row: 27, slots: 8, bags: [{ size: 2, color: 'blue' }, null, { size: 2, color: 'orange' }, { size: 1, color: 'purple' }, { size: 2, color: 'teal' }] },
        { row: 24, slots: 8, bags: [{ size: 2, color: 'blue' }, null, { size: 1, color: 'orange' }, { size: 2, color: 'purple' }, null, { size: 1, color: 'teal' }] },
      ],
      // ملاحظة للمطوّر: 27 فيها خانة فاضية وحدة فقط (ما تكفي)، 24 فيها خانتين متفرقتين — لازم تتحرك شنطتين عشان يتجمعوا
    },
    // الوضع الفردي: صفحة قصة قبل التحدي، والحل بالسحب نفسه (بدون اختيارات)، والمقعد في الصف 28
    learn: {
      intro: [
        'دخلت متأخر والكبينة اللي فوق كرسيك مليانة. اسحب الشنط ورتّبها عشان تدخّل شنطتك في أقرب كبينة لك.',
        'ومقعدك في الصف 28.',
      ],
      answerBy: 'stage',
      prompt: '',
      question: 'رتّب الشنط وحط شنطتك في أقرب كبينة تدخل فيها.',
      feedback: {
        correct: 'صح، بس شنطتك صارت 4 صفوف قدّامك، بعيدة عن عينك.',
        wrong: '29 مليانة، و27 ما تفضى فيها إلا خانة وحدة مهما رتّبت. أقرب كبينة تدخل فيها هي 24 بعد تحريك شنطتين.',
      },
      data: { seatRow: 28 },
    },
    reference: 'https://brilliant.org/courses/logic-deduction/',
  },
  {
    id: 2,
    durationSec: 30,
    slug: 'c2-who-opened-bin',
    chapter: 'ch02',
    owner: 'مؤيد البحري',
    title: 'مين فتح الكبينة؟',
    limit: 'الحد البشري',
    slide: 11,
    pattern: 'How AI Works — Temperature · موقف قصير وتخمين بين خيارين',
    prompt: 'انطفت الأنوار. انفتحت كبينة صف 24. واتقفلت بهدوء.',
    question: 'تتوقع اللي فتحها صاحب الشنطة، ولا شخص ثاني؟',
    options: [
      { id: 'owner', label: 'صاحب الشنطة' },
      { id: 'other', label: 'شخص ثاني' },
    ],
    answer: null, // ما أحد يقدر يجزم — الخيارين يطلع بعدهم نفس الشرح
    answerText: 'ما أحد يقدر يجزم.',
    feedback: {
      any: '186 راكب و4 مضيفين، وأي أحد يقدر يفتح أي كبينة. المضيفين ما يقدروا يراقبوا الكل.',
    },
    data: {
      row: 24, // رقم الكبينة اللي تنفتح في المشهد
      passengers: 186,
      crew: 4,
      // تسلسل المشهد (أنيميشن): الأنوار تطفي ← كبينة 24 تنفتح ← تتقفل بهدوء
      sequence: ['lightsOff', 'binOpens', 'binCloses'],
    },
    // الوضع الفردي: الوصف ينزل ويصير جزء من السؤال
    learn: {
      prompt: '',
      question: 'الطيارة صارت هادية والأنوار مطفية، وانفتحت الكبينة رقم 24. تتوقع اللي فتحها صاحب الشنطة، ولا شخص ثاني؟',
    },
    reference: 'https://brilliant.org/courses/how-llms-work/',
  },

  // ───────────────────────── Chapter 03 ─────────────────────────
  {
    id: 3,
    durationSec: 30,
    slug: 'c3-read-the-tag',
    chapter: 'ch03',
    owner: 'مؤيد البحري',
    title: 'اقرأ البطاقة',
    limit: 'الحد التقني',
    slide: 17,
    pattern: 'How AI Works — Reading Digits · تعرّف على رقم من مربعات (بكسلات)',
    prompt: 'بطاقة شنطتك انقطعت وقت النقل. اقرأ آخر خانة.',
    question: 'ايش الرقم الأخير؟',
    options: [
      ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => ({ id: `d${d}`, label: d, group: 'digits' })),
      { id: 'cant', label: 'ما أقدر أحدد' },
    ],
    answer: 'cant',
    answerText: 'ما أقدر أحدد.',
    feedback: {
      correct: 'الجزء الباقي يصلح 0 أو 8 أو 9. البطاقة هي هوية الشنطة، ولو خربت ضاعت هويتها.',
      wrong: 'رقمك واحد من ثلاثة محتملة (0 أو 8 أو 9)، ومافي شي يأكده.',
    },
    data: {
      airport: 'RUH',
      tagNumber: '056 482 713',
      // الجزء الظاهر من الرقم الأخير: شبكة 5 أعمدة × 3 صفوف (1 = مربع أسود)
      // الباقي مقطوع (خط متعرّج + علامة ؟)
      visiblePixels: [
        [0, 1, 1, 1, 0],
        [1, 0, 0, 0, 1],
        [1, 0, 0, 0, 1],
      ],
      gridCols: 5,
      gridRows: 7, // الشبكة الكاملة — آخر 4 صفوف مخفية
      possibleDigits: ['0', '8', '9'],
    },
    reference: 'https://brilliant.org/courses/how-llms-work/',
  },
  {
    id: 4,
    durationSec: 30,
    slug: 'c4-lost-bag-timer',
    chapter: 'ch03',
    owner: 'أحمد باحاذق',
    title: 'العداد شغّال',
    limit: 'الحد الزمني',
    slide: 17,
    pattern: 'How AI Works — Temperature · مؤشر يتحرّك والأعمدة تتغيّر',
    prompt: 'شنطة بدون بطاقة، ومحد يعرف صاحبها. حرّك المؤشر وشوف وضعها يتغيّر مع الأيام.',
    question: 'في اليوم 22، ايش وضع الشنطة؟',
    options: [
      { id: 'airport', label: 'لسا في المطار' },
      { id: 'warehouse', label: 'في المستودع بس مو مفقودة' },
      { id: 'lost', label: 'مفقودة رسمياً' },
    ],
    answer: 'lost',
    answerText: 'مفقودة رسمياً.',
    feedback: {
      correct: 'عدّى 21 يوم. والعداد ماشي: بعد 90 يوم على الأقل يتصرفوا فيها.',
      wrong: 'حرّك المؤشر على 22 وشوف الأعمدة: عدّت حد الـ21 يوم.',
    },
    data: {
      slider: { min: 0, max: 120, start: 3 },
      // كل عمود "يشتغل" (يتلوّن) من اليوم fromDay
      stages: [
        { id: 'airport', label: 'في المطار', fromDay: 0 },
        { id: 'warehouse', label: 'في المستودع المركزي', fromDay: 5 },
        { id: 'lost', label: 'مفقودة رسمياً', fromDay: 21 },
        { id: 'disposal', label: 'ممكن يتصرفوا فيها', fromDay: 90 },
      ],
    },
    reference: 'https://brilliant.org/courses/how-llms-work/',
  },

  // ───────────────────────── Chapter 04 ─────────────────────────
  {
    id: 5,
    durationSec: 30,
    slug: 'c5-who-erased-name',
    chapter: 'ch04',
    owner: 'أحمد باحاذق',
    title: 'مين مسح الاسم؟',
    limit: 'الحد التقني',
    slide: 23,
    pattern: 'How AI Works — Temperature · جرّب بنفسك كذا مرة وبعدين جاوب',
    prompt: 'قسمين فتحوا جدول المناوبات بنفس الوقت، وكل قسم ضاف اسم. اضغط «احفظ» كذا مرة وشوف ايش يبقى.',
    question: 'تقدر تعرف من الملف نفسه مين مسح الاسم؟',
    options: [
      { id: 'yes', label: 'إيه أقدر' },
      { id: 'no', label: 'لا ما أقدر' },
    ],
    answer: 'no',
    answerText: 'لا ما أقدر.',
    feedback: {
      correct: 'الملف يبيّن آخر حفظ بس، وما يحفظ سجل يقول مين عدّل ولا إمتى.',
      wrong: 'دوّر في الملف: مافي اسم ولا وقت للي مسح. آخر واحد يحفظ هو اللي يمشي.',
    },
    data: {
      fileTitle: 'جدول المناوبات: جدة ← الرياض',
      editors: [
        { dept: 'العمليات', verb: 'ضافت', name: 'خالد' },
        { dept: 'التدريب', verb: 'ضاف', name: 'نورة' },
      ],
      // طريقة اللعب: كل ضغطة "احفظ" يتغيّر مين يحفظ آخر واحد (عشوائي)،
      // فيختفي اسم القسم الثاني (✕ اختفى) ويبقى اسم الأخير (✓ موجود). "من جديد" يرجّع الحالة.
    },
    reference: 'https://brilliant.org/courses/how-llms-work/',
  },
  {
    id: 6,
    durationSec: 30,
    slug: 'c6-trust-the-chart',
    chapter: 'ch04',
    owner: 'أحمد باحاذق',
    title: 'تثق بالرسم؟',
    limit: 'حد جودة البيانات',
    slide: 23,
    pattern: 'How AI Works · رسم نقاط وحكم على البيانات',
    prompt: 'متوسط ساعات التدريب لكل أسبوع، من ملف إكسل يتنقل بين الأقسام:',
    question: 'تقدر تعتمد على الأرقام دي؟',
    options: [
      { id: 'trust', label: 'إيه، النقط متقاربة ومافي شي غريب' },
      { id: 'doubt', label: 'لا، ممكن يكون فيه غلط ما يبان' },
    ],
    answer: 'doubt',
    answerText: 'لا، ممكن يكون فيه غلط ما يبان.',
    feedback: {
      correct: 'أسبوع 5 شكله طبيعي (6.5)، بس فيه صف انمسح والمعادلة لسا تقسم على 4 بدل 3. الصح 8.7 تقريباً.',
      wrong: 'افتح أسبوع 5: طالع 6.5 والصح 8.7 تقريباً. أخطاء الجداول ساكتة.',
    },
    data: {
      axis: { xLabel: 'الأسبوع', yMin: 0, yMax: 10, yStep: 2 },
      // النقاط المعروضة في الرسم (متوسط ساعات التدريب)
      points: [
        { week: 1, value: 7.3 },
        { week: 2, value: 6.7 },
        { week: 3, value: 7.6 },
        { week: 4, value: 7.0 },
        { week: 5, value: 6.5 }, // ← الخطأ المخفي
        { week: 6, value: 7.1 },
        { week: 7, value: 6.8 },
        { week: 8, value: 7.4 },
      ],
      // (اختياري) لو ضغط على أسبوع 5 تطلع الصفوف: صف انمسح بس المعادلة تقسم على 4
      week5Rows: [9, 8.5, 8.5, null], // المجموع 26 ÷ 4 = 6.5 ، والصح 26 ÷ 3 ≈ 8.7
    },
    reference: 'https://brilliant.org/courses/how-llms-work/',
  },
];

export const getChallenge = (id) => CHALLENGES.find((c) => c.id === Number(id));
export const DEFAULT_DURATION_SEC = 30;
export const getChapter = (id) => CHAPTERS.find((c) => c.id === id);

/** نسخة التحدي للوضع الفردي: تدمج learn فوق القيم الأصلية */
export function forLearn(c) {
  if (!c.learn) return c;
  const { learn, ...base } = c;
  return {
    ...base,
    ...learn,
    data: { ...base.data, ...learn.data },
    feedback: { ...base.feedback, ...learn.feedback },
  };
}
