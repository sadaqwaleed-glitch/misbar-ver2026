/* ── الإملاء الصوتي 🎙 في أي مربع نص: التسجيل في الواجهة (WAV أحادي 16 ك.هـ) والتفريغ عبر الخادم بعقل المسبار الواعي (مسبار 2) ──
   يعمل في التطبيق وفي المتصفح؛ التسجيل حتى دقيقة في كل مرة.
   أي مربع نص يحمل data-voice يحصل على زر 🎙 تلقائياً. */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
/* ترميز WAV PCM 16-bit أحادي */
function wav16k(chunks, rate) {
  let n = 0; for (const c of chunks) n += c.length;
  const all = new Float32Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length }
  const ratio = rate / 16000, len = Math.floor(all.length / ratio), pcm = new Int16Array(len);
  for (let i = 0; i < len; i++) { const a = Math.floor(i * ratio), b = Math.min(all.length, Math.floor((i + 1) * ratio)); let s = 0; for (let j = a; j < b; j++) s += all[j]; const v = Math.max(-1, Math.min(1, s / Math.max(1, b - a))); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff }
  const buf = new ArrayBuffer(44 + pcm.length * 2), d = new DataView(buf), w = (p, s) => { for (let i = 0; i < s.length; i++) d.setUint8(p + i, s.charCodeAt(i)) };
  w(0, 'RIFF'); d.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, pcm.length * 2, true);
  new Int16Array(buf, 44).set(pcm); return buf;
}
/* تصحيح كلمات يكثر خطأ التفريغ فيها في سياق المحاماة (كلمة كاملة فقط)، ويضيف المكتب كلماته من نافذة النص */
const FIX0 = [['صانور', 'سنوي'], ['سأجر', 'المستأجر'], ['ساجر', 'المستأجر'], ['سانوي', 'سنوي'], ['سنوى', 'سنوي'], ['سانويا', 'سنوياً'], ['سنويا', 'سنوياً'], ['شهريا', 'شهرياً'], ['إجار', 'إيجار'], ['اجار', 'إيجار'], ['الاجار', 'الإيجار'], ['المستاجر', 'المستأجر'], ['المؤجّر', 'المؤجر'], ['الماجور', 'المأجور'], ['شيقل', 'شيكل'], ['دنانير اردنية', 'دينار أردني']];
const myFix = () => { try { if (typeof localStorage === 'undefined') return []; return JSON.parse(localStorage.getItem('mq_voice_fix') || '[]') } catch (e) { return [] } };
function fix(t) { for (const [a, b] of [...FIX0, ...myFix()]) t = t.replace(new RegExp('(^|[\\s،,.])([وبلف]?)' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[\\s،,.])', 'g'), '$1$2' + b); return t }
const LEGAL_PROMPT = 'إملاء لمحامٍ فلسطيني بالعربية الفصحى، في مسائل قانونية أمام المحاكم النظامية الفلسطينية.';
function legalPrompt() { return LEGAL_PROMPT }
if (typeof module !== 'undefined' && module.exports) { module.exports = { wav16k, fix, legalPrompt }; return }
const say = m => (typeof toast === 'function' ? toast(m) : console.log(m));
let rec = null;
/* التفريغ عبر الخادم (مسبار 2): يعمل في التطبيق وفي المتصفح، بلا تنزيل أي نموذج على الجهاز */
async function cloudStt(wav) {
  try {
    const u8 = new Uint8Array(wav); let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    const r = await fetch('/api/admin/misbar/stt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ wav: btoa(bin) }) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { text: j.text || '' } : { error: j.error || ('تعذّر (' + r.status + ')') };
  } catch (e) { return { error: 'تعذّر الاتصال بالخادم' } }
}
async function start(btn, ta) {
  try { if (!localStorage.getItem('mq_voice_ok')) { if (!confirm('الإملاء الصوتي يرسل تسجيلك إلى عقل المسبار الواعي (مسبار 2) لتفريغه نصاً، ولا يمكن حجب الأسماء من الصوت. لا تُمْلِ بيانات حساسة دون تصريح مناسب.\nهل توافق؟')) return; localStorage.setItem('mq_voice_ok', '1') } } catch (e) { if (!confirm('سيُرسل تسجيلك الصوتي إلى عقل المسبار الواعي (مسبار 2) لتفريغه. هل توافق؟')) return }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }) } catch (e) { return say('تعذّر فتح الميكروفون: ' + e.message) }
  const ctx = new (root.AudioContext || root.webkitAudioContext)(), src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), chunks = [];
  proc.onaudioprocess = e => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  src.connect(proc); proc.connect(ctx.destination);
  rec = { btn, ta, stream, ctx, proc, chunks, t0: Date.now() }; btn.classList.add('on'); btn.title = 'اضغط مرة أخرى للإيقاف';
  rec.timer = setInterval(() => { const btn = rec.btn; btn.classList.add('on'); btn.dataset.pct = Math.round((Date.now() - rec.t0) / 1000) + 'ث'; if (Date.now() - rec.t0 > 60e3) { say('بلغ التسجيل دقيقة؛ جرى تفريغه، اضغط 🎙 للمتابعة'); stop() } }, 500);
}
async function stop() {
  const r = rec; if (!r) return; rec = null; clearInterval(r.timer);
  const live = el => el && !el.isConnected && el.id ? document.getElementById(el.id) || el : el;
  r.ta = live(r.ta); if (!r.btn.isConnected && r.ta.parentNode) r.btn = r.ta.parentNode.querySelector('.mq-mic') || r.btn;
  r.proc.disconnect(); r.stream.getTracks().forEach(t => t.stop()); const rate = r.ctx.sampleRate; await r.ctx.close().catch(() => {});
  r.btn.classList.remove('on'); r.btn.classList.add('busy'); r.btn.dataset.pct = '…'; r.btn.disabled = true;
  if ((Date.now() - r.t0) < 700) { r.btn.classList.remove('busy'); r.btn.disabled = false; r.btn.dataset.pct = ''; return say('التسجيل قصير جداً') }
  const box = panel(r.ta), t0 = Date.now(), tick = setInterval(() => { box.wait.textContent = '⏳ جارٍ تفريغ ما قلته… ' + Math.round((Date.now() - t0) / 1000) + ' ث' }, 500);
  const res = await cloudStt(wav16k(r.chunks, rate)); clearInterval(tick);
  r.btn.classList.remove('busy'); r.btn.disabled = false; r.btn.dataset.pct = '';
  if (res.error) { box.close(); return say('تعذّر التفريغ: ' + res.error) }
  const t = fix((res.text || '').trim()); if (!t) { box.close(); return say('لم أسمع كلاماً واضحاً؛ أعد المحاولة') }
  box.show(t);
}
async function scanFile(ta, btn) {
  if (!root.MQ_extract) return say('قارئ الملفات غير متاح في هذه الشاشة');
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.png,.jpg,.jpeg,.webp,.gif,.docx,.txt';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase(), url = URL.createObjectURL(f), box = panel(ta, '📄 نص الملف: ' + f.name);
    const old = root.MQ_extractStage; root.MQ_extractStage = t => { box.wait.textContent = '⏳ ' + t };
    btn.classList.add('busy'); btn.disabled = true;
    try {
      const r = await root.MQ_extract(url, ext);
      const t = String(r.text || '').trim(); if (!t) { box.close(); return say('لم يُعثر على نص مقروء في الملف') }
      box.show(t, r.via === 'ocr' ? 'قُرئ بالتعرّف الضوئي على الجهاز' + (r.conf ? ' — دقة تقديرية ' + Math.round(r.conf) + '٪' : '') + '. راجِع الأسماء والأرقام قبل الإدراج.' : 'استُخرج النص المضمّن في الملف.');
    } catch (e) { box.close(); say('تعذّرت قراءة الملف: ' + e.message) }
    finally { root.MQ_extractStage = old; URL.revokeObjectURL(url); btn.classList.remove('busy'); btn.disabled = false }
  };
  inp.click();
}
/* نافذة النص المسجّل: يراه المحامي ويصحّحه قبل إدراجه */
function panel(ta, title) {
  let el = document.getElementById('mqVoiceBox'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'mqVoiceBox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'النص المسجّل');
  el.innerHTML = `<div class="mvb-h"><b>${(title || '🎙 النص المسجّل').replace(/[<>&]/g, '')}</b><button type="button" class="mvb-x" aria-label="إغلاق">✕</button></div><p class="mvb-w">⏳ ${title ? 'جارٍ قراءة الملف على هذا الجهاز…' : 'جارٍ تفريغ ما قلته على هذا الجهاز…'}</p><p class="mvb-n m" hidden></p>
   <textarea class="field mvb-t" rows="4" hidden></textarea><div class="mvb-a" hidden><button type="button" class="btn pri mvb-ok">إدراج في المربع</button><button type="button" class="btn mvb-re">🎙 تسجيل من جديد</button><button type="button" class="btn mvb-fx" title="إذا تكرّر خطأ في كلمة: حدّدها في النص ثم اضغط هنا">تصحيح دائم لكلمة…</button></div>`;
  document.body.appendChild(el);
  const T = el.querySelector('.mvb-t'), live = () => (ta.isConnected ? ta : (ta.id && document.getElementById(ta.id)) || ta), close = () => el.remove();
  el.querySelector('.mvb-x').onclick = close;
  el.querySelector('.mvb-ok').onclick = () => { const x = live(), t = T.value.trim(); if (t) { /* يُضاف دائماً في آخر النص بمسافة: لا يحلّ محل نص محدَّد ولا يلتصق بكلمة */ const cur = x.value.replace(/\s+$/, ''); x.value = cur + (cur ? '\n' : '') + t; x.dispatchEvent(new Event('input', { bubbles: true })); x.focus() } close() };
  el.querySelector('.mvb-re').onclick = () => { const x = live(), btn = x.parentNode && x.parentNode.querySelector('.mq-mic'); close(); if (btn) start(btn, x) };
  el.querySelector('.mvb-fx').onclick = () => { const sel = T.value.slice(T.selectionStart, T.selectionEnd).trim(); const a = prompt('الكلمة كما يخطئ التفريغ فيها:', sel || ''); if (!a) return; const b = prompt('صوابها:', ''); if (!b) return; const L = myFix().filter(x => x[0] !== a); L.push([a.trim(), b.trim()]); try { localStorage.setItem('mq_voice_fix', JSON.stringify(L)) } catch (e) {} T.value = fix(T.value); say('سيُصحَّح «' + a + '» إلى «' + b + '» تلقائياً من الآن') };
  return { wait: el.querySelector('.mvb-w'), close, show(t, note) { el.querySelector('.mvb-w').hidden = true; if (note) { const n = el.querySelector('.mvb-n'); n.textContent = note; n.hidden = false } if (title) el.querySelector('.mvb-re').hidden = true; T.hidden = false; T.value = t; el.querySelector('.mvb-a').hidden = false; T.focus() } };
}
/* زر 🎙 بجانب كل مربع يحمل data-voice */
function decorate(scope) {
  (scope || document).querySelectorAll('textarea[data-voice]:not([data-voiced])').forEach(ta => {
    ta.dataset.voiced = '1'; const b = document.createElement('button'); b.type = 'button'; b.className = 'mq-mic'; b.innerHTML = '🎙'; b.title = 'إملاء بالصوت (مسبار 2، حتى دقيقة في كل مرة)'; b.setAttribute('aria-label', 'إملاء بالصوت');
    b.onclick = () => rec ? stop() : start(b, ta);
    /* 📄 قراءة ملف ممسوح (PDF/صورة/Word/نص) على الجهاز بمحرك التعرّف العربي المضمّن (reader.js)، ثم مراجعته قبل إدراجه */
    const fb = document.createElement('button'); fb.type = 'button'; fb.className = 'mq-mic mq-scan'; fb.innerHTML = '📄'; fb.title = 'قراءة ملف: PDF ممسوح أو صورة أو Word (على الجهاز، دون إنترنت)'; fb.setAttribute('aria-label', 'قراءة ملف');
    fb.onclick = () => scanFile(ta, fb);
    /* أُعيد رسم الشاشة أثناء التسجيل: الزر الجديد يأخذ حالة التسجيل */
    if (rec && ta.id && rec.ta.id === ta.id) { rec.ta = ta; rec.btn = b; b.classList.add('on'); b.title = 'اضغط مرة أخرى للإيقاف' }
    const w = document.createElement('div'); w.className = 'mq-micw'; ta.parentNode.insertBefore(w, ta); w.appendChild(ta); w.appendChild(b); if (ta.dataset.voice !== 'nofile') w.appendChild(fb);
  });
}
new MutationObserver(() => decorate()).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', () => decorate());
root.MQVoice = { start, stop, decorate };
const css = document.createElement('style'); css.textContent = `.mq-micw{position:relative;display:block}.mq-micw>textarea{padding-inline-start:52px!important;min-height:100px}
.mq-mic{position:absolute;inset-inline-start:8px;top:8px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(201,162,74,.6);background:#fff8e6;font-size:18px;cursor:pointer;line-height:1}
.mq-scan{top:52px}.mvb-t{max-height:50vh}
.mq-mic.on{background:#DC2626;border-color:#DC2626;animation:mqmic 1.2s infinite}.mq-mic.busy,.mq-mic.dl{opacity:.7;cursor:wait}
.mq-mic[data-pct]:not([data-pct=""])::after{content:attr(data-pct);position:absolute;top:42px;inset-inline-start:50%;transform:translateX(50%);font-size:11px;white-space:nowrap;background:#111;color:#fff;border-radius:6px;padding:1px 5px}
#mqVoiceBox{position:fixed;z-index:9999;left:50%;transform:translateX(-50%);bottom:24px;width:min(720px,94vw);background:#fffdf6;color:#111;border:2px solid #C9A24A;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.3);padding:12px 16px}
.mvb-h{display:flex;justify-content:space-between;align-items:center}.mvb-x{border:0;background:transparent;font-size:18px;cursor:pointer}.mvb-w{margin:8px 0;font-size:15px}.mvb-t{width:100%;font-size:17px;line-height:1.8;margin:8px 0}.mvb-a{display:flex;flex-wrap:wrap;gap:8px}
@keyframes mqmic{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.5)}50%{box-shadow:0 0 0 8px rgba(220,38,38,0)}}`; document.head.appendChild(css);
})();
