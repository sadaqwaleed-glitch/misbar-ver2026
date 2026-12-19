/* مركز التقارير — واجهة العرض والتحرير (MQ_REPORTS). كل البيانات من /api/reports على الخادم: المحتوى من سجل الاستدلال،
   والحالة والاعتماد من مخزن الخادم. الواجهة لا تقرر اعتماداً ولا ترفع حالة؛ تحرّر نص المحامي فقط. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: (k, d) => { try { const v = localStorage.getItem('mq_rep_' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem('mq_rep_' + k, JSON.stringify(v)) } catch (e) {} } };
  const ICON = {
    ask: '<path d="M12 18h.01M9.1 9a3 3 0 1 1 4.2 2.7c-.8.4-1.3 1.2-1.3 2.1V15"/><circle cx="12" cy="12" r="9"/>',
    lab: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    opinion: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    analysis: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' };
  const STL = { draft: 'مسودة', in_review: 'قيد المراجعة', approved: 'معتمد' };
  const S = { cases: [], caseId: null, type: store.get('type', 'ask'), zoom: store.get('zoom', 1), meta: null, view: null, hits: [], hit: -1 };
  async function api(url, o = {}) {
    const r = await fetch(url, { credentials: 'same-origin', headers: o.body ? { 'content-type': 'application/json' } : {}, method: o.method || 'GET', body: o.body ? JSON.stringify(o.body) : undefined });
    let j = null; try { j = await r.json() } catch (e) {}
    if (r.status === 401) { location.href = '/login.html'; throw new Error('login') }
    if (!r.ok) { const e = new Error((j && j.error) || ('HTTP ' + r.status)); e.status = r.status; throw e }
    return j;
  }
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600) }

  /* ── القضايا والأنواع ── */
  async function boot() {
    try { S.meta = await api('/api/reports') } catch (e) { return fatal(e.status === 404 ? 'مركز التقارير غير مفعّل في هذه البيئة.' : e.message) }
    S.cases = S.meta.cases || [];
    const want = new URLSearchParams(location.search).get('case');
    S.caseId = (S.cases.find(k => String(k.id) === want) || S.cases.find(k => k.has_ledger) || S.cases[0] || {}).id || null;
    $('case').innerHTML = S.cases.length ? S.cases.map(k => `<option value="${esc(k.id)}" ${String(k.id) === String(S.caseId) ? 'selected' : ''}>${esc(k.no || 'قيد التسجيل')} — ${esc(k.subject)}${k.has_ledger ? '' : ' (بلا سجل)'}</option>`).join('') : '<option>لا قضايا متاحة لك</option>';
    const pdf = S.meta.pdf || {}; $('pdfChip').title = pdf.available ? 'PDF عبر متصفح محلي' : (pdf.reason || 'غير متاح'); $('pdfChip').style.opacity = pdf.available ? 1 : .55; $('pdf').disabled = !pdf.available;
    $('approve').hidden = !S.meta.can_approve; $('ret').hidden = !S.meta.can_approve;
    drawTypes(); applyZoom(); load();
  }
  function fatal(msg) { $('sheet').innerHTML = `<div class="state"><b>تعذّر فتح مركز التقارير</b>${esc(msg)}</div>` }
  function drawTypes(statuses = {}) {
    $('types').innerHTML = (S.meta.types || []).map(t => `<button class="tile ${t.type === S.type ? 'on' : ''}" data-t="${esc(t.type)}" aria-pressed="${t.type === S.type}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[t.type] || ''}</svg>
      <div><b>${esc(t.title)}</b><span>${t.sections} قسماً • ${esc(STL[statuses[t.type]] || 'مسودة')}</span></div></button>`).join('');
    document.querySelectorAll('.tile').forEach(b => b.onclick = () => { S.type = b.dataset.t; store.set('type', S.type); drawTypes(statuses); load() });
  }
  $('case').onchange = e => { S.caseId = e.target.value; history.replaceState(null, '', '?case=' + encodeURIComponent(S.caseId)); load() };

  /* ── تحميل التقرير ── */
  async function load() {
    if (!S.caseId) return fatal('لا قضايا متاحة لحسابك.');
    $('openCase').href = '/?open=case:' + encodeURIComponent(S.caseId);
    $('sheet').innerHTML = '<div class="state"><div class="skel"></div><div class="skel" style="width:70%"></div><div class="skel" style="width:85%"></div></div>';
    try { const c = await api('/api/reports/' + encodeURIComponent(S.caseId)); drawTypes(Object.fromEntries((c.types || []).map(t => [t.type, t.status]))) } catch (e) {}
    try { S.view = await api('/api/reports/' + encodeURIComponent(S.caseId) + '/' + S.type) }
    catch (e) { S.view = null; $('toc').innerHTML = ''; side(null);
      return $('sheet').innerHTML = `<div class="state"><b>${e.status === 404 ? 'لا سجل استدلال لهذه القضية بعد' : 'تعذّر تحميل التقرير'}</b>${esc(e.message)}<br>استخدم «اسأل مسبار لهذه القضية» لبناء السجل، ثم تُملأ التقارير الأربعة منه.</div>` }
    paint();
  }
  function paint() {
    const v = S.view; let css = document.getElementById('repcss'); if (!css) { css = document.createElement('style'); css.id = 'repcss'; document.head.appendChild(css) }
    css.textContent = v.css.replace(/@page\s*\{[^}]*\}/, '').replace(/body\{[^}]*\}/, '');
    $('sheet').innerHTML = '<article class="paper">' + v.html + '</article>';
    const ap = v.state.status === 'approved';
    $('banner').hidden = ap;
    decorate(); toc(); side(v.state); runSearch();
  }
  /* محرر نص المحامي، وروابط المكتبة القانونية */
  function decorate() {
    const lt = (S.view.state.draft || {}).lawyer_text || {};
    $('sheet').querySelectorAll('section[data-n]').forEach(sec => {
      const n = sec.dataset.n, b = document.createElement('button');
      b.className = 'ed'; b.type = 'button'; b.textContent = lt[n] ? 'تعديل نص المحامي' : '+ نص المحامي'; b.onclick = () => editor(sec, n, lt[n] || '');
      sec.appendChild(b);
    });
    $('sheet').querySelectorAll('tr.src[data-ref]').forEach(tr => {
      const [law, art] = String(tr.dataset.ref).split(':'), td = tr.querySelector('td'); if (!td || tr.classList.contains('rejected')) return;
      const a = document.createElement('button'); a.className = 'lib'; a.type = 'button'; a.textContent = 'فتح في المكتبة'; a.title = 'فتح المادة في المكتبة القانونية (عرض فقط)';
      a.onclick = () => window.open('/?open=law:' + encodeURIComponent(law) + ':' + encodeURIComponent(art || ''), '_blank', 'noopener'); td.appendChild(a);
    });
  }
  function editor(sec, n, val) {
    if (sec.querySelector('.editor')) return sec.querySelector('.editor textarea').focus();
    const box = document.createElement('div'); box.className = 'editor';
    box.innerHTML = `<textarea aria-label="نص المحامي للقسم ${esc(n)}">${esc(val)}</textarea><div class="row"><span>نص المحامي — يُحفظ مسودة ولا يغيّر حالة أي سند أو نتيجة</span><span><button class="btn" data-x="save">حفظ</button> <button class="btn" data-x="cancel">إلغاء</button></span></div>`;
    sec.appendChild(box); const ta = box.querySelector('textarea'); ta.focus();
    box.querySelector('[data-x=cancel]').onclick = () => box.remove();
    box.querySelector('[data-x=save]').onclick = async () => { try { await api(base() + '/draft', { method: 'POST', body: { lawyer_text: { [n]: ta.value } } }); toast('حُفظ نص المحامي في المسودة'); load() } catch (e) { toast(e.message) } };
  }
  const base = () => '/api/reports/' + encodeURIComponent(S.caseId) + '/' + S.type;
  /* فهرس الأقسام مع تتبع الموضع */
  function toc() {
    const secs = S.view.report.sections;
    $('toc').innerHTML = secs.map(s => `<li><a href="#" data-n="${s.n}" class="${s.empty ? 'empty' : ''}"><i>${s.n}</i>${esc(s.title)}</a></li>`).join('');
    $('toc').querySelectorAll('a').forEach(a => a.onclick = ev => { ev.preventDefault(); const t = $('sheet').querySelector(`section[data-n="${a.dataset.n}"]`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }) });
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) $('toc').querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.n === x.target.dataset.n)) }), { rootMargin: '-140px 0px -60% 0px' });
    $('sheet').querySelectorAll('section[data-n]').forEach(s => io.observe(s));
  }
  /* لوحة المراجعة والإصدارات */
  function side(st) {
    $('st').className = 'st ' + ((st && st.status) || 'draft'); $('st').textContent = STL[(st && st.status) || 'draft'];
    const r = S.view && S.view.report;
    $('meta').innerHTML = r ? `<dt>مخطط البيانات</dt><dd>${esc(r.schema_version)}</dd><dt>سجل الاستدلال</dt><dd>${esc(r.ledger_version)}</dd><dt>الإصدارات</dt><dd>${(st.versions || []).length}</dd><dt>المعتمد</dt><dd>${st.approved_version ? 'الإصدار ' + esc(st.approved_version) : '—'}</dd>` : '';
    const vs = (st && st.versions) || [], last = vs[vs.length - 1];
    $('vers').innerHTML = vs.slice().reverse().map(v => `<li><span>الإصدار ${esc(v.v)}${st.approved_version === v.v ? ' • <b style="color:var(--ok)">معتمد</b>' : ''}<br><code title="${esc(v.content_sha)}">${esc(String(v.content_sha).slice(0, 12))}…</code></span><span><button class="ib" data-v="${esc(v.v)}" data-f="pdf">PDF</button><button class="ib" data-v="${esc(v.v)}" data-f="docx">Word</button></span></li>`).join('') || '<li><span class="hint" style="padding:0">لا إصدارات بعد.</span></li>';
    $('vers').querySelectorAll('[data-f]').forEach(b => b.onclick = () => exp(b.dataset.f, b.dataset.v));
    $('submit').disabled = !last || (st.status === 'in_review'); $('approve').disabled = !(st && st.status === 'in_review'); $('snap').disabled = !r;
  }
  $('snap').onclick = async () => { try { const r = await api(base() + '/snapshot', { method: 'POST' }); toast('حُفظ الإصدار ' + r.version.v); load() } catch (e) { toast(e.message) } };
  $('submit').onclick = async () => { const vs = S.view.state.versions; if (!vs.length) return; try { await api(base() + '/submit', { method: 'POST', body: { v: vs[vs.length - 1].v } }); toast('قُدّم للمراجعة'); load() } catch (e) { toast(e.message) } };
  $('approve').onclick = async () => { const vs = S.view.state.versions, v = vs[vs.length - 1];
    if (!confirm(`اعتماد الإصدار ${v.v}؟\nبصمة المحتوى: ${v.content_sha.slice(0, 16)}…\nالاعتماد مسؤولية المحامي، ويُسجَّل باسمك.`)) return;
    try { await api(base() + '/approve', { method: 'POST', body: { v: v.v, content_sha: v.content_sha } }); toast('اعتُمد الإصدار ' + v.v); load() } catch (e) { toast(e.message) } };
  $('ret').onclick = async () => { const note = prompt('ملاحظة الإعادة للتحرير:') || ''; try { await api(base() + '/return', { method: 'POST', body: { note } }); load() } catch (e) { toast(e.message) } };
  /* التصدير والطباعة */
  function exp(f, v) { const u = base() + '/export.' + f + (v ? '?v=' + encodeURIComponent(v) : '');
    if (f === 'json' || f === 'pdf' || f === 'docx') { fetch(u, { credentials: 'same-origin' }).then(async r => { if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'HTTP ' + r.status) } return r.blob() })
      .then(b => { const a = document.createElement('a'), url = URL.createObjectURL(b); a.href = url; a.download = 'misbar-' + S.type + '-' + S.caseId + (v ? '-v' + v : '-draft') + '.' + f; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500) }).catch(e => toast(e.message)) } }
  $('print').onclick = () => window.print(); $('pdf').onclick = () => exp('pdf'); $('docx').onclick = () => exp('docx'); $('json').onclick = () => exp('json');
  /* التكبير */
  function applyZoom() { S.zoom = Math.min(2, Math.max(.5, Math.round(S.zoom * 10) / 10)); $('sheet').style.zoom = S.zoom; $('zv').textContent = Math.round(S.zoom * 100) + '%'; store.set('zoom', S.zoom) }
  $('zi').onclick = () => { S.zoom += .1; applyZoom() }; $('zo').onclick = () => { S.zoom -= .1; applyZoom() };
  $('zf').onclick = () => { const w = $('stage').clientWidth - 40, px = 210 * 96 / 25.4; S.zoom = Math.max(.5, Math.min(2, w / px)); applyZoom() };
  /* البحث داخل التقرير */
  function clearHits() { $('sheet').querySelectorAll('mark.hit').forEach(m => { const t = document.createTextNode(m.textContent); m.replaceWith(t); t.parentNode.normalize() }); S.hits = []; S.hit = -1 }
  function runSearch() {
    clearHits(); const q = $('q').value.trim(); if (!q) { $('qc').textContent = ''; return }
    const norm = s => s.replace(/[ً-ْـ]/g, '');
    const walker = document.createTreeWalker($('sheet'), NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest('textarea,button,.ed') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    const nq = norm(q);
    for (const node of nodes) { const raw = node.nodeValue; const map = []; let plain = ''; for (let i = 0; i < raw.length; i++) { if (!/[ً-ْـ]/.test(raw[i])) { map.push(i); plain += raw[i] } }
      let idx = plain.indexOf(nq), cur = node, consumed = 0; const spans = [];
      while (idx >= 0) { spans.push([map[idx], map[idx + nq.length - 1] + 1]); idx = plain.indexOf(nq, idx + nq.length) }
      for (const [s, e] of spans) { const r = cur.splitText(s - consumed); const after = r.splitText(e - s); const m = document.createElement('mark'); m.className = 'hit'; r.replaceWith(m); m.appendChild(r); S.hits.push(m); cur = after; consumed = e } }
    $('qc').textContent = S.hits.length ? '0/' + S.hits.length : 'لا نتائج'; if (S.hits.length) go(0);
  }
  function go(i) { if (!S.hits.length) return; S.hits.forEach(m => m.classList.remove('cur')); S.hit = (i + S.hits.length) % S.hits.length; const m = S.hits[S.hit]; m.classList.add('cur'); m.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('qc').textContent = (S.hit + 1) + '/' + S.hits.length }
  let qt; $('q').oninput = () => { clearTimeout(qt); qt = setTimeout(runSearch, 180) };
  $('q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(S.hit + (e.shiftKey ? -1 : 1)) } if (e.key === 'Escape') { $('q').value = ''; runSearch() } };
  $('qn').onclick = () => go(S.hit + 1); $('qp').onclick = () => go(S.hit - 1);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); $('q').focus(); $('q').select() }
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) { e.preventDefault(); S.zoom += .1; applyZoom() } if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); S.zoom -= .1; applyZoom() } });
  /* اسأل مسبار لهذه القضية: يبني سجل الاستدلال على الخادم ويحفظه للقضية */
  /* سياق القضية (قرار 21:27): التاريخان ومورد العين — يُرسل ما أُدخل فقط؛ الفارغ لا يُرسل ولا يُفترض */
  const ctxFields = () => { const o = {}, v = id => ((document.getElementById(id) || {}).value || '').trim();
    if (v('ask_filing')) o.filing_date = v('ask_filing'); if (v('ask_msgs')) o.messages_date = v('ask_msgs'); if (v('ask_mat')) o.materials_supplier = v('ask_mat'); return o };
  $('askgo').onclick = async () => { const q = $('askq').value.trim(); if (q.length < 20) return toast('اكتب الوقائع والأسئلة أولاً');
    $('askgo').disabled = true; $('askgo').textContent = 'جارٍ التحليل…';
    try { const r = await api('/api/admin/misbar/ask', { method: 'POST', body: { question: q, case_id: S.caseId, ...ctxFields() } }); toast(r.result && r.result.report_ledger_saved ? 'حُدّث سجل الاستدلال للقضية' : 'لم يُحفظ السجل (نتيجة غير مكتملة أو بوابة الاستشهاد غير مفعّلة)'); load() }
    catch (e) { toast(e.message) } finally { $('askgo').disabled = false; $('askgo').textContent = 'تشغيل وتحديث السجل' } };
  boot();
})();
