/* الانتقال من سند تقرير إلى مادة في قارئ مسبار (عرض فقط). يعمل في المتصفح (window.MQLawLink) وفي Node للاختبار. */
(function (root) {
  'use strict';
  const AR = s => String(s).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660));
  const ART_RX = /^[0-9]{1,4}(?: مكرر[ةه]?)?$/;
  const norm = a => AR(String(a || '')).replace(/\s+/g, ' ').trim().replace(/مكرر[ةه]$/, 'مكرر');
  /* «law:ID» أو «law:ID:ART»؛ أي صيغة أخرى تُرفض */
  function parse(s) {
    const m = /^law:([0-9]{1,9})(?::([^:]{0,24}))?$/.exec(String(s || ''));
    if (!m || Number(m[1]) <= 0) return null;
    const art = norm(m[2]);
    if (art && !ART_RX.test(art)) return null;
    return { id: String(Number(m[1])), art };
  }
  /* رقم المادة من سطر عنوان يبدأ بـ«المادة/مادة»، وإلا null */
  function headingNum(t) {
    const m = /^\s*(?:المادة|مادة|الماده)\s*[(\[]?\s*([0-9٠-٩]{1,4})\s*[)\]]?\s*(مكرر[ةه]?)?/.exec(String(t || ''));
    return m ? norm(m[1] + (m[2] ? ' ' + m[2] : '')) : null;
  }
  const matches = (t, art) => { const n = headingNum(t); return n != null && n === norm(art) };
  /* المستند المفتوح هو التشريع المطلوب نفسه */
  function checkDoc(d, id) {
    if (!d || !d.body) return 'تعذّر فتح نص التشريع.';
    if (String(d.id) !== String(id)) return 'المستند المفتوح لا يطابق معرّف التشريع المطلوب.';
    if (d.kind && d.kind !== 'law') return 'المعرّف المطلوب ليس تشريعاً.';
    return null;
  }
  const api = { parse, headingNum, matches, checkDoc };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.MQLawLink = api;
})(typeof window !== 'undefined' ? window : globalThis);
