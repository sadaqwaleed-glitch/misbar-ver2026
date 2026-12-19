/* أرقام الهاتف وواتساب: مقدمة الدولة.
   الرقم الفلسطيني نفسه (059/056) قد يكون مسجّلاً على واتساب بـ +970 أو +972؛ فلا نخمّن إن اختار المستخدم المقدمة.
   - رقم دولي صريح (+972… أو 00972…) يُحترم كما هو.
   - رقم محلي 05x: يأخذ المقدمة المختارة، وإلا فالافتراضي: 059/056 → 970، وبقية 05x → 972. */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
const PREFS = [['970', '🇵🇸 970'], ['972', '972'], ['962', '🇯🇴 962'], ['20', '🇪🇬 20']];
function digits(p) { let d = String(p || '').replace(/[^\d+]/g, ''); if (d.startsWith('+')) return { d: d.slice(1), intl: true }; if (d.startsWith('00')) return { d: d.slice(2), intl: true }; return { d, intl: false } }
/* رقم واتساب دولي (أرقام فقط) أو '' إن لم يصلح */
function wa(p, pref) {
  const { d, intl } = digits(p); if (!d) return '';
  if (intl) return d.length >= 9 ? d : '';
  const local = /^0?5\d{8}$/.test(d) ? d.replace(/^0/, '') : null;
  if (local) return (pref || (/^5[69]/.test(local) ? '970' : '972')) + local;
  if (pref && /^0\d{7,10}$/.test(d)) return pref + d.slice(1);
  return '';
}
/* هل الرقم محلي يحتمل أكثر من مقدمة؟ (فنعرض للمستخدم الاختيار) */
const ambiguous = p => { const { d, intl } = digits(p); return !intl && /^0?5\d{8}$/.test(d) };
/* صيغة الحفظ: +<مقدمة><الرقم> إن اختيرت مقدمة، وإلا يبقى كما كُتب */
const store = (p, pref) => { if (!p || !pref) return p; const n = wa(p, pref); return n ? '+' + n : p };
const prefOf = p => { const { d, intl } = digits(p); if (!intl) return ''; const m = PREFS.find(([k]) => d.startsWith(k)); return m ? m[0] : '' };
const select = (id, cur) => `<select class="field mono mq-pref" id="${id}" dir="ltr" title="مقدمة الدولة كما هو مسجّل على واتساب"><option value="">تلقائي</option>${PREFS.map(([k, l]) => `<option value="${k}"${k === cur ? ' selected' : ''}>+${l.replace(/^\S+ /, '')}</option>`).join('')}</select>`;
const api = { wa, ambiguous, store, prefOf, select, PREFS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MQPhone = api;
})();
