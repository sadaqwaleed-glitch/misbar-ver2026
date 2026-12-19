/* ── تدقيق العقود: قائمة تحقق + تقرير تدقيق، على الجهاز بلا ذكاء اصطناعي ──
   • يعمل على نص أي عقد: ما يصوغه المسبار (الإيجار السكني/التجاري، البيع، العمل) أو عقد خارجي يُرفع (PDF / Word / نص).
   • العناصر الأساسية لكل عقد تُفحص؛ الناقص يُذكر بين [ ].
   • البنود المخالفة تُطابق على القوانين الفلسطينية السارية في الضفة الغربية (مجلة الأحكام العدلية، قانون العمل 7/2000،
     قانون المالكين والمستأجرين 62/1953، قانون انتقال الأراضي، قانون التصرف 49/1953) مع البديل المقترح.
     القانون المدني الأردني 43/1976 غير ساري في الضفة الغربية: الإحالة إليه تُعدّ مخالفة.
   • أرقام المواد مطابقة على نصوص القاعدة المحلية، ونصها يُجلب من /api/admin/misbar/articles. */
(function () {
'use strict';
const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ');
const LAW = {
  LAB: ['قانون العمل الفلسطيني رقم (7) لسنة 2000', 'قانون العمل رقم (7) لسنة 2000'],
  MAJ: ['مجلة الأحكام العدلية', 'مجلة الأحكام العدلية'],
  LND: ['قانون المالكين والمستأجرين قانون رقم (62) لسنة 1953', 'قانون المالكين والمستأجرين رقم (62) لسنة 1953'],
  LTR: ['قانون انتقال الأراضي [الباب (81) لسنة 1920]', 'قانون انتقال الأراضي لسنة 1920'],
  DSP: ['قانون التصرف في الأموال غير المنقولة رقم (49) لسنة 1953', 'قانون التصرف في الأموال غير المنقولة رقم (49) لسنة 1953']
};
const ref = (k, n) => ({ law: LAW[k][0], n: String(n), title: LAW[k][1] + ' — المادة (' + n + ')' });
const num = s => { const m = /(\d+)/.exec(s || ''); return m ? +m[1] : 0 };
const WORDN = { 'شهر': 1, 'شهرين': 2, 'شهران': 2, 'ثلاثة': 3, 'ثلاث': 3, 'اربعة': 4, 'اربع': 4, 'خمسة': 5, 'ستة': 6, 'سنة': 12, 'سنتين': 24, 'ثلاث سنوات': 36 };
const months = s => { const t = N(s); const d = /(\d+)\s*(شهر|اشهر|شهور|سنة|سنوات|سنين|يوم|ايام)/.exec(t); if (d) return /سن/.test(d[2]) ? +d[1] * 12 : /يوم|ايام/.test(d[2]) ? +d[1] / 30 : +d[1];
  for (const [w, v] of Object.entries(WORDN)) if (new RegExp('(^|\\s)' + w + '(\\s|$)').test(t)) return v; return 0 };

/* ═══ العناصر الأساسية: [الاسم، تعبير البحث، الأساس] ═══ */
const COMMON = [['الطرفان وبياناتهما (الاسم والهوية)', /هوي[ةه]|الفريق الاول|الطرف الاول/], ['تاريخ العقد', /بتاريخ|تاريخ[: ]+\d|\d{1,2}\/\d{1,2}\/\d{4}/], ['توقيع الطرفين', /توقيع|التوقيع/]];
const TYPES = {
  lease_res: { label: 'عقد إيجار سكني', detect: /ايجار|مستاجر|مؤجر|موجر|ماجور/,
    need: [['وصف المأجور وتعيينه', /شق[ةه]|الماجور|العين المؤجر[ةه]|العقار/, ref('MAJ', 449)], ['بدل الإيجار ومقداره', /بدل الايجار|الاجر[ةه]\s/, ref('MAJ', 450)], ['مدة الإيجار (البدء والانتهاء)', /مد[ةه] (هذا )?(العقد|الايجار|الاجار[ةه])|تبدا|تنتهي/],
      ['الغاية من الاستعمال (السكن)', /للسكن|السكن/], ['مبلغ التأمين ومصيره', /تامين|وديع[ةه]/], ['الصيانة والنفقات', /صيان[ةه]|الكهرباء|المياه/], ['التسليم ومحضره', /تسليم|يسلم/]] },
  lease_com: { label: 'عقد إيجار تجاري', detect: /محل تجاري|عقار تجاري|مخزن|مكتب تجاري|للتجار[ةه]/,
    need: [['وصف المأجور وتعيينه', /محل|الماجور|العين المؤجر[ةه]|العقار/, ref('MAJ', 449)], ['بدل الإيجار ومقداره', /بدل الايجار|الاجر[ةه]\s/, ref('MAJ', 450)], ['مدة الإيجار (البدء والانتهاء)', /مد[ةه] (هذا )?(العقد|الايجار|الاجار[ةه])|تبدا|تنتهي/],
      ['نوع النشاط التجاري المسموح', /نشاط|لغاي[ةه]|لاستعماله (ك|في)|تجار[ةه]/], ['التراخيص ومن يستخرجها', /ترخيص|رخص[ةه]/], ['التأجير من الباطن والتنازل والخلو', /الباطن|التنازل|خلو/], ['مبلغ التأمين ومصيره', /تامين|وديع[ةه]/], ['الصيانة والنفقات', /صيان[ةه]|الكهرباء|المياه/]] },
  sale: { label: 'عقد بيع', detect: /بيع|البائع|المشتري|المبيع/,
    need: [['المبيع ووصفه المميز', /المبيع|العين المبيع[ةه]/, ref('MAJ', 200)], ['الثمن ومقداره', /الثمن|ثمن/, ref('MAJ', 238)], ['عملة الثمن ونوعها', /دينار اردني|شيكل|دولار|يورو/, ref('MAJ', 240)],
      ['طريقة دفع الثمن وموعده', /يدفع|دفع[ةه]|نقدا|شيك|اقساط|حوال[ةه]/], ['التسليم وموعده ومكانه', /تسليم|يسلم/, ref('MAJ', 263)], ['ضمان العيوب', /عيب|عيوب|ضمان/, ref('MAJ', 336)]] },
  labor: { label: 'عقد عمل', detect: /صاحب العمل|العامل|الموظف|الراتب|الاجر الشهري/,
    need: [['المسمى الوظيفي ونوع العمل', /المسمي الوظيفي|بوظيف[ةه]|نوع العمل|طبيع[ةه] العمل|يعمل (ب|ك)/, ref('LAB', 28)], ['الأجر ومقداره', /الاجر|الراتب/, ref('LAB', 28)], ['مدة العقد (محدد/غير محدد)', /مد[ةه] (هذا )?العقد|غير محدد المد[ةه]|محدد المد[ةه]|لمد[ةه]/, ref('LAB', 28)],
      ['فترة التجربة', /تجرب[ةه]/, ref('LAB', 29)], ['مكان العمل', /مكان العمل|مقر العمل|في (مدين[ةه]|فرع)/, ref('LAB', 28)], ['ساعات العمل', /ساعات العمل|ساع[ةه] (يوميا|اسبوعيا)/, ref('LAB', 68)], ['الإجازات', /اجاز[ةه]|اجازات/, ref('LAB', 74)], ['تاريخ المباشرة', /المباشر[ةه]|يباشر|تاريخ بدء العمل/]] }
};

/* ═══ البنود المخالفة: [المعيار، الوصف، المرجع، البديل] ═══ */
const CLAUSE_ANY = [
  { re: /القانون المدني الاردني|رقم \(?43\)? لسن[ةه] 1976/, t: 'يحيل العقد إلى القانون المدني الأردني رقم (43) لسنة 1976، وهو غير ساري في الضفة الغربية.', ref: null, alt: 'تخضع أحكام هذا العقد للتشريعات الفلسطينية السارية، وفيما لم يرد فيه نص لأحكام مجلة الأحكام العدلية.' }
];
const CLAUSES = {
  lease: [
    { re: /(مفسوخا|يفسخ|ينفسخ)[^.؛]{0,40}(تلقائي|بحكم القانون|دون (حاج[ةه] (ل|الي) )?(اشعار|انذار))|يحق للمؤجر (اخلاء|اخراج)[^.؛]{0,40}(فورا|دون|بدون)/, t: 'بند فسخ أو إخلاء تلقائي دون إنذار ودون حكم. لا يجوز إخراج المستأجر بقطع النظر عن انتهاء الأجل إلا في الأحوال المحصورة وبحكم أو أمر من المحكمة.', ref: ref('LND', 4),
      alt: 'إذا تخلّف المستأجر عن دفع بدل الإيجار المستحق أو أخلّ بشروط العقد، جاز للمؤجر إنذاره عدلياً والمطالبة بالإخلاء أمام المحكمة المختصة وفق المادة (4) من قانون المالكين والمستأجرين.' },
    { re: /يتنازل المستاجر[^.؛]{0,60}(حماي[ةه]|الامتداد|قانون المالكين)|لا يسري قانون المالكين|يسقط حق المستاجر في البقاء/, t: 'تنازل مسبق عن الحماية التي يقررها قانون المالكين والمستأجرين؛ الحماية من الإخلاء من النظام العام ولا يُعتد بالتنازل المسبق عنها.', ref: ref('LND', 4),
      alt: 'لا يخل هذا العقد بأي حماية أو امتداد يقرره قانون المالكين والمستأجرين للمستأجر.' },
    { re: /(للمؤجر|يحق للمالك)[^.؛]{0,50}(قطع|ايقاف|وقف)[^.؛]{0,20}(الماء|المياه|الكهرباء)/, t: 'يجيز للمؤجر قطع المياه أو الكهرباء للضغط على المستأجر، وهو فعل محظور ومعاقب عليه.', ref: ref('LND', 6),
      alt: 'يلجأ المؤجر عند الإخلال إلى الإنذار العدلي والمطالبة القضائية، ولا يجوز له قطع الخدمات عن المأجور.' },
    { re: /(للمؤجر|يحق للمالك)[^.؛]{0,30}(دخول|يدخل)[^.؛]{0,30}(في اي وقت|دون اذن|دون اشعار)/, t: 'دخول المؤجر المأجور في أي وقت ودون إشعار ينقض حق المستأجر في الانتفاع الهادئ.', ref: ref('LND', 6),
      alt: 'يحق للمؤجر معاينة المأجور بموعد متفق عليه مسبقاً وفي وقت مناسب.' }
  ],
  sale: [
    { re: /(بريء|البراء[ةه]) من (كل|جميع) (عيب|العيوب)/, lvl: 'warn', t: 'شرط البراءة من كل عيب جائز (المادة 342) لكنه يُسقط حق المشتري في الرد بالعيب القديم؛ يجب أن يكون المشتري على علم به.', ref: ref('MAJ', 342), alt: 'يضمن البائع خلو المبيع من العيوب القديمة الخفية، ويُستثنى منها ما ذُكر صراحة: [العيوب المعلومة].' },
    { re: /(ب|مبلغ|قدره|ثمن)\s*\d[\d,.]*\s*دينار(?! اردني)(?!ا اردنيا)/, lvl: 'warn', t: 'ذُكر الثمن «ديناراً» دون بيان نوع الدينار؛ البيع بدينار لم يُبين نوعه في بلد تتعدد فيه أنواعه فاسد.', ref: ref('MAJ', 240), alt: 'الثمن [المبلغ] ديناراً أردنياً.' }
  ],
  land: { re: /(ارض|قطع[ةه] (الارض|رقم)|حوض|عقار|شق[ةه])/, need: /دائر[ةه] (تسجيل )?الاراضي|الطابو|سلط[ةه] الاراضي/, t: 'المبيع مال غير منقول ولا يُلزم العقد الطرفين بإتمام البيع والفراغ لدى دائرة تسجيل الأراضي؛ البيع العادي خارجها لا ينقل الملكية.', ref: ref('DSP', 2),
    alt: 'يلتزم الطرفان بإتمام معاملة البيع والفراغ لدى دائرة تسجيل الأراضي المختصة خلال [المدة] من تاريخ هذا العقد، ويتحمل [الطرف] الرسوم.' },
  labor: [
    { test: s => { const m = /(فتر[ةه]|مد[ةه]) (ال)?تجرب[ةه][^.؛]{0,40}/.exec(s); return m && months(m[0]) > 3 }, t: 'فترة التجربة أطول من ثلاثة أشهر.', ref: ref('LAB', 29), alt: 'يخضع العامل لفترة تجربة مدتها ثلاثة أشهر لا تتكرر لدى صاحب العمل نفسه.' },
    { re: /تجدد فتر[ةه] التجرب[ةه]|تمدد فتر[ةه] التجرب[ةه]|تجرب[ةه] (اخري|ثاني[ةه]|ثانيه)/, t: 'تكرار فترة التجربة أو تمديدها.', ref: ref('LAB', 29), alt: 'لا تتكرر فترة التجربة أكثر من مرة واحدة لدى صاحب العمل نفسه.' },
    { re: /يتنازل العامل|لا يستحق العامل[^.؛]{0,40}(مكافا[ةه]|تعويض|اجاز)|دون (اي )?مكافا[ةه] نهاي[ةه] الخدم[ةه]/, t: 'تنازل العامل مسبقاً عن حقوق قانونية (المكافأة أو التعويض أو الإجازات)؛ أحكام قانون العمل حد أدنى لا يجوز التنازل عنه.', ref: ref('LAB', 6), alt: 'يستحق العامل كامل حقوقه المقررة في قانون العمل، ويطبق ما هو أفضل للعامل.' },
    { test: s => { const m = /(\d{2})\s*ساع[ةه][^.؛]{0,15}(اسبوعيا|في الاسبوع|اسبوع)/.exec(s); return m && +m[1] > 45 }, t: 'ساعات العمل الأسبوعية تتجاوز خمساً وأربعين ساعة.', ref: ref('LAB', 68), alt: 'ساعات العمل الفعلي خمس وأربعون ساعة في الأسبوع، وما زاد عليها عمل إضافي.' },
    { re: /(دون|بدون|لا يستحق)[^.؛]{0,15}(اجر|بدل|مقابل)[^.؛]{0,10}(العمل )?الاضافي|العمل الاضافي[^.؛]{0,30}(دون|بلا) (اجر|مقابل)/, t: 'عمل إضافي بلا أجر.', ref: ref('LAB', 71), alt: 'يُدفع للعامل أجر ساعة ونصف عن كل ساعة عمل إضافية، ولا تتجاوز الساعات الإضافية اثنتي عشرة ساعة أسبوعياً.' },
    { test: s => { const m = /اجاز[ةه] سنوي[ةه][^.؛]{0,40}/.exec(s); if (!m) return false; const t = m[0]; const d = /(\d+)\s*(يوم|ايام)/.exec(t); return (d && +d[1] < 14) || /(^|\s)اسبوع( واحد)?(\s|$)/.test(t) && !/اسبوعان|اسبوعين/.test(t) }, t: 'الإجازة السنوية أقل من أسبوعين.', ref: ref('LAB', 74), alt: 'يستحق العامل إجازة سنوية مدفوعة الأجر مدتها أسبوعان، وثلاثة أسابيع في الأعمال الخطرة أو لمن أمضى خمس سنوات.' },
    { re: /(لصاحب العمل|يحق للشرك[ةه]|يحق لصاحب العمل)[^.؛]{0,40}(انهاء|فصل)[^.؛]{0,40}(دون|بدون) (اشعار|انذار|سبب)|في اي وقت دون (اشعار|سبب)/, t: 'إنهاء العقد في أي وقت دون إشعار أو دون سبب؛ يلزم إشعار قبل شهر، والإنهاء دون أسباب موجبة تعسفي.', ref: ref('LAB', 46), alt: 'يجوز لأي من الطرفين إنهاء العقد غير محدد المدة بإشعار خطي بعلم الوصول قبل شهر، مع مراعاة أحكام الفصل التعسفي.' },
    { test: s => { const m = /(مد[ةه] (هذا )?العقد|لمد[ةه])[^.؛]{0,30}/.exec(s); return m && /سن/.test(m[0]) && months(m[0]) > 24 }, t: 'مدة العقد محدد المدة تتجاوز سنتين.', ref: ref('LAB', 25), alt: 'مدة العقد [سنة / سنتان] بحد أقصى سنتين متتاليتين بما فيها التجديد، وإن استمر بعدها اعتُبر غير محدد المدة.' },
    { re: /(في اي|باي) مكان (يحدده|تحدده|يراه)/, lvl: 'warn', t: 'نقل العامل إلى أي مكان يحدده صاحب العمل؛ لا يُلزم العامل بالعمل في مكان غير المتفق عليه إذا أدى إلى تغيير مكان إقامته.', ref: ref('LAB', 31), alt: 'مكان العمل [المدينة/الفرع]، ولا يُنقل العامل إلى مكان يقتضي تغيير إقامته إلا بموافقته.' }
  ]
};

/* ═══ التصنيف التلقائي ═══ */
function detect(text) { const s = N(text);
  if (TYPES.labor.detect.test(s) && /صاحب العمل|العامل/.test(s)) return 'labor';
  if (TYPES.lease_res.detect.test(s)) return TYPES.lease_com.detect.test(s) ? 'lease_com' : 'lease_res';
  if (TYPES.sale.detect.test(s)) return 'sale'; return '' }

/* ═══ التدقيق ═══ */
function audit(type, text) {
  const s = N(text), T = TYPES[type]; if (!T) return null;
  const missing = [], violations = [], recs = [];
  const gaps = (String(text).match(/\[(?:ناقص|يُستكمل)[^\]]*\]/g) || []).map(x => x.replace(/^\[(?:ناقص|يُستكمل):?\s*/, '').replace(/\]$/, ''));
  for (const [n, rx, r] of [...COMMON, ...T.need]) if (!rx.test(s)) missing.push({ n, ref: r });
  for (const g of [...new Set(gaps)]) missing.push({ n: g, blank: true });
  const rules = [...CLAUSE_ANY, ...(type.startsWith('lease') ? CLAUSES.lease : CLAUSES[type] || [])];
  for (const c of rules) { const hit = c.test ? c.test(s) : c.re.test(s); if (hit) violations.push({ lvl: c.lvl || 'bad', t: c.t, ref: c.ref, alt: c.alt }) }
  if (type === 'sale' && CLAUSES.land.re.test(s) && !CLAUSES.land.need.test(s)) violations.push({ lvl: 'bad', ...CLAUSES.land });
  /* توصيات */
  if (!/اختصاص|المحاكم|محكم[ةه]/.test(s)) recs.push('أضف بند الاختصاص القضائي (محاكم المدينة التي يقع فيها العقار أو مكان التنفيذ).');
  if (!/نسختين|نسخ[ةه]/.test(s)) recs.push('اذكر عدد النسخ الأصلية وأن بيد كل طرف نسخة.');
  if (type.startsWith('lease')) { recs.push('تحقق من صفة المؤجر وحقه في التأجير وسند الملكية (رقم القطعة والحوض).'); recs.push('أي شرط للإخلاء يُصاغ بما ينسجم مع المادة (4) من قانون المالكين والمستأجرين وتعديل 2022 (إيداع الأجرة في صندوق المحكمة).');
    if (type === 'lease_com') recs.push('حدّد النشاط التجاري ومن يتحمل الترخيص والرسوم البلدية، وحكم الخلو والتأجير من الباطن.') }
  if (type === 'sale') { recs.push('تأكد من ملكية البائع وخلو المبيع من الرهن والحجز (إخراج قيد حديث للعقار أو رخصة المركبة).'); if (!/شرط جزائي|تعويض/.test(s)) recs.push('فكّر في شرط جزائي معقول عند التأخر في التسليم أو الدفع.') }
  if (type === 'labor') { recs.push('يُنظَّم العقد بالعربية ويوقّعه الطرفان وتُعطى نسخة للعامل (المادة 28).'); recs.push('بيّن الأجر الإجمالي وموعد صرفه وبدلات المواصلات والعمل الإضافي، وتسجيل العامل وإصابات العمل.') }
  const bad = violations.filter(v => v.lvl === 'bad').length, warn = violations.length - bad;
  const score = Math.max(0, 100 - bad * 22 - warn * 8 - missing.length * 7);
  const grade = bad === 0 && score >= 75 ? 'عالية' : score >= 45 && bad <= 1 ? 'متوسطة' : 'منخفضة';
  return { type, label: T.label, score, grade, missing, violations, recs, checked: COMMON.length + T.need.length };
}

/* ═══ العرض ═══ */
let REFS = {}, LAST = [];
function html(r, opts) {
  if (!r) return '';
  opts = opts || {}; LAST = []; const rb = x => { if (!x) return ''; const i = LAST.push(x) - 1; return `<button type="button" class="btn sm au-ref" data-act="auRef" data-v="${i}">نص ${h(x.title.replace(/^.*?(— )/, ''))} · ${h(x.title.split(' — ')[0])}</button><div class="au-art" id="auArt${i}"></div>` };
  const gc = { 'عالية': 'ok', 'متوسطة': 'mid', 'منخفضة': 'low' }[r.grade];
  return `<section class="panel au-rep"><header><h2>تقرير التدقيق${opts.name ? ' · ' + h(opts.name) : ''}</h2><span class="m">${h(r.label)} · تدقيق محلي على القوانين الفلسطينية السارية في الضفة الغربية</span></header><div class="bd">
   <div class="au-grade ${gc}"><div><small>درجة سلامة العقد</small><b>${h(r.grade)}</b></div><div class="au-bar"><i style="width:${r.score}%"></i></div><span>${r.score}/100</span></div>
   <h3>العناصر الأساسية ${r.missing.length ? '<span class="pill warn">ينقص ' + r.missing.length + '</span>' : '<span class="pill ok">مكتملة</span>'}</h3>
   ${r.missing.length ? `<ul class="au-miss">${r.missing.map(m => `<li><code>[${h(m.n)}]</code>${m.blank ? ' <small class="m">فراغ في النص</small>' : ''}${m.ref ? ' ' + rb(m.ref) : ''}</li>`).join('')}</ul>` : '<p class="m">فُحص ' + r.checked + ' عنصراً أساسياً ووُجدت كلها.</p>'}
   <h3>الشروط المخالفة للقانون ${r.violations.length ? '<span class="pill bad">' + r.violations.length + '</span>' : '<span class="pill ok">لا يوجد</span>'}</h3>
   ${r.violations.length ? r.violations.map(v => `<div class="au-v ${v.lvl}"><p>${v.lvl === 'bad' ? '⛔' : '⚠'} ${h(v.t)}</p>${v.alt ? `<p class="au-alt"><b>البديل المقترح:</b> ${h(v.alt)}</p>` : ''}${rb(v.ref)}</div>`).join('') : '<p class="m">لم يُعثر على بند تعسفي أو مخالف من البنود المعروفة. هذا لا يغني عن قراءة المحامي.</p>'}
   <h3>توصيات للمحامي قبل التوقيع</h3><ul class="au-recs">${r.recs.map(x => `<li>${h(x)}</li>`).join('')}</ul>
   <p class="m au-foot">لا يُستند في التدقيق إلى القانون المدني الأردني رقم (43) لسنة 1976 لأنه غير ساري في الضفة الغربية. التقرير أداة مساعدة ولا يحل محل رأي المحامي.</p>
  </div></section>`;
}
if (typeof A !== 'undefined') A.auRef = async i => { const x = LAST[+i], box = document.getElementById('auArt' + i); if (!x || !box) return; const k = x.law + '|' + x.n;
  if (box.innerHTML) { box.innerHTML = ''; return } box.innerHTML = '<p class="m">جارٍ جلب النص من القاعدة المحلية…</p>';
  try { if (!REFS[k]) { const r = await fetch('/api/admin/misbar/articles?law=' + encodeURIComponent(x.law) + '&n=' + encodeURIComponent(x.n), { credentials: 'same-origin' }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'غير متاح');
      REFS[k] = (j.arts || []).map(a => `<p><b>${h(a.label || 'المادة (' + a.n + ')')}</b> ${a.missing ? '<span class="m">لم تُعثر عليها</span>' : h(a.text || '')}</p>`).join('') }
    box.innerHTML = '<div class="dr-art">' + REFS[k] + '</div>' } catch (e) { box.innerHTML = '<p class="m">تعذّر جلب النص: ' + h(e.message) + '</p>' } };

window.MQ_audit = { types: () => Object.entries(TYPES).map(([k, t]) => [k, t.label]), detect, audit, html };
if (typeof V === 'undefined' || typeof A === 'undefined') return;

/* ═══ مركز الصياغة: «تدقيق عقد (رفع ملف)» ═══ */
const AU = { open: false, type: '', text: '', name: '', rep: null, busy: '' };
const strip = x => String(x || '').replace(/<br\s*\/?>/g, '\n').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const panel = () => `<section class="panel au-up" id="auUp"><header><h2>تدقيق عقد خارجي</h2><span class="m">عقد لم يصغه المسبار: ملف ثابت التنسيق أو مستند وورد أو نص — يُقرأ ويُدقق على هذا الجهاز</span></header><div class="bd">
  <div class="toolbar"><label class="btn pri au-file">📄 تدقيق عقد (رفع ملف)<input type="file" id="auFile" accept=".pdf,.docx,.txt" hidden></label>
   <select class="field" id="auType" style="width:auto"><option value="">نوع العقد: تلقائي</option>${MQ_audit.types().map(([k, l]) => `<option value="${k}"${AU.type === k ? ' selected' : ''}>${h(l)}</option>`).join('')}</select>
   <button type="button" class="btn" data-act="auRun">تدقيق النص الملصق</button>${AU.rep || AU.text ? '<button type="button" class="btn" data-act="auClear">مسح</button>' : ''}<span class="m">${h(AU.busy || (AU.name ? 'الملف: ' + AU.name : ''))}</span></div>
  <textarea class="field" id="auText" rows="${AU.text ? 6 : 3}" placeholder="أو الصق نص العقد هنا ثم اضغط «تدقيق النص الملصق»">${h(AU.text)}</textarea>
 </div></section>${AU.rep ? html(AU.rep, { name: AU.name }) : ''}`;
const run = () => { const t = AU.type || detect(AU.text); if (!AU.text.trim()) return toast('لا يوجد نص للتدقيق'); if (!t) return toast('لم أتعرّف على نوع العقد؛ اختره من القائمة'); AU.rep = audit(t, AU.text); AU.type = AU.type || ''; draw() };
const draw = () => { if (S.view !== 'dcenter') return; const y = scrollY; render(); scrollTo(0, y) };
A.auRun = () => { const el = document.getElementById('auText'); if (el) AU.text = el.value; run() };
A.auClear = () => { Object.assign(AU, { text: '', name: '', rep: null, busy: '' }); draw() };
document.addEventListener('change', async ev => { const el = ev.target; if (!el) return;
  if (el.id === 'auType') { AU.type = el.value; if (AU.rep) run(); return }
  if (el.id !== 'auFile' || !el.files || !el.files[0]) return; const f = el.files[0], nm = f.name.toLowerCase(); AU.name = f.name; AU.busy = 'جارٍ قراءة الملف…'; AU.rep = null; draw();
  try { let txt = '';
    if (nm.endsWith('.docx')) { if (typeof window.MQ_docxText !== 'function') throw new Error('قارئ Word غير محمّل'); txt = await MQ_docxText(await f.arrayBuffer()) }
    else if (nm.endsWith('.pdf')) { if (typeof window.MQ_extract !== 'function') throw new Error('قارئ PDF غير محمّل'); const u = URL.createObjectURL(f); try { const r = await MQ_extract(u, 'pdf'); txt = typeof r === 'string' ? r : (r && (r.text || r.content)) || '' } finally { URL.revokeObjectURL(u) } }
    else txt = await f.text();
    if (!String(txt).trim()) throw new Error('لم يُستخرج نص من الملف؛ إن كان ممسوحاً فجرّب ملفاً أوضح أو الصق النص');
    AU.text = String(txt); AU.busy = ''; run() } catch (e) { AU.busy = ''; toast(e.message || 'تعذّرت القراءة'); draw() } el.value = '' });
document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'auText') AU.text = ev.target.value });

/* ملحق شاشة مركز الصياغة: تدقيق العقد الناتج عن المحرك + لوحة الرفع */
if (typeof V.dcenter === 'function') { const d0 = V.dcenter; V.dcenter = function () { let out = d0.apply(this, arguments);
  const ct = window.MK_ct, gen = ct && typeof ct.html === 'function' ? ct.html() : '';
  let genRep = ''; if (gen) { const tx = strip(gen), t = detect(tx); if (t) genRep = html(audit(t, tx), { name: 'العقد المُولَّد' }) }
  const i = out.indexOf('<section class="panel"><header><h2>نماذج المكتب'); const add = genRep + panel();
  return i > 0 ? out.slice(0, i) + add + out.slice(i) : out.replace(/<\/div>$/, add + '</div>') } }

/* ملحق شاشة صياغة العقود المحلية (الإيجار A01/A01D وما يُضاف): تقرير التدقيق أسفل المستند */
if (typeof V.draft === 'function') { const d0 = V.draft; V.draft = function () { const out = d0.apply(this, arguments);
  const m = /<article class="dr-doc" id="drDoc">([\s\S]*?)<\/article>/.exec(out); if (!m) return out;
  const tx = strip(m[1]), t = /محل تجاري/.test(N(tx)) ? 'lease_com' : detect(tx); if (!t) return out;
  const rep = html(audit(t, tx), { name: 'المستند الحالي' }); const j = out.lastIndexOf('</div></div>'); return j > 0 ? out.slice(0, j) + rep + out.slice(j) : out + rep } }

const css = document.createElement('style'); css.textContent = `.au-rep h3{font-size:16px;margin:16px 0 6px}.au-grade{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#e3dccb)}
.au-grade small{display:block;opacity:.7}.au-grade b{font-size:22px}.au-grade.ok b{color:#1f7a3a}.au-grade.mid b{color:#a86b00}.au-grade.low b{color:#b3261e}.au-bar{flex:1;height:10px;border-radius:6px;background:rgba(0,0,0,.08);overflow:hidden}
.au-bar i{display:block;height:100%;background:linear-gradient(90deg,#b3261e,#d99a1e,#1f7a3a)}.au-grade.ok .au-bar i{background:#1f7a3a}.au-grade.mid .au-bar i{background:#d99a1e}.au-grade.low .au-bar i{background:#b3261e}
.au-miss{margin:0;padding-inline-start:18px;line-height:2}.au-miss code{background:rgba(179,38,30,.08);color:#b3261e;padding:1px 6px;border-radius:6px;font-family:inherit}
.au-v{border-inline-start:4px solid #b3261e;background:rgba(179,38,30,.05);border-radius:8px;padding:8px 12px;margin:8px 0}.au-v.warn{border-color:#d99a1e;background:rgba(217,154,30,.07)}.au-v p{margin:4px 0;line-height:1.8}
.au-alt{background:rgba(31,122,58,.07);border-radius:6px;padding:6px 10px}.au-recs{margin:0;padding-inline-start:18px;line-height:1.9}.au-foot{margin-top:14px;font-size:12px}.au-ref{margin:4px 0}.au-art p{font-size:13px;line-height:1.8}.au-file{cursor:pointer}`; document.head.appendChild(css);
})();
