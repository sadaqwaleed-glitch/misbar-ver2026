/* محرك الحسابات القانونية الشامل: يقرأ legal-formulas.json ويحسب كل معادلة حتمياً بنص مادتها.
   لا eval: المعادلات تُحلَّل بمحلل صغير يقبل الأرقام والمتغيرات و + − × ÷ والمقارنات و max/min/if/round فقط.
   يُستعمل في صفحة «الحاسبات القانونية» وفي التحقق من أرقام النموذج في «مختبر الحجة». */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.MQFORM = factory() })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const AR = '٠١٢٣٤٥٦٧٨٩';
const num = v => { if (typeof v === 'number') return isFinite(v) ? v : null; const s = String(v == null ? '' : v).replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/[,،\s]/g, ''); if (s === '') return null; const n = parseFloat(s); return isFinite(n) ? n : null };
const r2 = n => Math.round(n * 100) / 100;
const fmt = n => n == null || !isFinite(n) ? '—' : Number(r2(n)).toLocaleString('en-US', { maximumFractionDigits: 2 });
const FRAC = v => Math.abs(v - 1 / 6) < 1e-9 ? 'السدس (⅙)' : Math.abs(v - 1 / 3) < 1e-9 ? 'الثلث (⅓)' : Math.abs(v - 2 / 3) < 1e-9 ? 'الثلثان (⅔)' : Math.abs(v - 1) < 1e-9 ? 'كاملة (1)' : fmt(v);

/* ── المحلل ── */
function tokens(src) {
  const T = [], re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<=|>=|==|!=|&&|\|\||[-+*/(),<>!]))/y; let m; re.lastIndex = 0;
  while (re.lastIndex < src.length) { const at = re.lastIndex; m = re.exec(src); if (!m || m.index !== at) { if (/^\s*$/.test(src.slice(at))) break; throw new Error('رمز غير مفهوم في المعادلة: ' + src.slice(at, at + 8)) } T.push(m[1] != null ? { n: +m[1] } : m[2] != null ? { id: m[2] } : { op: m[3] }) }
  return T;
}
const OWN = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const FN = { max: (...a) => Math.max(...a), min: (...a) => Math.min(...a), round: a => Math.round(a), floor: a => Math.floor(a), ceil: a => Math.ceil(a), abs: a => Math.abs(a), pow: (a, b) => Math.pow(a, b), if: (c, a, b) => c ? a : b };
function evaluate(src, vars) {
  const T = tokens(String(src)); let i = 0;
  const peek = () => T[i], eat = op => { if (T[i] && T[i].op === op) { i++; return true } return false };
  const need = op => { if (!eat(op)) throw new Error('متوقع «' + op + '» في: ' + src) };
  const bin = (next, ops, f) => () => { let a = next(); for (;;) { const t = peek(); if (!t || !ops.includes(t.op)) return a; i++; a = f(t.op, a, next()) } };
  const prim = () => {
    const t = T[i++]; if (!t) throw new Error('معادلة ناقصة: ' + src);
    if (t.n != null) return t.n;
    if (t.op === '(') { const v = or(); need(')'); return v }
    if (t.op === '-') return -prim(); if (t.op === '+') return prim(); if (t.op === '!') return prim() ? 0 : 1;
    if (t.id) { if (eat('(')) { if (!OWN(FN, t.id)) throw new Error('دالة غير معروفة: ' + t.id); const a = []; if (!eat(')')) { do a.push(or()); while (eat(',')); need(')') } return FN[t.id](...a) }
      if (!OWN(vars, t.id) || typeof vars[t.id] !== 'number') throw new Error('متغير غير معرّف: ' + t.id); return vars[t.id] }
    throw new Error('رمز غير متوقع في: ' + src);
  };
  const mul = bin(prim, ['*', '/'], (o, a, b) => o === '*' ? a * b : a / b);
  const add = bin(mul, ['+', '-'], (o, a, b) => o === '+' ? a + b : a - b);
  const rel = bin(add, ['<', '<=', '>', '>='], (o, a, b) => +(o === '<' ? a < b : o === '<=' ? a <= b : o === '>' ? a > b : a >= b));
  const eq = bin(rel, ['==', '!='], (o, a, b) => +(o === '==' ? Math.abs(a - b) < 1e-9 : Math.abs(a - b) >= 1e-9));
  const and = bin(eq, ['&&'], (o, a, b) => +(a && b));
  const or = bin(and, ['||'], (o, a, b) => +(a || b));
  const v = or(); if (i < T.length) throw new Error('زيادة غير مفهومة في: ' + src); return v;
}

/* ── البيانات ── */
let DATA = { laws: {}, types: [], formulas: [] };
function load(d) { if (d && Array.isArray(d.formulas)) DATA = d; return DATA }
const all = () => DATA.formulas || [];
const active = () => all().filter(f => !f.status);
const get = id => all().find(f => f.id === id) || null;
const lawName = f => (DATA.laws || {})[f.law] || '';
const cite = f => f.article ? `المادة (${f.article}) من ${lawName(f)}` : lawName(f);

/* ── الحساب ── */
function compute(f, raw) {
  if (typeof f === 'string') f = get(f); if (!f) return { ok: false, error: 'معادلة غير معروفة' };
  if (f.status) return { ok: false, planned: true, status: f.status, error: f.needs || 'قيد البناء' };
  raw = raw || {}; const V = {}, warns = [], missing = [], usedDefaults = [];
  for (const p of f.inputs || []) {
    let v = num(raw[p.k]);
    if (v == null) { if (p.default != null) { v = +p.default; if (p.default_warn) { warns.push(p.default_warn); usedDefaults.push(p.k) } } else if (p.req) { missing.push(p.label); continue } else v = 0 }
    if (p.max != null && v > p.max) { warns.push(p.max_warn || `${p.label}: الحد الأقصى ${p.max}، فاعتُمد ${p.max}.`); v = p.max }
    if (p.min != null && v < p.min) { warns.push(`${p.label}: الحد الأدنى ${p.min}، فاعتُمد ${p.min}.`); v = p.min }
    V[p.k] = v;
  }
  if (missing.length) return { ok: false, missing, warns };
  const show = (tpl, fmts) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => k in V ? (k === 'frac' ? FRAC(V[k]) : fmt(V[k])) : '{' + k + '}');
  const steps = [];
  try {
    for (const s of f.steps || []) { V[s.k] = evaluate(s.expr, V); steps.push({ k: s.k, label: s.label, value: s.fmt === 'frac' ? FRAC(V[s.k]) : fmt(V[s.k]), raw: V[s.k], show: show(s.show, s.fmt), unit: s.unit || '', est: s.est || '' }) }
    const value = evaluate(f.result.expr, V);
    const notes = (f.notes || []).filter(n => { try { return !!evaluate(n.when, V) } catch (e) { return false } }).map(n => n.msg);
    return { ok: true, id: f.id, value: r2(value), label: f.result.label, show: show(f.result.show), formula: f.formula, steps, warns, notes, usedDefaults, vars: V, cite: cite(f), article: f.article, law: lawName(f) };
  } catch (e) { return { ok: false, error: e.message } }
}

/* ── التحقق من رقم النموذج ── */
function verify(f, raw, modelAmount, tolPct) {
  if (typeof f === 'string') f = get(f); const r = compute(f, raw);
  if (!r.ok) return { status: 'unknown', result: r };
  const m = num(modelAmount); if (m == null) return { status: 'unknown', result: r };
  const tol = Math.max(1, Math.abs(r.value) * (tolPct == null ? 1 : tolPct) / 100);
  if (Math.abs(m - r.value) <= tol) return { status: 'match', expected: r.value, model: m, result: r };
  return { status: 'mismatch', expected: r.value, model: m, result: r, msg: `النموذج أعطى رقماً مخالفاً للمعادلة (المادة ${f.article}). الرقم الصحيح هو ${fmt(r.value)}` + (r.usedDefaults.length ? ' (بقيم افتراضية؛ أدخل المعطيات لدقة النتيجة)' : '') + '.' };
}

/* ── ربط بند من رد النموذج بمعادلة: بالمادة والقانون أولاً ثم بالكلمات ── */
function matchItem(it) {
  const txt = [it.head, it.basis, it.formula, it.law, it.article && 'المادة ' + it.article].filter(Boolean).join(' ');
  let best = null, bs = 0;
  for (const f of active()) {
    const M = f.match || {}; let s = 0;
    const artHit = (M.articles || []).some(a => String(it.article || '').replace(/\D+$/, '') === a || new RegExp('(?:المادة|م)\\s*\\(?\\s*' + a + '(?!\\d)').test(txt));
    if (artHit) s += 2; if (artHit && M.law_hint && txt.includes(M.law_hint)) s += 1;
    for (const k of M.keywords || []) if (txt.includes(k)) s += 1;
    if ((M.strong || []).some(k => String(it.head || '').includes(k))) s = Math.max(s, 2);
    if (s > bs) { bs = s; best = f }
  }
  return bs >= 2 ? best : null;
}

const api = { evaluate, load, all, active, get, compute, verify, matchItem, cite, lawName, fmt, num, types: () => DATA.types || [], data: () => DATA };
if (typeof module === 'object' && module.exports) { try { load(require('./legal-formulas.json')) } catch (e) {} api.ready = Promise.resolve(DATA) }
else api.ready = (typeof fetch === 'function' ? fetch('legal-formulas.json', { cache: 'no-store' }).then(r => r.json()).then(load).catch(() => DATA) : Promise.resolve(DATA));
return api;
});
