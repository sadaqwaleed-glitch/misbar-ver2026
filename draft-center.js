/* ── مركز الصياغة: بطاقات النماذج في مكان واحد ──
   • عقود بعقل المسبار (إيجار • بيع • صلح • شراكة): تعبئة يدوية أو «المسار السريع» (استخراج الحقول من نص عقد قديم).
   • نماذج المكتب (A01 محلي بلا إنترنت، وبقية الحزمة بميثاق): الشاشة القديمة «صياغة العقود» تُفتح من هنا.
   المحرك نفسه في makanz.js (window.MK_ct)، والعقد الناتج يُعرض ويُحفظ في ملف القضية من هذه الصفحة. */
(function () {
'use strict';
if (typeof V === 'undefined' || typeof A === 'undefined' || typeof NAV === 'undefined') return;
const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ICO = { contract_lease: '🏠', contract_sale: '🤝', contract_settle: '🕊', contract_partner: '👥', contract_poa: '✍', contract_fee: '💼', contract_company: '🏢', contract_gpoa: '📜', contract_rescind: '↩', contract_debt: '🧾', contract_final: '✅', contract_tribal: '🌿', contract_assoc: '🏛', contract_employment: '👷', contract_works: '🏗', contract_marriage: '💍', contract_will: '📜', contract_poa_money: '💰', contract_poa_litig: '⚖', contract_appeal: '📤', contract_exec_renew: '🔁', contract_exec_defer: '⏳' };
const LOCAL = [['A01N', 'عقد إيجار بيت سكني — الصيغة المعتمدة', 'محلي — بلا إنترنت'], ['A01', 'عقد إيجار شقة سكنية', 'محلي — بلا إنترنت'], ['A01D', 'عقد إيجار شقة سكنية — الصيغة المفصلة', 'محلي — بلا إنترنت']];
const PACK = [['A02', 'عقد إيجار محل تجاري'], ['A03', 'اتفاقية أتعاب محاماة'], ['A04', 'وكالة خاصة'], ['A05', 'اتفاقية صلح وتسوية'], ['A06', 'إقرار دين وجدولة سداد'], ['A07', 'مخالصة مالية'], ['A08', 'عقد بيع منقول'], ['A09', 'عقد توريد'], ['A10', 'عقد عمل فردي'],
  ['B11', 'إنذار عدلي'], ['B12', 'لائحة دعوى مطالبة مالية'], ['B13', 'لائحة دعوى إخلاء مأجور'], ['B14', 'لائحة جوابية'], ['B15', 'طلب حجز تحفظي'], ['B16', 'طلب مستعجل لإثبات حالة'], ['B17', 'لائحة استئناف'], ['B18', 'طلب فتح ملف تنفيذ'], ['B19', 'قائمة بينات'], ['C20', 'محضر تسليم مستندات']];
const can = () => !(window.MQ && MQ.user && (MQ.readOnly || !['admin', 'lawyer'].includes(MQ.user.role)));

/* ── حاسبة أتعاب المحاماة: حساب فوري داخل المتصفح، لا يُرسل شيء إلى أي جهة.
   النسب والمبالغ يدخلها المحامي؛ لا تعرفة رسمية مفترضة. السند القانوني (المادتان 22 و23) يُجلب نصاً من القاعدة. ── */
const FC = { amount: '', pct: '', minFee: '', maxFee: '', first: '', appeal: '', cass: '', exec: '', sessions: '', perSession: '', expenses: '', discount: '', vat: '', n: '3', down: '', cur: '₪' };
let FCLAW = null;
const FC_LAW_HINT = '[يحتاج تحقق من السند — راجع قانون تنظيم مهنة المحاماة رقم (3) لسنة 1999 وتعليمات نقابة المحامين بشأن الأتعاب]';
const fcNum = v => { const s = String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,\s]/g, '').replace(/٫/g, '.'); const x = parseFloat(s); return isFinite(x) ? x : 0 };
const fcFmt = x => (Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function fcCalc() {
  const v = k => fcNum(FC[k]), cur = FC.cur || '₪', audit = [], rows = [];
  const amount = v('amount'), pct = v('pct'), minF = v('minFee'), maxF = v('maxFee');
  let pctFee = amount > 0 && pct > 0 ? amount * pct / 100 : 0;
  if (pctFee && minF > 0 && pctFee < minF) { pctFee = minF; audit.push(['i', 'طُبّق الحد الأدنى للنسبة']) }
  if (pctFee && maxF > 0 && pctFee > maxF) { pctFee = maxF; audit.push(['i', 'طُبّق الحد الأعلى للنسبة']) }
  const stages = [['first', 'أول درجة'], ['appeal', 'الاستئناف'], ['cass', 'النقض / العليا'], ['exec', 'التنفيذ']].filter(([k]) => v(k) > 0);
  const stFee = stages.reduce((s, [k]) => s + v(k), 0), sesFee = v('sessions') > 0 && v('perSession') > 0 ? v('sessions') * v('perSession') : 0;
  const fee = pctFee + stFee + sesFee, disc = fee * Math.min(Math.max(v('discount'), 0), 100) / 100, net = fee - disc, vat = net * Math.max(v('vat'), 0) / 100, total = net + vat, exp = Math.max(v('expenses'), 0), grand = total + exp;
  if (pctFee) rows.push(['نسبة ' + fcFmt(pct) + '% من ' + fcFmt(amount), pctFee]);
  stages.forEach(([k, l]) => rows.push(['مقطوعة — ' + l, v(k)]));
  if (sesFee) rows.push([fcFmt(v('sessions')) + ' جلسة × ' + fcFmt(v('perSession')), sesFee]);
  /* التدقيق: مدخلات غير منطقية وفحص حسابي مستقل */
  const neg = ['amount', 'pct', 'first', 'appeal', 'cass', 'exec', 'sessions', 'perSession', 'expenses', 'vat', 'discount'].filter(k => v(k) < 0);
  if (neg.length) audit.push(['w', 'توجد قيم سالبة في الحقول؛ تُهمل في الحساب أو تعطي نتيجة غير صحيحة'])
  if (pct > 100) audit.push(['w', 'النسبة تتجاوز 100%']); else if (pct > 25) audit.push(['w', 'النسبة مرتفعة (' + fcFmt(pct) + '%)؛ راجع تعليمات نقابة المحامين بشأن الأتعاب']);
  if (pct > 0 && !(amount > 0)) audit.push(['w', 'أدخل قيمة الدعوى لاحتساب النسبة']);
  if (minF > 0 && maxF > 0 && minF > maxF) audit.push(['w', 'الحد الأدنى للنسبة أكبر من الحد الأعلى']);
  if (amount > 0 && fee > amount) audit.push(['w', 'مجموع الأتعاب يتجاوز قيمة الدعوى']);
  if (v('discount') > 100) audit.push(['w', 'نسبة الخصم تتجاوز 100%']);
  if (v('sessions') > 0 && !(v('perSession') > 0)) audit.push(['w', 'حدّد أتعاب الجلسة الواحدة']);
  if (!fee) audit.push(['w', 'لا توجد عناصر أتعاب بعد']);
  const recomputed = rows.reduce((s, r) => s + r[1], 0);
  if (fee && Math.abs(recomputed - fee) > 0.005) audit.push(['w', 'فرق حسابي بين مجموع العناصر والإجمالي؛ راجع المدخلات']); else if (fee) audit.push(['ok', 'تدقيق حسابي: مجموع العناصر يطابق الإجمالي']);
  /* الدفعات */
  const n = Math.min(Math.max(Math.round(v('n')) || 1, 1), 36), down = Math.min(Math.max(v('down'), 0), 100), cents = Math.round(total * 100), inst = [];
  if (total > 0) {
    let first = n === 1 ? cents : down > 0 ? Math.round(cents * down / 100) : Math.floor(cents / n), rest = n > 1 ? Math.floor((cents - first) / (n - 1)) : 0;
    for (let i = 0; i < n; i++) inst.push(i === 0 ? first : i === n - 1 ? cents - first - rest * (n - 2) : rest);
    if (inst.reduce((s, x) => s + x, 0) !== cents) audit.push(['w', 'مجموع الدفعات لا يطابق إجمالي الأتعاب']); else audit.push(['ok', 'تدقيق الدفعات: المجموع يطابق إجمالي الأتعاب']);
  }
  return { cur, rows, fee, disc, net, vat, total, exp, grand, inst: inst.map(x => x / 100), audit, stages: stages.map(s => s[1]), pctFee, stFee, sesFee, pct, amount };
}
function fcText(r) {
  if (!r.total) return '';
  const sched = r.inst.length > 1 ? 'تُسدَّد على ' + r.inst.length + ' دفعات: ' + r.inst.map((x, i) => (i ? 'ثم ' : 'الأولى عند التوقيع ') + fcFmt(x) + ' ' + r.cur).join('، ') + '.' : 'تُسدَّد دفعة واحدة عند التوقيع.';
  return 'اتفق الطرفان على أتعاب إجمالية قدرها ' + fcFmt(r.total) + ' ' + r.cur + (r.vat ? ' (شاملة ضريبة ' + fcFmt(r.vat) + ' ' + r.cur + ')' : '') + ' عن ' + (r.stages.length ? r.stages.join('، ') : 'الأعمال المتفق عليها') + '، ' + sched + (r.exp ? ' والمصروفات القضائية (تقدَّر بـ ' + fcFmt(r.exp) + ' ' + r.cur + ') خارج الأتعاب وتقع على الموكل.' : ' والمصروفات القضائية خارج الأتعاب وتقع على الموكل.');
}
function fcOut() {
  const r = fcCalc(), c = r.cur, ic = { ok: '✓', w: '⚠', i: 'ℹ' };
  const tr = (l, x, b) => `<tr${b ? ' class="fc-b"' : ''}><td>${h(l)}</td><td>${fcFmt(x)} ${h(c)}</td></tr>`;
  return `<div class="fc-res"><table class="fc-t">${r.rows.map(x => tr(x[0], x[1])).join('')}${r.rows.length ? tr('مجموع الأتعاب', r.fee, 1) : ''}${r.disc ? tr('الخصم', -r.disc) : ''}${r.vat ? tr('الضريبة', r.vat) : ''}${r.total ? tr('إجمالي الأتعاب', r.total, 1) : ''}${r.exp ? tr('المصروفات القضائية (خارج الأتعاب)', r.exp) : ''}${r.total && r.exp ? tr('المجموع الكلي على الموكل', r.grand, 1) : ''}</table>
   ${r.inst.length > 1 ? `<p class="m"><b>الدفعات:</b> ${r.inst.map((x, i) => (i + 1) + ') ' + fcFmt(x) + ' ' + h(c)).join(' · ')}</p>` : ''}
   <ul class="fc-aud">${r.audit.map(a => `<li class="${a[0]}">${ic[a[0]]} ${h(a[1])}</li>`).join('')}</ul>
   <div class="dc-acts"><button type="button" class="btn sm" data-act="dcFeeCopy" ${r.total ? '' : 'disabled'}>📋 نسخ فقرة الأتعاب</button><button type="button" class="btn pri sm" data-act="dcFeeDraft" ${r.total ? '' : 'disabled'}>💼 صياغة اتفاقية أتعاب بهذه القيم</button></div></div>`;
}
function fcLawHtml() {
  if (!FCLAW) return '<p class="m">جارٍ جلب نص المادتين من القاعدة…</p>';
  if (FCLAW.err) return `<p class="m">${h(FC_LAW_HINT)}</p>`;
  const arts = (FCLAW.arts || []).filter(a => !a.missing);
  if (!arts.length) return `<p class="m">${h(FC_LAW_HINT)}</p>`;
  return `<p class="m"><b>${h(FCLAW.title)}</b>${FCLAW.status ? ' — ' + h(FCLAW.status) : ''}</p>${arts.map(a => `<blockquote class="fc-q"><b>المادة (${h(a.n)}):</b> ${h(String(a.text || '').replace(/^(?:حكم قضائي واحد|حكمان قضائيان)\s*/, ''))}</blockquote>`).join('')}`;
}
function fcLoadLaw() {
  if (FCLAW) return;
  fetch('/api/admin/misbar/articles?law=' + encodeURIComponent('تنظيم مهنة المحاماة') + '&n=22,23', { credentials: 'same-origin' }).then(async r => { const j = await r.json().catch(() => ({})); FCLAW = r.ok ? j : { err: 1 } }).catch(() => { FCLAW = { err: 1 } }).then(() => { const el = document.getElementById('dcFeeLaw'); if (el) el.innerHTML = fcLawHtml() });
}
const fcF = (k, label, ph, wide) => `<label class="fc-f${wide ? ' w' : ''}"><span>${h(label)}</span><input type="text" inputmode="decimal" data-fc="${k}" value="${h(FC[k])}" placeholder="${h(ph || '')}" autocomplete="off"></label>`;
function feePanel() {
  return `<section class="panel" id="dcFee"><header><h2>حاسبة أتعاب المحاماة</h2><span class="m">حساب فوري على جهازك — النسب والمبالغ من إدخالك</span></header><div class="bd">
   <div class="fc-grid">${fcF('amount', 'قيمة الدعوى أو النزاع', 'مثال: 50000')}${fcF('pct', 'نسبة الأتعاب %', 'مثال: 10')}${fcF('minFee', 'حد أدنى للنسبة', '')}${fcF('maxFee', 'حد أعلى للنسبة', '')}
   ${fcF('first', 'مقطوعة: أول درجة', '')}${fcF('appeal', 'مقطوعة: الاستئناف', '')}${fcF('cass', 'مقطوعة: النقض / العليا', '')}${fcF('exec', 'مقطوعة: التنفيذ', '')}
   ${fcF('sessions', 'عدد الجلسات (بالجلسة)', '')}${fcF('perSession', 'أتعاب الجلسة الواحدة', '')}${fcF('expenses', 'مصروفات قضائية تقديرية', '')}${fcF('discount', 'خصم %', '')}
   ${fcF('vat', 'ضريبة % (إن وُجدت)', '')}${fcF('n', 'عدد الدفعات', '3')}${fcF('down', 'الدفعة الأولى % من الإجمالي', 'اتركه فارغاً للتقسيم المتساوي')}${fcF('cur', 'العملة', '₪')}</div>
   <div id="dcFeeOut">${fcOut()}</div>
   <h4 class="fc-lh">السند القانوني</h4><div id="dcFeeLaw">${fcLawHtml()}</div>
   <p class="m">النسب والمبالغ تقديرية من إدخالك وليست تعرفة رسمية؛ يراجع المحامي تعليمات نقابة المحامين بشأن الأتعاب قبل الاعتماد.</p></div></section>`;
}
document.addEventListener('input', e => { const t = e.target; if (!t || !t.getAttribute) return; const k = t.getAttribute('data-fc'); if (!k || !(k in FC)) return; FC[k] = t.value; const o = document.getElementById('dcFeeOut'); if (o) o.innerHTML = fcOut() });
A.dcFeeCopy = () => { const t = fcText(fcCalc()); if (!t) return toast('أدخل عناصر الأتعاب أولاً'); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('نُسخت فقرة الأتعاب'), () => toast('تعذّر النسخ؛ انسخ يدوياً: ' + t.slice(0, 80))) };
A.dcFeeDraft = () => {
  if (!window.MK_ct || !MK_ct.prefill) return toast('محرك العقود غير محمّل'); if (!can()) return toast('الصياغة متاحة للمحامين ومدير المكتب');
  const r = fcCalc(); if (!r.total) return toast('أدخل عناصر الأتعاب أولاً');
  const kind = [r.pctFee ? 'نسبة ' + fcFmt(r.pct) + '% من القيمة' : '', r.stFee ? 'مقطوعة بحسب المراحل' : '', r.sesFee ? 'بالجلسة' : ''].filter(Boolean).join(' + ');
  MK_ct.prefill('contract_fee', { fee: fcFmt(r.total) + ' ' + r.cur, fee_type: kind, scope: r.stages.join('، '), payment: r.inst.length > 1 ? r.inst.map((x, i) => (i ? 'دفعة ' + (i + 1) : 'عند التوقيع') + ': ' + fcFmt(x) + ' ' + r.cur).join('، ') : 'دفعة واحدة عند التوقيع', expenses: r.exp ? 'تقع على الموكل وتقدَّر بـ ' + fcFmt(r.exp) + ' ' + r.cur : 'تقع على الموكل' });
};
const feeInit = () => { setTimeout(() => { fcLoadLaw(); const o = document.getElementById('dcFeeOut'); if (o) o.innerHTML = fcOut() }, 0) };

V.dcenter = () => {
  feeInit();
  const ct = window.MK_ct, types = ct ? ct.types() : [], busy = ct && ct.busy(), out = ct ? ct.html() : '';
  const card = t => `<article class="dc-card"><div class="dc-ico">${ICO[t.key] || '📑'}</div><h3>${h(t.label)}</h3><p class="m">${h(t.roles[0])} ↔ ${h(t.roles[1])} · ${t.fields.length} حقول · ${h(t.note || 'تمهيد وبنود وفسخ واختصاص وتوقيعات')} · مع السند القانوني</p>
   <div class="dc-acts"><button type="button" class="btn pri sm" data-act="dcOpen" data-v="${t.key}|manual" ${busy ? 'disabled' : ''}>✍ تعبئة يدوية</button><button type="button" class="btn sm" data-act="dcOpen" data-v="${t.key}|extract" ${busy ? 'disabled' : ''} title="ألصق مسودة قديمة فيُستخرج منها ما يملأ الحقول">⚡ استخراج من نص</button></div></article>`;
  const tpl = ([id, name, tag]) => `<button type="button" class="dc-tpl" data-act="dcTpl" data-v="${id}"><b>${h(name)}</b><small>${id} · ${h(tag || 'يُصاغ بميثاق بعد حجب الأسماء')}</small></button>`;
  return `<div class="dc-wrap"><div class="head"><div><h1>مركز الصياغة</h1><p class="sub">اختر نموذجاً، ثم إما تملأ الحقول يدوياً أو تلصق مسودة قديمة فيستخرج النظام بياناتها. العقد الناتج مسودة تُراجع ثم تُحفظ في ملف القضية.</p></div></div>
  ${can() ? '' : '<p class="m">الصياغة والحفظ متاحان للمحامين ومدير المكتب؛ يمكنك الاطلاع فقط.</p>'}
  <section class="panel"><header><h2>عقود ولوائح وطلبات كاملة بعقل المسبار</h2><span class="m">${types.length ? 'أداة مستقلة لا تحتاج تحليل قضية' : 'المحرك غير محمّل'}</span></header><div class="bd dc-grid">${types.map(card).join('') || '<p class="m">لم يُحمَّل محرك العقود (makanz.js).</p>'}</div></section>
  ${out ? `<section class="dc-out">${out}</section>` : ''}
  ${feePanel()}
  <section class="panel"><header><h2>نماذج المكتب</h2><span class="m">صيغ المكتب الحرفية: الأولان على الجهاز بلا إنترنت، والبقية بميثاق</span></header><div class="bd"><div class="dc-tpls">${LOCAL.map(tpl).join('')}${PACK.map(tpl).join('')}</div></div></section></div>`;
};
{ const d1 = V.dcenter; V.dcenter = function () { const r = d1.apply(this, arguments); return ((window.DOCREG && DOCREG.regroupDC) ? DOCREG.regroupDC(r) : r) } }
A.dcOpen = v => { const [t, mode] = String(v).split('|'); if (!window.MK_ct) return toast('محرك العقود غير محمّل'); if (!can()) return toast('الصياغة متاحة للمحامين ومدير المكتب'); MK_ct.open(t, mode) };
A.dcTpl = id => { if (typeof A.drPick === 'function') A.drPick(id); S.view = 'draft'; window.scrollTo(0, 0); render() };

/* القائمة الجانبية: «مركز الصياغة» بعد «مختبر الحُجّة»، وشاشة النماذج القديمة تُفتح من المركز لا من القائمة */
{ const d = NAV.findIndex(n => n[0] === 'draft'); if (d >= 0) NAV.splice(d, 1);
  const i = NAV.findIndex(n => n[0] === 'makanz'); if (!NAV.some(n => n[0] === 'dcenter')) NAV.splice((i >= 0 ? i : NAV.findIndex(n => n[0] === 'dash')) + 1, 0, ['dcenter', 'مركز الصياغة']) }
/* زر رجوع في شاشة النماذج القديمة */
if (typeof V.draft === 'function') { const d0 = V.draft; V.draft = function () { return '<p class="dc-back"><button type="button" class="btn sm" data-act="nav" data-v="dcenter">← مركز الصياغة</button></p>' + d0.apply(this, arguments) } }

const css = document.createElement('style'); css.textContent = `.dc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.dc-card{border:1px solid var(--line,#e3dccb);border-radius:14px;padding:14px 16px;background:linear-gradient(165deg,#fffdf6,#fbf5e4);display:flex;flex-direction:column;gap:6px}.dc-card h3{margin:0;font-size:18px}.dc-card p{margin:0;font-size:13px;line-height:1.6}.dc-ico{font-size:30px}.dc-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:8px}
.dc-tpls{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}.dc-tpl{text-align:right;border:1px solid var(--line,#ddd);border-radius:10px;padding:8px 10px;background:transparent;cursor:pointer;font:inherit}.dc-tpl b{display:block}.dc-tpl small{opacity:.7}.dc-tpl:hover{border-color:var(--gold,#C9A24A);background:rgba(201,162,74,.1)}
.dc-out{margin:0 0 16px}.dc-back{margin:0 0 8px}
.fc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-bottom:12px}.fc-f{display:flex;flex-direction:column;gap:3px;font-size:13px}.fc-f input{padding:7px 9px;border:1px solid var(--line,#ddd);border-radius:8px;font:inherit;background:#fff}.fc-t{width:100%;border-collapse:collapse;margin:6px 0}.fc-t td{padding:6px 8px;border-bottom:1px solid var(--line,#e6e0d0)}.fc-t td:last-child{text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums}.fc-t .fc-b td{font-weight:700;background:rgba(201,162,74,.12)}.fc-aud{list-style:none;margin:6px 0;padding:0;font-size:13px}.fc-aud li.ok{color:#1d6b3b}.fc-aud li.w{color:#9a5b00}.fc-aud li.i{opacity:.75}.fc-q{margin:6px 0;padding:8px 12px;border-right:3px solid var(--gold,#C9A24A);background:rgba(201,162,74,.08);font-size:13.5px;line-height:1.8}.fc-lh{margin:14px 0 4px}`; document.head.appendChild(css);
})();
