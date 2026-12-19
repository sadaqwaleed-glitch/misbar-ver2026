/* ── مطر الحروف العربية على لوحة تمثال العدالة الجانبية (#sideArt) أثناء البحث والتحليل ──
   يبدأ تلقائياً مع أي طلب بحث أو تحليل إلى المسبار (search • analyze • makanz • local • case/run)
   ويتوقف بعد انتهاء الطلب مع تلاشٍ هادئ. لا يغيّر أي شاشة؛ يضع طبقة canvas شفافة داخل اللوحة.
   يحترم «تقليل الحركة» في النظام. يدوياً: MQ_rain.start() ثم MQ_rain.stop(). */
(function () {
  'use strict';
  if (window.MQ_rain) return;
  const CFG = { minMs: 1600, fadeMs: 900, frame: 56, maxMs: 240000 };
  /* حروف منفردة (بلا وصل) فتظهر واضحة عند رسمها واحداً واحداً */
  const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهويءأإآةى'.split('');
  let host = null, cv = null, cx = null, cols = [], fs = 13, w = 0, h = 0, dpr = 1, raf = 0, last = 0, active = 0, shown = false, minUntil = 0, stopT = 0, fadeT = 0, ro = null;
  const reduce = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) } catch (e) { return false } };

  try {
    const st = document.createElement('style');
    st.textContent = '#sideRain{position:absolute;inset:0;width:100%;height:100%;z-index:20;pointer-events:none;opacity:0;transition:opacity .6s ease}#sideRain.on{opacity:1}' +
      '#sideArt::after{content:"";position:absolute;inset:0;z-index:19;pointer-events:none;opacity:0;transition:opacity .6s ease;background:linear-gradient(180deg,rgba(4,9,16,.5),rgba(4,9,16,.22) 55%,rgba(4,9,16,.5))}#sideArt.raining::after{opacity:1}';
    document.head.appendChild(st);
  } catch (e) { /* بلا أنماط تبقى الميزة دون تعتيم */ }

  function fit() {
    if (!host || !cv) return;
    const r = host.getBoundingClientRect();
    const nw = Math.max(1, Math.round(r.width)), nh = Math.max(1, Math.round(r.height));
    if (nw === w && nh === h && cols.length) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); w = nw; h = nh;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fs = w < 40 ? 11 : w < 70 ? 13 : w < 110 ? 15 : 17;           // اللوحة تضيق خارج الرئيسية
    const n = Math.max(1, Math.floor(w / (fs * 0.95))), cw = w / n, rows = Math.ceil(h / fs);
    cols = Array.from({ length: n }, (_, i) => ({ x: cw * i + cw / 2, y: -Math.random() * rows, v: 0.55 + Math.random() * 0.9, lc: '', lx: -1, ly: 0 }));
  }
  function ensure() {
    const el = document.getElementById('sideArt');
    if (!el) return false;
    if (host !== el || !cv || !el.contains(cv)) {
      host = el; cv = document.createElement('canvas'); cv.id = 'sideRain'; cv.setAttribute('aria-hidden', 'true'); host.appendChild(cv); cx = cv.getContext('2d'); w = h = 0; cols = [];
      if (ro) { try { ro.disconnect() } catch (e) { } ro = null }
      if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(fit); ro.observe(host) }
    }
    fit(); return !!cx;
  }
  function step() {
    cx.globalCompositeOperation = 'destination-out'; cx.fillStyle = 'rgba(0,0,0,.16)'; cx.fillRect(0, 0, w, h);          // يخفّت الأثر فتبقى الخلفية شفافة
    cx.globalCompositeOperation = 'source-over';
    cx.font = '700 ' + fs + 'px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const rows = Math.ceil(h / fs);
    for (const c of cols) {
      const prev = Math.floor(c.y); c.y += c.v; const cur = Math.floor(c.y);
      if (cur !== prev && cur >= 0 && cur <= rows) {
        const ch = LETTERS[(Math.random() * LETTERS.length) | 0], py = cur * fs + fs / 2;
        if (c.lc) { cx.fillStyle = 'rgba(222,176,72,.95)'; cx.shadowColor = 'rgba(240,190,80,.9)'; cx.shadowBlur = 6; cx.fillText(c.lc, c.lx, c.ly) }   // الرأس السابق يصير ذهبياً
        cx.fillStyle = '#FFF6D6'; cx.shadowColor = '#FFD36B'; cx.shadowBlur = 10; cx.fillText(ch, c.x, py);                                            // الرأس الجديد لامع
        c.lc = ch; c.lx = c.x; c.ly = py;
      }
      if (c.y > rows + 6 + Math.random() * 10) { c.y = -Math.random() * rows * 0.6; c.v = 0.55 + Math.random() * 0.9; c.lc = '' }
    }
    cx.shadowBlur = 0;
  }
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (document.hidden || t - last < CFG.frame) return;
    last = t; step();
  }
  function begin() {
    if (reduce() || !ensure()) return;
    clearTimeout(stopT); clearTimeout(fadeT);
    if (shown) return;
    shown = true; minUntil = Date.now() + CFG.minMs; host.classList.add('raining'); cv.classList.add('on'); last = 0;
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function settle() {
    clearTimeout(stopT);
    stopT = setTimeout(() => {
      if (active > 0) return;
      shown = false; if (cv) cv.classList.remove('on'); if (host) host.classList.remove('raining');
      clearTimeout(fadeT);
      fadeT = setTimeout(() => { if (!shown) { if (raf) cancelAnimationFrame(raf); raf = 0; if (cx) cx.clearRect(0, 0, w, h) } }, CFG.fadeMs);
    }, Math.max(0, minUntil - Date.now()));
  }
  function start() { active++; begin(); const t = setTimeout(() => { if (active > 0) { active--; if (!active) settle() } }, CFG.maxMs); return () => { clearTimeout(t) } }
  function stop() { active = Math.max(0, active - 1); if (!active) settle() }

  /* أي طلب بحث/تحليل إلى المسبار يشغّل المطر حتى يصل الرد */
  const isSearch = (input, method) => {
    try {
      const u = new URL(typeof input === 'string' ? input : (input && input.url) || '', location.href), p = u.pathname;
      if (p.indexOf('/api/admin/misbar/') !== 0) return false;
      const a = p.slice(18), m = String(method || 'GET').toUpperCase();
      if (m === 'GET') return a === 'search';
      if (a === 'analyze' || a === 'makanz' || a === 'case/run') return true;
      if (a.indexOf('local/') === 0) return !/^local\/(feedback|dict|dict-save|learned|learned-del|learned-reset|refvalues|refalerts|vals-save|courtfind|inspect)$/.test(a);
      return false;
    } catch (e) { return false }
  };
  const orig = window.fetch && window.fetch.bind(window);
  if (orig) window.fetch = function (input, init) {
    const method = (init && init.method) || (input && input.method) || 'GET';
    if (!isSearch(input, method)) return orig(input, init);
    const clear = start(); let done = false;
    const fin = () => { if (!done) { done = true; clear(); stop() } };
    const p = orig(input, init); p.then(fin, fin); return p;
  };
  window.MQ_rain = { start() { return start() }, stop, _cfg: CFG, _isSearch: isSearch };
})();
