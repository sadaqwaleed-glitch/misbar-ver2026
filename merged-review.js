/* مراجعة المطابقة مع المرجع الإلكتروني للجريدة الرسمية (المدير فقط) — مصدر التحقق الدائم إلى أن يعود المقتفي.
   يلصق المستشار نص صفحة القانون المنسوخ من المتصفح ← تقرير مادةً مادة ← اعتماد مواد بعينها باسمه.
   لا اتصال من التطبيق بالموقع. الخادم: /api/admin/misbar/merged/* (صلاحية manage). */
(function (root) {
  'use strict';
  const doc = root.document; if (!doc) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = m => { try { typeof toast === 'function' ? toast(m) : alert(m) } catch (_) { } };
  const APPROVABLE = ['tagged_no_text', 'tag_only_in_merged', 'unflagged_difference', 'differs', 'near', 'extra_in_merged'];
  const HELP = { tagged_no_text: 'القاعدة تقول إنها معدّلة ولا نص معتمداً لها: نص المرجع هو النص النافذ المقترح.', tag_only_in_merged: 'المرجع يقول «عُدّلت» والقاعدة بلا وسم: تعديل فاتنا على الأرجح.', unflagged_difference: 'المرجع يخالف القاعدة بلا وسم تعديل: تعديل فاتنا على الأرجح.', differs: 'النص المعتمد عندنا يخالف المرجع: راجع الكلمات.', partial_review: 'تعديل جزئي معتمد بصيغة تعليمات: لا يُتحقق منه آلياً. الكلمات أدناه فرق المرجع عن القاعدة، فتأكد أن أثر التعديل ظاهر في المرجع.', near: 'تطابق شبه تام: غالباً فرق شكلي، راجع الكلمات.', repealed_but_shown: 'ملغاة عندنا والمرجع يعرضها: قرار قانوني للمستشار، ولا تُعتمد من هنا.', absent_in_merged: 'في القاعدة وغائبة عن المرجع.', extra_in_merged: 'في المرجع فقط (مادة مضافة؟).' };
  const ST = { id: 0, title: '', url: '', murl: '', src: 'mjr', text: '', res: null, busy: false, err: '', inForce: '', ov: [], done: null };
  if (!doc.getElementById('mrCss')) { const s = doc.createElement('style'); s.id = 'mrCss'; s.textContent = `
.mr-chip{font-size:12px;padding:4px 8px;border-radius:6px;display:inline-block}.mr-chip.ok{background:#e8f3ea;color:#1d5a2f}.mr-chip.stale{background:#fff3df;color:#8a5a00}
#mrRoot{position:fixed;inset:0;background:rgba(15,42,68,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}
#mrRoot .mr-p{background:#fff;color:#1b2430;border-radius:12px;max-width:920px;width:100%;padding:18px 20px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
#mrRoot h3{margin:0 0 6px;color:#0F2A44}#mrRoot .mr-n{font-size:13px;color:#4a5a6a;margin:4px 0 10px;line-height:1.7}
#mrRoot textarea{width:100%;min-height:150px;font:13px/1.6 inherit;border:1px solid #b8c4d0;border-radius:8px;padding:8px;box-sizing:border-box}
#mrRoot .mr-t{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}#mrRoot .mr-t td,#mrRoot .mr-t th{border:1px solid #d5dde6;padding:5px 8px;text-align:right}
#mrRoot .mr-it{border:1px solid #d5dde6;border-radius:8px;padding:8px 10px;margin:8px 0}#mrRoot .mr-it b{color:#0F2A44}
#mrRoot .mr-w{font-size:12.5px;line-height:1.8}#mrRoot .mr-w i{font-style:normal;background:#fdeaea;border-radius:4px;padding:0 4px;margin:0 2px}#mrRoot .mr-w u{text-decoration:none;background:#e6f3e8;border-radius:4px;padding:0 4px;margin:0 2px}
#mrRoot .mr-tx{font-size:12.5px;color:#34424f;background:#f6f8fa;border-radius:6px;padding:6px 8px;margin-top:6px;white-space:pre-wrap}
#mrRoot .mr-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}#mrRoot .mr-err{color:#a11;font-size:13px}#mrRoot .mr-ok{color:#1d5a2f;font-size:13px}`; doc.head.appendChild(s) }
  const api = async (path, body) => { const r = await fetch('/api/admin/misbar/merged/' + path, body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذّر تنفيذ الطلب'); return j };
  const words = (ws, cls) => (ws || []).length ? (ws.map(w => `<${cls}>${E(w)}</${cls}>`).join('')) : '';
  function item(a) {
    const can = APPROVABLE.includes(a.status) && !a.blocked_muqtafi, lab = (ST.res.labels || {})[a.status] || a.status;
    return `<div class="mr-it"><div>${can ? `<label><input type="checkbox" data-mr="pick" value="${E(a.n)}"> ` : ''}<b>المادة (${E(a.n)})</b> — ${E(lab)}${a.implicit ? ' (إلغاء ضمني اجتهادي)' : ''}${can ? '</label>' : ''}</div>
    <div class="mr-n">${E(HELP[a.status] || '')}</div>${a.blocked_muqtafi ? '<div class="mr-err">⛔ معدّلة في 2024 فما بعد: لا تُعتمد من المقتفي، اعتمدها من المرجع الإلكتروني.</div>' : ''}
    ${a.only_store && a.only_store.length ? `<div class="mr-w">كلمات عندنا فقط: ${words(a.only_store, 'i')}</div>` : ''}${a.only_base && a.only_base.length ? `<div class="mr-w">كلمات في القاعدة فقط: ${words(a.only_base, 'i')}</div>` : ''}${a.only_merged && a.only_merged.length ? `<div class="mr-w">كلمات في المرجع فقط: ${words(a.only_merged, 'u')}</div>` : ''}
    ${a.tag ? `<div class="mr-n">وسم المرجع: ${E(a.tag)}</div>` : ''}${a.merged_text ? `<div class="mr-tx">${E(a.merged_text)}</div>` : ''}</div>`;
  }
  function ovHtml() {
    if (!ST.ov.length) return '';
    return `<table class="mr-t"><tr><th>القانون</th><th>آخر مطابقة</th><th>الحالة</th></tr>${ST.ov.map(l => `<tr><td><a href="${E(l.url)}" target="_blank" rel="noopener noreferrer">${E(l.name)}</a></td><td>${l.checked ? E(String(l.date).slice(0, 10)) + ' (قبل ' + l.days + ' يوماً)' : 'لم تُطابَق بعد'}</td><td>${l.stale ? '⏰ حان الموعد' : '✓ حديثة'}</td></tr>`).join('')}</table>`;
  }
  const KIND = { added: 'مضافة', amended: 'معدّلة', repealed: 'ملغاة' };
  function changesHtml(c) {
    if (!c) return '';
    const n = c.counts || {}, rows = (c.items || []).map(it => `<div class="mr-it"><div><b>المادة (${E(it.n)})</b> — ${E(KIND[it.kind] || it.kind)} <span class="mr-n">${E(it.reason || '')}${it.state && it.state !== 'pending' ? ' · ' + E(it.state === 'dismissed' ? 'سبق تجاهلها' : it.state === 'approved' ? 'سبق اعتمادها' : it.state) : ''}</span></div>
      ${it.diff && it.diff.removed && it.diff.removed.length ? `<div class="mr-w">كلمات ذهبت: ${words(it.diff.removed, 'i')}</div>` : ''}${it.diff && it.diff.added && it.diff.added.length ? `<div class="mr-w">كلمات أُضيفت: ${words(it.diff.added, 'u')}${it.diff.truncated ? ' …' : ''}</div>` : ''}
      ${it.state === 'pending' ? `<div class="mr-bar"><button class="btn sm" data-mr="dismiss" data-id="${E(it.id)}">لا تغيير فعلي، تجاهل</button></div>` : ''}</div>`).join('');
    const part = c.partial ? `<div class="mr-n" style="color:#b45309">⚠ النص الملصوق ناقص: ${c.got || 0} مادة من نحو ${c.expected || 0}. لم تُصنَّف المواد الغائبة «ملغاة» ولم تُحفظ لقطة جديدة؛ الصق صفحة القانون كاملة للرصد الدقيق.</div>` : '';
    return `<h3>رصد التغييرات ${c.first_run ? '(أول لصق: قورن بالنصوص المعتمدة والقاعدة)' : '(منذ آخر لصق من هذا المصدر)'}</h3>
      <div class="mr-n">مضافة <b>${n.added || 0}</b> · معدّلة <b>${n.amended || 0}</b> · ملغاة <b>${n.repealed || 0}</b> · بلا تغيير <b>${n.unchanged || 0}</b> — بانتظار المراجعة في السجل: <b>${c.pending_total || 0}</b>. لا يُعدَّل المخزن المعتمد إلا باعتمادك.</div>${part}${rows}`;
  }
  async function dismiss(id) {
    try { await api('dismiss', { ids: [id] }); const c = ST.res && ST.res.changes; if (c) { const it = c.items.find(x => x.id === id); if (it) it.state = 'dismissed'; c.pending_total = Math.max(0, (c.pending_total || 1) - 1) } } catch (e) { ST.err = e.message } paint();
  }
  function paint() {
    let r = doc.getElementById('mrRoot'); if (!r) { r = doc.createElement('div'); r.id = 'mrRoot'; doc.body.appendChild(r) }
    const R = ST.res;
    r.innerHTML = `<div class="mr-p" role="dialog" aria-modal="true"><h3>مطابقة «${E(ST.title)}» مع النص الموحّد</h3>
    <div class="mr-n">اختر المصدر الذي نسخت منه، ثم افتح صفحة القانون فيه بالمتصفح (المقتفي أو المرجع الإلكتروني)، وانسخ نصها كاملاً (Ctrl+A ثم Ctrl+C)، والصقه هنا. لا اتصال من التطبيق بالموقع، ولا يتغير شيء قبل أن تعتمد.
    ${ST.url ? `<a href="${E(ST.url)}" target="_blank" rel="noopener noreferrer">افتح صفحة القانون في المرجع الإلكتروني</a>` : ''}</div>${ovHtml()}
    <div class="mr-bar"><label>المصدر: <select data-mr="src"><option value="muqtafi"${ST.src==='muqtafi'?' selected':''}>المقتفي — التشريعات المدمجة</option><option value="mjr"${ST.src!=='muqtafi'?' selected':''}>المرجع الإلكتروني للجريدة الرسمية</option></select></label>${ST.src==='muqtafi'&&ST.murl?'<a href="'+E(ST.murl)+'" target="_blank" rel="noopener noreferrer">افتح صفحة التشريعات المدمجة في المقتفي</a>':''}</div>
    ${ST.src==='muqtafi'?'<div class="mr-n">⚠ المقتفي يعرض التعديلات حتى 2014 فقط (بحسب صفحة قانون الأصول فيه)؛ لا تُعتمد منه المواد المعدّلة في 2024 فما بعدها.</div>':''}
    <textarea id="mrText" data-mr="text" placeholder="الصق نص الصفحة كاملاً هنا…">${E(ST.text)}</textarea>
    <div class="mr-bar"><button class="btn sm pri" data-mr="run" ${ST.busy ? 'disabled' : ''}>${ST.busy ? 'جارٍ…' : 'قارن'}</button><button class="btn sm" data-mr="close">إغلاق</button>${ST.err ? `<span class="mr-err">${E(ST.err)}</span>` : ''}${ST.done ? `<span class="mr-ok">${E(ST.done)}</span>` : ''}</div>
    ${R ? `<div><b>${R.merged_articles}</b> مادة في المرجع مقابل <b>${R.total}</b> في الجدول الموحّد.${R.dups && R.dups.length ? ' تكررت مواد في النص الملصوق: ' + E(R.dups.join('، ')) : ''}</div>
      <table class="mr-t"><tr><th>الحالة</th><th>العدد</th></tr>${Object.entries(R.count).map(([k, v]) => `<tr><td>${E((R.labels || {})[k] || ({ match: 'مطابقة', match_partial: 'مطابقة جزئية معتمدة', repealed_confirmed: 'ملغاة ومؤكَّدة', repealed_absent: 'ملغاة وغائبة عن المرجع', base_match: 'غير معدّلة ومطابقة للقاعدة', base_near: 'غير معدّلة وشبه مطابقة' }[k]) || k)}</td><td>${v}</td></tr>`).join('')}</table>
      ${changesHtml(R.changes)}${R.attention.length ? `<h3>ما يحتاج نظرك (${R.attention.length})</h3>${R.attention.map(item).join('')}
      <div class="mr-bar"><input id="mrInf" data-mr="inf" placeholder="تاريخ النفاذ (اختياري)" value="${E(ST.inForce)}" style="padding:6px;border:1px solid #b8c4d0;border-radius:6px"><button class="btn sm pri" data-mr="approve">اعتماد المواد المحددة</button></div>
      <div class="mr-n">الاعتماد يُدخل نص المرجع حرفياً إلى المخزن باسمك ويسري فوراً على القراءة والصياغة. تُحفظ نسخة احتياطية من الملف قبل كل اعتماد.</div>` : '<div class="mr-ok">لا مواد تحتاج نظراً: النص عندنا مطابق للمرجع.</div>'}` : ''}</div>`;
    const ta = doc.getElementById('mrText'); if (ta) ta.addEventListener('input', () => { ST.text = ta.value });
  }
  async function run() {
    ST.text = (doc.getElementById('mrText') || {}).value || ST.text; ST.err = ''; ST.done = null;
    if (ST.text.length < 2000) { ST.err = 'النص قصير جداً: انسخ صفحة القانون كاملة.'; return paint() }
    ST.busy = true; paint();
    try { ST.res = await api('compare', { lawId: ST.id, text: ST.text, source: ST.src }); ST.ov = (await api('overview')).laws || ST.ov } catch (e) { ST.err = e.message } ST.busy = false; paint();
  }
  async function approve() {
    const ns = [...doc.querySelectorAll('#mrRoot [data-mr=pick]:checked')].map(x => x.value); ST.inForce = (doc.getElementById('mrInf') || {}).value || '';
    if (!ns.length) { ST.err = 'حدّد مادة واحدة على الأقل.'; return paint() }
    if (!confirm('اعتماد ' + ns.length + ' مادة من نص ' + (ST.src === 'muqtafi' ? 'المقتفي' : 'المرجع الإلكتروني') + ' باسمك؟ تسري فوراً.')) return;
    ST.err = ''; ST.busy = true; paint();
    try { const r = await api('approve', { lawId: ST.id, text: ST.text, ns, in_force: ST.inForce, source: ST.src }); ST.done = 'اعتُمد ' + r.applied.length + ' مادة' + (r.skipped.length ? '، وتُخطّي ' + r.skipped.length + ': ' + r.skipped.map(s => '(' + s.n + ') ' + s.reason).join('؛ ') : '') + '.'; ST.busy = false; await run(); ST.done = 'اعتُمد ' + r.applied.length + ' مادة' + (r.skipped.length ? '، وتُخطّي ' + r.skipped.length + ': ' + r.skipped.map(s => '(' + s.n + ') ' + s.reason).join('؛ ') : '') + '.'; paint(); if (typeof root.MQ_mbRepaint === 'function') root.MQ_mbRepaint() } catch (e) { ST.err = e.message; ST.busy = false; paint() }
  }
  doc.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-mr]'); if (!t) return; const k = t.getAttribute('data-mr'); if (k === 'run') run(); else if (k === 'approve') approve(); else if (k === 'dismiss') dismiss(t.getAttribute('data-id')); else if (k === 'close') { const r = doc.getElementById('mrRoot'); if (r) r.remove() } });
  async function open(id) {
    const d = root.MQ_mbDoc && root.MQ_mbDoc(); ST.id = Number(id); ST.title = (d && String(d.id) === String(id) ? d.title : '') || 'القانون'; ST.url = (d && d.mjr_url) || ''; ST.murl = (d && d.muq_url) || ''; ST.src = 'mjr'; ST.res = null; ST.err = ''; ST.done = null;
    try { ST.ov = (await api('overview')).laws || [] } catch (e) { ST.ov = [] } paint();
  }
  if (typeof A !== 'undefined') A.mrOpen = v => open(v);
  /* تذكير: مرة في اليوم للمدير إن حان موعد مطابقة (أكثر من 7 أيام، أو الخميس ولم تُطابَق اليوم) */
  setTimeout(async () => {
    try {
      if (!(root.MQ && MQ.user && MQ.user.role === 'admin')) return; const day = new Date().toISOString().slice(0, 10);
      if (root.localStorage && localStorage.getItem('mrRemind') === day) return;
      const laws = (await api('overview')).laws || [], thu = new Date().getDay() === 4, due = laws.filter(l => !l.checked || l.stale || (thu && l.days > 0));
      if (due.length) { T('حان موعد مطابقة القوانين مع المرجع الإلكتروني: ' + due.map(l => l.name).join('، ') + '. افتح القانون في المسبار ثم «مطابقة مع المرجع الإلكتروني».'); try { localStorage.setItem('mrRemind', day) } catch (_) { } }
    } catch (_) { }
  }, 6000);
  /* إشعار المشرف: تغييرات مرصودة بانتظار المراجعة (مرة في اليوم) */
  setTimeout(async () => {
    try {
      if (!(root.MQ && MQ.user && MQ.user.role === 'admin')) return;
      const ov = await api('overview'); if (!(ov.pending > 0)) return;
      const day = new Date().toISOString().slice(0, 10); if (root.localStorage && localStorage.getItem('mrPend') === day) return;
      T('تم رصد ' + ov.pending + ' تغييرات في النصوص الموحّدة بانتظار المراجعة والاعتماد. افتح القانون في المسبار ثم «مطابقة النص الموحّد».');
      try { localStorage.setItem('mrPend', day) } catch (_) { }
    } catch (_) { }
  }, 9000);
  doc.addEventListener('change', ev => { const t = ev.target; if (t && t.getAttribute && t.getAttribute('data-mr') === 'src') { ST.text = (doc.getElementById('mrText') || {}).value || ST.text; ST.src = t.value === 'muqtafi' ? 'muqtafi' : 'mjr'; ST.res = null; paint() } });
  root.MQ_mergedOpen = open;
})(typeof window !== 'undefined' ? window : globalThis);
