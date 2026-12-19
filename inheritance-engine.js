/* حاسبة الإرث الكاملة — المذهب الحنفي (م183 من قانون الأحوال الشخصية 1976) مع نصوص القانون: م180 (الإخوة لأم والمشتركة)، م181 (الرد)، م182 (الوصية الواجبة: تُخرج قبل القسمة).
   مبنية على جدولي الفروض والعصبة والحجب اللذين اعتمدهما المستشار في 2026-11-07. الحساب بكسور دقيقة (لا تقريب).
   حدود معتمدة: العصبات حتى أبناء الأعمام (الجهات الأربع)، جدة واحدة من كل جهة (أم الأم وأم الأب)، درجة واحدة من أولاد الابن، ولا توريث لذوي الأرحام. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.MQINH = factory() })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
/* ── كسور دقيقة ── */
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d } const k = g(n, d); return { n: n / k, d: d / k } };
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d), div = (a, b) => Q(a.n * b.d, a.d * b.n);
const cmp = (a, b) => a.n * b.d - b.n * a.d, Z = Q(0), ONE = Q(1);
const sum = arr => arr.reduce((s, x) => add(s, x), Z);
const fs = q => q.n === 0 ? '0' : q.d === 1 ? String(q.n) : q.n + '/' + q.d;
const NAMES = { '1/2': 'النصف', '1/4': 'الربع', '1/8': 'الثمن', '2/3': 'الثلثان', '1/3': 'الثلث', '1/6': 'السدس' };

const HEIRS = [
  ['husband', 'الزوج', 'm', 1], ['wife', 'الزوجة', 'f', 4], ['father', 'الأب', 'm', 1], ['mother', 'الأم', 'f', 1],
  ['grandfather', 'الجد (أبو الأب)', 'm', 1], ['gmM', 'الجدة أم الأم', 'f', 1], ['gmF', 'الجدة أم الأب', 'f', 1],
  ['son', 'الابن', 'm', 30], ['daughter', 'البنت', 'f', 30], ['sonSon', 'ابن الابن', 'm', 30], ['sonDaughter', 'بنت الابن', 'f', 30],
  ['fullBro', 'الأخ الشقيق', 'm', 30], ['fullSis', 'الأخت الشقيقة', 'f', 30], ['patBro', 'الأخ لأب', 'm', 30], ['patSis', 'الأخت لأب', 'f', 30],
  ['utBro', 'الأخ لأم', 'm', 30], ['utSis', 'الأخت لأم', 'f', 30],
  ['fullBroSon', 'ابن الأخ الشقيق', 'm', 30], ['patBroSon', 'ابن الأخ لأب', 'm', 30], ['fullUncle', 'العم الشقيق', 'm', 30], ['patUncle', 'العم لأب', 'm', 30],
  ['fullUncleSon', 'ابن العم الشقيق', 'm', 30], ['patUncleSon', 'ابن العم لأب', 'm', 30]];
const LBL = Object.fromEntries(HEIRS.map(h => [h[0], h[1]])), SEX = Object.fromEntries(HEIRS.map(h => [h[0], h[2]]));
const IMPEDIMENTS = [['killing', 'القتل'], ['religion', 'اختلاف الدين']];

function solve(input) {
  const estate = +input.estate || 0, H = input.heirs || {}, B = input.barred || {}, notes = [], warnings = [], excluded = [], barredOut = [];
  const c = {};
  for (const [k, , , max] of HEIRS) {
    const n = Math.max(0, Math.min(max, Math.floor(+H[k] || 0))), b = Math.max(0, Math.min(n, Math.floor(+((B[k] || {}).count ?? B[k]) || 0)));
    c[k] = n - b; if (b) barredOut.push({ key: k, label: LBL[k], count: b, reason: (IMPEDIMENTS.find(x => x[0] === (B[k] || {}).reason) || [, 'مانع إرث'])[1] });
  }
  if (c.husband && c.wife) return { ok: false, error: 'لا يجتمع زوج وزوجة في تركة واحدة.' };
  if (barredOut.length) notes.push('الممنوع من الإرث لمانع (القتل أو اختلاف الدين) يُعامل كأنه غير موجود: لا يرث ولا يحجب أحداً.');
  const maleDesc = c.son + c.sonSon > 0, femDesc = c.daughter + c.sonDaughter > 0, desc = maleDesc || femDesc;
  const hasF = c.father > 0, hasGF = !hasF && c.grandfather > 0, sibs = c.fullBro + c.fullSis + c.patBro + c.patSis + c.utBro + c.utSis;
  const fard = [], asabaOrder = [], ex = (key, by) => { if (c[key]) excluded.push({ key, label: LBL[key], count: c[key], by }) };
  const F = (keys, frac, basis) => fard.push({ keys, frac, basis });

  /* الزوجان */
  if (c.husband) F(['husband'], desc ? Q(1, 4) : Q(1, 2), desc ? 'الربع لوجود الفرع الوارث' : 'النصف لعدم الفرع الوارث');
  if (c.wife) F(['wife'], desc ? Q(1, 8) : Q(1, 4), (desc ? 'الثمن لوجود الفرع الوارث' : 'الربع لعدم الفرع الوارث') + (c.wife > 1 ? '، تشترك فيه الزوجات بالتساوي' : ''));
  const spouseFrac = fard.length ? fard[0].frac : Z;
  /* الأب والجد */
  if (hasF) { if (maleDesc) F(['father'], Q(1, 6), 'السدس لوجود الفرع الوارث المذكر'); else if (femDesc) { F(['father'], Q(1, 6), 'السدس فرضاً مع الفرع الوارث المؤنث'); asabaOrder.push({ keys: ['father'], basis: 'والباقي تعصيباً' }) } }
  if (c.grandfather && hasF) ex('grandfather', 'الأب');
  if (hasGF) { if (maleDesc) F(['grandfather'], Q(1, 6), 'السدس كالأب لوجود الفرع الوارث المذكر'); else if (femDesc) { F(['grandfather'], Q(1, 6), 'السدس فرضاً مع الفرع الوارث المؤنث'); asabaOrder.push({ keys: ['grandfather'], basis: 'والباقي تعصيباً' }) } }
  /* الأم: العمريتان مع الأب فقط */
  let mumRem = false;
  if (c.mother) {
    if (desc || sibs >= 2) F(['mother'], Q(1, 6), desc ? 'السدس لوجود الفرع الوارث' : 'السدس لوجود اثنين فأكثر من الإخوة والأخوات');
    else if ((c.husband || c.wife) && hasF) { mumRem = true; F(['mother'], mul(Q(1, 3), sub(ONE, spouseFrac)), 'ثلث الباقي بعد فرض الزوج أو الزوجة (العمريتان)') }
    else F(['mother'], Q(1, 3), 'الثلث لعدم الفرع الوارث وعدم الجمع من الإخوة');
  }
  /* الجدات */
  if (c.mother) { ex('gmM', 'الأم'); ex('gmF', 'الأم') }
  else { if (c.gmF && hasF) ex('gmF', 'الأب'); const gm = [c.gmM ? 'gmM' : null, c.gmF && !hasF ? 'gmF' : null].filter(Boolean); if (gm.length) F(gm, Q(1, 6), 'السدس' + (gm.length > 1 ? ' تشتركان فيه بالتساوي' : '') + ' لعدم الأم') }
  /* البنات وبنات الابن */
  if (c.daughter && !c.son) F(['daughter'], c.daughter === 1 ? Q(1, 2) : Q(2, 3), c.daughter === 1 ? 'النصف للواحدة' : 'الثلثان للاثنتين فأكثر');
  if (c.son) { ex('sonSon', 'الابن'); ex('sonDaughter', 'الابن') }
  else if (c.sonDaughter && !c.sonSon) {
    if (c.daughter === 1) F(['sonDaughter'], Q(1, 6), 'السدس تكملة للثلثين مع البنت');
    else if (c.daughter >= 2) ex('sonDaughter', 'البنتين فأكثر (لا معصِّب)');
    else F(['sonDaughter'], c.sonDaughter === 1 ? Q(1, 2) : Q(2, 3), c.sonDaughter === 1 ? 'النصف للواحدة' : 'الثلثان للاثنتين فأكثر');
  }
  /* الإخوة لأم (م180) */
  const ut = c.utBro + c.utSis;
  if (ut) { const by = femDesc || maleDesc ? 'الفرع الوارث' : hasF ? 'الأب' : hasGF ? 'الجد' : null;
    if (by) { ex('utBro', by); ex('utSis', by) } else F(['utBro', 'utSis'].filter(k => c[k]), ut === 1 ? Q(1, 6) : Q(1, 3), (ut === 1 ? 'السدس للواحد' : 'الثلث للاثنين فأكثر بالتساوي') + ' (م180)') }
  /* الإخوة الأشقاء ولأب */
  const fullBy = maleDesc ? 'الفرع الوارث المذكر' : hasF ? 'الأب' : hasGF ? 'الجد (عند أبي حنيفة)' : null;
  let fullSisMG = false, patSisMG = false;
  if (fullBy) { ex('fullBro', fullBy); ex('fullSis', fullBy) }
  else if (!c.fullBro && c.fullSis) { if (femDesc) fullSisMG = true; else F(['fullSis'], c.fullSis === 1 ? Q(1, 2) : Q(2, 3), c.fullSis === 1 ? 'النصف للواحدة' : 'الثلثان للاثنتين فأكثر') }
  const patBy = fullBy || (c.fullBro ? 'الأخ الشقيق' : fullSisMG ? 'الأخت الشقيقة (عصبة مع الغير)' : null);
  if (patBy) { ex('patBro', patBy); ex('patSis', patBy) }
  else if (!c.patBro && c.patSis) {
    if (c.fullSis >= 2) ex('patSis', 'الأختين الشقيقتين (لا معصِّب)');
    else if (c.fullSis === 1) F(['patSis'], Q(1, 6), 'السدس تكملة للثلثين مع الأخت الشقيقة');
    else if (femDesc) patSisMG = true; else F(['patSis'], c.patSis === 1 ? Q(1, 2) : Q(2, 3), c.patSis === 1 ? 'النصف للواحدة' : 'الثلثان للاثنتين فأكثر');
  }
  /* العصبات بالترتيب: بنوة، أبوة، أخوة، عمومة */
  const cand = [
    [['son', 'daughter'], c.son > 0, 'تعصيباً، للذكر مثل حظ الأنثيين'], [['sonSon', 'sonDaughter'], c.sonSon > 0, 'تعصيباً، للذكر مثل حظ الأنثيين'],
    [['father'], hasF && !desc, 'تعصيباً لعدم الفرع الوارث'], [['grandfather'], hasGF && !desc, 'تعصيباً لعدم الفرع الوارث'],
    [['fullBro', 'fullSis'], !fullBy && c.fullBro > 0, 'تعصيباً، للذكر مثل حظ الأنثيين'], [['fullSis'], fullSisMG, 'عصبة مع الغير (مع البنت أو بنت الابن)'],
    [['patBro', 'patSis'], !patBy && c.patBro > 0, 'تعصيباً، للذكر مثل حظ الأنثيين'], [['patSis'], patSisMG, 'عصبة مع الغير (مع البنت أو بنت الابن)'],
    [['fullBroSon'], c.fullBroSon > 0, 'تعصيباً'], [['patBroSon'], c.patBroSon > 0, 'تعصيباً'], [['fullUncle'], c.fullUncle > 0, 'تعصيباً'], [['patUncle'], c.patUncle > 0, 'تعصيباً'],
    [['fullUncleSon'], c.fullUncleSon > 0, 'تعصيباً'], [['patUncleSon'], c.patUncleSon > 0, 'تعصيباً']];
  let asaba = asabaOrder[0] || null;
  for (const [keys, on, basis] of cand) {
    if (!on) continue;
    if (!asaba) { asaba = { keys: keys.filter(k => c[k]), basis }; continue }
    for (const k of keys) if (c[k] && !excluded.some(e => e.key === k) && !fard.some(f => f.keys.includes(k)) && !asaba.keys.includes(k)) ex(k, LBL[asaba.keys[0]] + ' (عاصب أقرب)');
  }
  /* عصبات بعيدة محجوبة بالفرع المذكر أو الأب أو الجد حين لا تُذكر في القائمة أعلاه */
  for (const k of ['fullBroSon', 'patBroSon', 'fullUncle', 'patUncle', 'fullUncleSon', 'patUncleSon']) if (c[k] && !excluded.some(e => e.key === k) && !(asaba && asaba.keys.includes(k))) ex(k, asaba ? LBL[asaba.keys[0]] : 'عاصب أقرب');

  /* الحساب */
  let S = sum(fard.map(f => f.frac)), mode = 'normal';
  const utIdx = fard.findIndex(f => f.keys.some(k => k === 'utBro' || k === 'utSis'));
  /* المشتركة (م180): استغرقت الفروض التركة، والإخوة لأم اثنان فأكثر، والعاصب هو الإخوة الأشقاء */
  if (cmp(S, ONE) >= 0 && utIdx >= 0 && ut >= 2 && asaba && asaba.keys.includes('fullBro')) {
    const f = fard[utIdx]; f.keys = [...f.keys, ...asaba.keys]; f.basis = 'الثلث يشترك فيه الإخوة لأم والأشقاء بالتساوي ذكوراً وإناثاً (المشتركة — م180)'; asaba = null; mode = 'mushtaraka';
    notes.push('المسألة المشتركة: طُبّق نص المادة 180 (يشارك الأشقاء الإخوة لأم في الثلث إذا استغرقت الفروض التركة).');
  }
  let rows = fard.map(f => ({ ...f, total: f.frac }));
  if (cmp(S, ONE) > 0) { mode = mode === 'mushtaraka' ? mode : 'awl'; rows = rows.map(r => ({ ...r, total: div(r.frac, S), basis: r.basis + ' — بعد العول' })); notes.push(`عالت المسألة: مجموع الفروض ${fs(S)}، فنقصت الأنصبة بنسبتها (العول).`);
    if (asaba) for (const k of asaba.keys) if (!fard.some(f => f.keys.includes(k))) ex(k, 'استغراق الفروض للتركة (لم يبقَ للعصبة شيء)'); }
  else if (cmp(S, ONE) === 0 && asaba) { for (const k of asaba.keys) if (!fard.some(f => f.keys.includes(k))) ex(k, 'استغراق الفروض للتركة (لم يبقَ للعصبة شيء)'); notes.push('استغرقت الفروض التركة فلم يبقَ للعصبة شيء.'); }
  else if (asaba) {
    const R = sub(ONE, S); const prev = rows.find(r => r.keys.length === 1 && asaba.keys.length === 1 && r.keys[0] === asaba.keys[0]);
    if (prev) { prev.total = add(prev.total, R); prev.basis += '، ' + asaba.basis }
    else rows.push({ keys: asaba.keys, frac: R, total: R, basis: asaba.basis, asaba: true });
    if (R.n === 0) notes.push('استغرقت الفروض التركة فلم يبقَ للعصبة شيء.');
  } else if (cmp(S, ONE) < 0) {
    const R = sub(ONE, S), nasab = rows.filter(r => !r.keys.includes('husband') && !r.keys.includes('wife')), Sn = sum(nasab.map(r => r.frac));
    if (Sn.n > 0) { for (const r of nasab) { r.total = add(r.frac, mul(R, div(r.frac, Sn))); r.basis += ' — مع الرد' } mode = 'radd'; notes.push('لا عاصب ولم تستغرق الفروض التركة: رُدّ الباقي على أصحاب الفروض النسبية بنسبة فروضهم، دون أحد الزوجين (م181/أ).'); }
    else if (rows.length) { const sp = rows[0]; sp.total = ONE; sp.basis += ' — والباقي رداً (م181/ب)'; mode = 'radd'; warnings.push('رُدّ الباقي على أحد الزوجين لعدم أصحاب الفروض النسبية، بافتراض عدم وجود ذوي أرحام (م181/ب): تحقق من ذلك.'); }
    else { mode = 'none'; warnings.push('لا وارث ممن ذُكر: تُرد التركة إلى وزارة الأوقاف العامة (م181/ج)، ما لم يوجد ذوو أرحام (غير محسوبين هنا).'); }
  }
  /* توزيع كل سهم على أفراده */
  const out = [];
  for (const r of rows) {
    const keys = r.keys.filter(k => c[k]); const males = keys.filter(k => SEX[k] === 'm').reduce((s, k) => s + c[k], 0), females = keys.filter(k => SEX[k] === 'f').reduce((s, k) => s + c[k], 0);
    const equal = mode === 'mushtaraka' && keys.some(k => k === 'utBro' || k === 'utSis') || keys.every(k => ['wife', 'gmM', 'gmF', 'utBro', 'utSis'].includes(k)) || males === 0 || females === 0;
    const units = equal ? males + females : males * 2 + females;
    for (const k of keys) { const w = equal ? 1 : SEX[k] === 'm' ? 2 : 1, per = mul(r.total, Q(w, units)), tot = mul(per, Q(c[k]));
      out.push({ key: k, label: LBL[k], count: c[k], share: tot, each: per, shareStr: fs(tot), eachStr: fs(per), name: NAMES[fs(r.frac)] || '', amount: estate * tot.n / tot.d, eachAmount: estate * per.n / per.d, basis: r.basis }) }
  }
  const check = sum(out.map(o => o.share));
  return { ok: true, estate, heirs: out, excluded, barred: barredOut, mode, fardSum: fs(S), notes, warnings, total: fs(check), complete: check.n === check.d || mode === 'none' };
}
return { solve, HEIRS, IMPEDIMENTS, LBL, Q, fs };
});
