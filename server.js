// خادم المِسْبار: يقدّم شاشة المكتب (بعد تسجيل الدخول) وبوابة الموكل (Flutter) وواجهة برمجية للرسائل والملفات
// التخزين في قاعدة SQLite مدمجة داخل مجلد data، مع مستخدمين وأدوار وسجل تدقيق متسلسل.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
/* النسخة: «المِسْبار الخاص» (بلا إنترنت) أو «المِسْبار المتصل». في الخاصة يُركَّب قاطع الاتصال الخارجي قبل تحميل أي مكتبة شبكية */
const ED = require('./lib/edition').load();
const OpinionX = require('./lib/opinion-expand.js'); /* «الرأي القانوني العام» في «اسأل مسبار» (16/11) */
const egressLog = [];
if (ED.offline) require('./lib/egress').install({ onBlock: x => { egressLog.push(x); try { audit({ action: 'egress.blocked', detail: x }) } catch (e) {} } });
/* مواد القاموس المثبَّتة مرتبة: مجموعة إصابة العمل أولاً (توجيه 2026-11-12 08:24)، ثم مواد بقية المجموعات بالتناوب حتى لا يستأثر قانون واحد بالسقف */
function pinRefs(text, issue) {
  let P = []; try { P = require('./lib/misbar-thesaurus.js').pins(String(text || ''), 'both', issue) } catch (e) { return [] }
  try { P = require('./lib/misbar-gate.js').filterRefs(text, P) } catch (e) { } /* جدول الفيتو (2026-11-12 11:13) */
  const TH0 = require('./lib/misbar-thesaurus.js'), first = P.filter(p => p.topic === TH0.WORK_TOPIC), rest = P.filter(p => p.topic !== TH0.WORK_TOPIC), out = [];
  const one = p => a => out.push({ source_id: 'M' + p.lawId, article: String(a), law: '' });
  for (const p of first) p.arts.forEach(one(p));
  for (let i = 0; rest.some(p => i < p.arts.length); i++) for (const p of rest) if (i < p.arts.length) one(p)(p.arts[i]);
  return out;
}
const OFFLINE_ERR = { error: 'محلي فقط', offline: true };
/* نسخة التجربة (2026-11-15): 5 تحليلات سحابية (أو trial_cloud في الترخيص)؛ كل اتصال بعقل المسبار يمر بالحدّ — lib/trial-quota.js */
function trialQ() { return trialQ._q || (trialQ._q = require('./lib/trial-quota').create({ kv: store.kv, plan: () => planInfo().plan, max: () => Number((((license.status() || {}).payload) || {}).trial_cloud) || 5 })) }
const MIZAN_OFF = 'الربط مع ميزان متوقف مؤقتاً. بياناتك السابقة من ميزان محفوظة وتعود عند تشغيل الربط.';
function mizanOn() { return store.kv.get('mizan_enabled') === '1' }
function aiConnect(u, o) { return trialQ().wrapConnect((a, b) => misbarAi.connect(a, b))(u, o) }
/* حارس نسخة الاختبار (أُضيف 2026-11-21 بعد حادثة ارتباط عرضي بالمنفذ 8080): هذه نسخة E:\MISBAR-TEST-2026-11-21 فقط، لا تطبيق الإنتاج ولا D:\misbar-core-project.
   ممنوع قطعياً أن تستمع هذه النسخة على أي منفذ غير 8083، حتى لو فشل تمرير متغير البيئة PORT عبر الصدفة (كما حدث فعلاً). لا تُزل هذا الحارس ولا ترفع الرقم المسموح دون إذن صريح جديد. */
const MQ_TEST_ALLOWED_PORT = 8183;
const _rawPort = process.env.PORT;
if (String(_rawPort || '') !== String(MQ_TEST_ALLOWED_PORT)) {
  console.error('[PORT-GUARD] رُفض الإقلاع: نسخة الاختبار E:\\MISBAR-TEST-2026-11-21 يجب أن تعمل فقط على PORT=' + MQ_TEST_ALLOWED_PORT + '. القيمة الممرَّرة: ' + JSON.stringify(_rawPort) + '. منفذ الإنتاج 8080 ممنوع لمسه من هذه النسخة قطعياً.');
  process.exit(1);
}
const PORT = MQ_TEST_ALLOWED_PORT, ROOT = __dirname;
const DATA = process.env.MQ_DATA || path.join(ROOT, 'data'), MEDIA = path.join(DATA, 'media'), PORTAL = path.join(ROOT, 'portal');
fs.mkdirSync(MEDIA, { recursive: true });

const SEED = require('./data.js');
const TrialDemo = require('./lib/trial-demo');
/* البيانات التجريبية (data.js) للعرض فقط: تُفعَّل بـ MQ_DEMO=1. التنصيب الحقيقي يبدأ مكتباً فارغاً بلا موكلين ولا قضايا ولا رسائل */
const DEMO = () => process.env.MQ_DEMO === '1';
const EMPTY = () => ({ clients: [], opponents: [], cases: [], hearings: [], deadlines: [], docs: [], mzLog: [] });
const Store = require('./lib/db'), Auth = require('./lib/auth'), Merge = require('./lib/merge'), Perms = require('./lib/perms'), Laws = require('./lib/laws'), AiDraft = require('./lib/ai-draft'), Apns = require('./lib/apns'), WebPush = require('./lib/webpush'), Tts = require('./lib/tts'), Legal = require('./lib/legal-pages'), Misbar = require('./lib/misbar'), MisbarAi = require('./lib/misbar-ai'), MisbarCase = require('./lib/misbar-case'), License = require('./lib/license'), Plan = require('./lib/plan'), Av = require('./lib/avatar'), http2 = require('http2');
const OFFICE = { name: 'مكتب الميثاق للمحاماة والاستشارات القانونية', lawyer: 'المحامي سامر عبد الله', city: 'نابلس', phone: '09-233-0000', hours: 'الأحد – الخميس · 8:30 – 16:00' };
const STATE_F = path.join(DATA, 'state.json'), MSG_F = path.join(DATA, 'messages.json');
const VAPID_F = path.join(DATA, 'vapid.json'), PUSH_F = path.join(DATA, 'push.json');

/* ── أدوات عامة ── */
const rid = () => crypto.randomBytes(6).toString('hex');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { return d } };
const save = (f, obj) => { const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(obj, null, 1)); fs.renameSync(t, f) };
const pad = n => String(n).padStart(2, '0');
const stamp = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const stampS = (d = new Date()) => stamp(d) + ':' + pad(d.getSeconds());

/* ── قاعدة البيانات + نقل البيانات القديمة (JSON) مرة واحدة ── */
const DATA_ID = crypto.createHash('sha256').update(path.resolve(DATA).toLowerCase()).digest('hex').slice(0, 16);
const restored = require('./lib/backup').applyPending(DATA);
const store = Store.open(DATA), auth = Auth.create(store);
if(!ED.offline){const U055=require('./lib/legislative-update-055.cjs');const check055=()=>{try{if(U055.cfg(store).scheduled)void U055.run(store,DATA).catch(()=>{})}catch(e){}};setTimeout(check055,30000).unref();setInterval(check055,5*60000).unref();}
/* قاعدة البيانات مربوطة بنسختها: «المِسْبار الخاص» لا يفتح بيانات مكتب متصل (ولا العكس) — يمنع أي خلط بين النسختين */
{ const owner = store.kv.get('edition'), stop = m => { if (process.versions.electron) throw new Error(m); console.error(m); process.exit(3) };
  if (owner && owner !== ED.id) stop(`مجلد البيانات ${DATA} يخص «${owner === 'private' ? 'المِسْبار الخاص' : 'المِسْبار المتصل'}» ولا يُفتح من «${ED.name}».`);
  if (!owner && ED.offline && auth.hasUsers()) stop(`مجلد البيانات ${DATA} لمكتب يعمل بـ«المِسْبار المتصل»؛ «المِسْبار الخاص» يبدأ بمجلد بيانات جديد خاص به.`);
  if (!owner) store.kv.set('edition', ED.id) }
const audit = (e) => { try { store.audit({ at: stampS(), ...e }) } catch (err) { console.error('[audit]', err.message) } };
/* مكتبة التشريعات: جدول خاص في قاعدة المكتب (لا تمر بالمزامنة لأن نصوصها كبيرة) */
const laws = Laws.createLaws({ all: (q, ...a) => store.raw.prepare(q).all(...a), run: (q, ...a) => { store.raw.prepare(q).run(...a) }, tx: store.tx },
  { randomId: () => 'L' + crypto.randomBytes(6).toString('hex'), now: stampS });
/* مِسْبار | Misbar AI: قاعدة التشريعات والقرارات (فلسطين، الأردن، مصر) محلياً للقراءة فقط؛ تعمل دون إنترنت */
const MISBAR_DB = process.env.MQ_LAWINDEX || path.join(DATA, 'mithaq-lawindex.db');
/* تصنيف أحكام التمييز الأردنية بحسب صلتها بالضفة (data/jo_ruling_class.json؛ في المثبّت بجانب قاعدة التشريعات) */
const JO_CLASS = (() => { for (const f of [process.env.MQ_JO_CLASS, path.join(path.dirname(MISBAR_DB), 'jo_ruling_class.json'), process.resourcesPath && path.join(process.resourcesPath, 'lawindex', 'jo_ruling_class.json'), path.join(ROOT, 'data', 'jo_ruling_class.json')].filter(Boolean)) { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { } } return null })();
const misbar = Misbar.createMisbar(Misbar.openFile(MISBAR_DB), { audit, joClass: JO_CLASS });
/* فهرس المواد — محرك الاسترجاع العام على كل التشريع الفلسطيني النافذ (طلب المستشار 2026-11-16 13:19): lib/article-index.js.
   قاعدة التشريعات تُقرأ فقط؛ الفهرس ملف جانبي في مجلد بيانات المكتب، يُبنى في الخلفية ويُعاد بناؤه حين تتغير القاعدة أو المخزن الموثّق */
const ArtIndex = require('./lib/article-index.js'), MAJALLA_ID = 11303;
/* 1.1.19: الرسم البياني القانوني — يُحمَّل بعد جهوزية فهرس المواد ليتحقق من مواد الأسهم */
const legalGraph = (() => { try { return require('./lib/legal-graph.js').create({ overlay: path.join(DATA, 'legal_graph.json'), article: (l, n) => (artIndex && artIndex.ready() ? artIndex.article(l, n) : undefined), verified: () => { try { return require('./lib/legal-verifier.js').loadStore() } catch (e) { return null } } }) } catch (e) { console.error('legal-graph', e.message); return null } })();
const artIndex = (() => { try { if (!fs.existsSync(MISBAR_DB)) return null; const { DatabaseSync } = require('node:sqlite');
  const fpOf = f => { try { const s = fs.statSync(f); return s.size + ':' + Math.round(s.mtimeMs) } catch (e) { return '' } };
  const ix = ArtIndex.create({ file: path.join(DATA, 'article-index.db'), split: b => require('./lib/misbar-makanz').splitArticles(b), getDoc: id => misbar.doc(id), officialSync: (id,m) => require('./lib/official-article-sync').articleMap(id,m), officialText: (id,no) => require('./lib/official-article-sync').get(id,no)?.text,
    fingerprint: () => fpOf(MISBAR_DB) + '|' + fpOf(path.join(ROOT, 'config', 'verified_statutes.json')),
    listLaws: () => { const ro = new DatabaseSync(MISBAR_DB, { readOnly: true }); try { return ro.prepare("SELECT id, title, status FROM docs WHERE kind='law' AND src='PS_LEGISLATION' AND length(body)>200").all() } finally { ro.close() } },
    log: m => { try { audit({ action: 'misbar.article_index', detail: { msg: m } }) } catch (e) { } } });
  return ix } catch (e) { return null } })();
/* فهرس الأحكام الفلسطينية (1.1.15): المحرك نفسه، صف لكل حكم بمنطوقه وأسبابه الأخيرة ثم مطلعه؛ النقض والعليا والدستورية أولاً. للاطلاع بجانب الرأي، لا سنداً له */
const rulIndex = (() => { try { if (!fs.existsSync(MISBAR_DB)) return null; const { DatabaseSync } = require('node:sqlite');
  const fpOf = f => { try { const s = fs.statSync(f); return s.size + ':' + Math.round(s.mtimeMs) } catch (e) { return '' } };
  return ArtIndex.create({ file: path.join(DATA, 'ruling-index.db'), fingerprint: () => 'R|' + fpOf(MISBAR_DB),
    listLaws: () => { const ro = new DatabaseSync(MISBAR_DB, { readOnly: true }); try { return ro.prepare("SELECT id, court, case_no, date FROM docs WHERE src='PS_JUDGMENT' AND kind='ruling' AND length(body)>400").all()
      .map(r => ({ id: r.id, status: '', primary: /نقض|العليا|دستوري/.test(r.court || '') ? 1 : 0, title: [r.court, r.case_no && 'رقم ' + r.case_no, r.date].filter(Boolean).join(' — ') })) } finally { ro.close() } },
    getDoc: async id => { const d = await misbar.docRaw(id); return d ? { title: '', body: d.body } : null },
    split: b => { const t = String(b || '').replace(/\s+/g, ' ').trim(); return new Map([[1, t.length > 7000 ? t.slice(-4500) + ' … ' + t.slice(0, 2500) : t]]) } }) } catch (e) { return null } })();
/* البحث الدلالي المحلي (1.1.15): نموذج bge-m3 بجانب المحرك المحلي (llm أو embed)، يُبنى فهرسه في الخلفية بعد فهرسي المواد والأحكام، ويُستأنف إن انقطع */
const semIndex = (() => { try {
  const dirs = [process.env.MQ_EMBED_DIR, path.join(process.env.LOCALAPPDATA || '', 'Misbar', 'embed'), path.join(process.env.LOCALAPPDATA || '', 'Misbar', 'llm'), path.join(process.env.ProgramData || '', 'Misbar', 'llm')].filter(Boolean);
  let model = '', server = ''; for (const d of dirs) { try { const f = fs.readdirSync(d).find(x => /bge-m3.*\.gguf$/i.test(x)); if (f && !model) model = path.join(d, f) } catch (e) { } try { if (!server && fs.existsSync(path.join(d, 'llama-server.exe'))) server = path.join(d, 'llama-server.exe') } catch (e) { } }
  if (!model || !server || !artIndex) return null;
  return require('./lib/semantic-index.js').create({ dir: DATA, model, server, kind: 'bge', rows: () => artIndex.rows(), fingerprint: () => JSON.stringify(artIndex.status().arts), threads: 4,
    log: m => { try { audit({ action: 'misbar.semantic_index', detail: { msg: m } }) } catch (e) { } } }) } catch (e) { return null } })();
setTimeout(async () => { try { if (artIndex) await artIndex.build() } catch (e) { } try { if (rulIndex) await rulIndex.build() } catch (e) { } try { if (semIndex) await semIndex.build() } catch (e) { } }, 4000);
process.on('exit', () => { try { semIndex && semIndex.stop() } catch (e) { } });
/* مخطِّط البحث: النموذج يقترح مسائل وألفاظ بحث تشريعية وأسماء قوانين مرجّحة (بعد حجب الأسماء) — لا يجيب؛ النص من القاعدة وحدها */
async function planSearch(q) { const key = dsKey(); if (!key) return [];
  let masked = String(q || '').slice(0, 4000); try { masked = require('./lib/misbar-pii').prepare({ facts: masked }).input.facts || masked } catch (e) { }
  const deadline = AbortSignal.timeout(4000);
  const r = await MisbarAi.callDeepSeek(key, { system: ArtIndex.PLAN_SYSTEM, user: 'السؤال:\n' + masked, maxTokens: 900, json: true }, (url, options) => fetch(url, { ...options, signal: deadline }));
  return ArtIndex.parsePlan(MisbarAi.jparse(r.text)) }
/* الاسترجاع العام: مسائل خطة البحث (كل مسألة في قوانينها المرجّحة ثم في التشريع كله) ثم السؤال بجمله واستعلامات مفاهيمه */
async function lawRetrieve(q, ox, cap, online, useSemantic = true) { if (!artIndex || !artIndex.ready()) return { arts: [], plan: [], ready: false };
  let plan = []; if (online) { try { plan = await planSearch(q) } catch (e) { plan = [] } }
  const groups = ArtIndex.groupsFor(String(q).slice(0, 4000), OpinionX.sentences(q, 4), (ox && ox.queries || []).slice(1), plan);
  /* الاسترجاع الهجين: إن كان الفهرس الدلالي جاهزاً يُضاف إلى كل مسألة ترتيبها بالمعنى (السؤال كاملاً ووصف المسألة) */
  if (useSemantic && semIndex && semIndex.ready()) { try { const qs = groups.map((g, i) => i === groups.length - 1 ? String(q).slice(0, 1500) : g.queries.map(x => x.q).join(' — '));
    const per = await Promise.all(qs.map(x => semIndex.search([x], 40).catch(() => []))); groups.forEach((g, i) => { g.semantic = per[i] }) } catch (e) { } }
  const arts = artIndex.searchGroups(groups, { cap });
  let rulings = []; try { if (rulIndex && rulIndex.ready()) rulings = rulIndex.searchGroups(groups.map(g => ({ queries: g.queries, hintLaws: [], take: 3 })), { cap: 5, perLaw: 1 })
    .map(r => ({ id: r.law, title: r.law_name, excerpt: ArtIndex.bestWindow(r.text, [q].concat(plan.map(i => i.terms.join(' '))).join(' '), 650) })) } catch (e) { rulings = [] }
  try { audit({ action: 'misbar.law_retrieve', detail: { issues: plan.length, arts: arts.length, laws: [...new Set(arts.map(a => a.law))].length } }) } catch (e) { }
  return { arts, plan, rulings, ready: true } }
/* قاعدة المبادئ (1.1.16، اعتماد المستشار 13:38): القواعد الكلية من مجلة الأحكام العدلية وحدها — المواد 2 إلى 100 والمادة 356 — بنصها الحرفي من القاعدة، الأقرب إلى المسألة.
   دالة واحدة للرأي القانوني ومختبر الحجة ومحاكي القاضي (1.1.17) */
function majallaMaxims(q, plan, n) { try { if (!artIndex || !artIndex.ready()) return [];
  const mq = [{ q: String(q || '').slice(0, 4000), w: 1 }].concat((plan || []).map(i => ({ q: [i.issue].concat(i.terms).join(' '), w: 1.2 })));
  const cand = artIndex.search(mq, { cap: 60, perLaw: 60, onlyLaws: new Set([MAJALLA_ID]) }).filter(a => (a.article >= 2 && a.article <= 100) || a.article === 356);
  return cand.filter(a => a.score >= 0.5 * (cand[0] ? cand[0].score : 0)).slice(0, n || 3).map(a => ({ source_id: a.law, article: a.article, law: a.law_name, maxim: true })) } catch (e) { return [] } }
/* 1.1.18 (اعتماد المستشار 2026-11-16 15:29): مواد المحرك العام مجمّعة بتشريعاتها بصيغة مراجع التقرير الطويل — بالتناوب بين المثبتة بالمفاهيم والمسترجعة،
   حتى n تشريعات، ولكل تشريع حتى ست مواد بنصها من الفهرس */
function generalAnchors(pins, arts, n) { const by = new Map(), order = [];
  const add = (law, no, title, text) => { law = Number(String(law).replace(/\D/g, '')); no = Number(String(no).replace(/\D/g, '')); if (!law || !no) return;
    if (!by.has(law)) { if (order.length >= n) return; order.push(law); by.set(law, { title: '', items: [] }) } const g = by.get(law); if (g.items.length >= 6 || g.items.some(x => x.no === no)) return;
    if (!text && artIndex && artIndex.ready()) { const r = artIndex.article(law, no); if (r) { text = r.text; title = title || r.law_name } } if (!text) return; g.title = g.title || title || ''; g.items.push({ no, text }) };
  const P = pins || [], A = arts || [];
  for (let i = 0; i < Math.max(P.length, A.length); i++) { if (P[i]) add(P[i].source_id, P[i].article, '', ''); if (A[i]) add(A[i].law, A[i].article, A[i].law_name, A[i].text) }
  return order.filter(law => by.get(law).items.length).map(law => { const g = by.get(law); return { ref: 'M' + law, id: law, src: 'PS_LEGISLATION', source: 'تشريع فلسطيني', primary: true, title: g.title, status: '',
    excerpt: g.items.map(x => 'المادة (' + x.no + '): ' + String(x.text).slice(0, 700)).join('\n'), articles: g.items.map(x => x.no), general: true } }) }
/* شبكة الاستشهاد: مادة ↔ أحكام (فهرس جانبي يُبنى في الخلفية) */
const citelinks = (() => { try { const c = require('./lib/misbar-citelinks.js').create({ srcFile: MISBAR_DB, dataDir: DATA, misbar, local: require('./lib/misbar-local.js'), log: m => console.log(m) }); setTimeout(() => { c.ensure().catch(e => console.error('citelinks', e.message)) }, 4000); return c } catch (e) { console.error('citelinks', e.message); return null } })();
/* المرجعيات الثابتة (توجيه المستشار 2026-11-12 10:29): سجل جانبي فوق شبكة الاستشهاد؛ قراءة فقط من قاعدة التشريعات */
const masterCites = (() => { try { return citelinks ? require('./lib/master-citations.js').create({ dataDir: DATA, citelinks, misbar, local: require('./lib/misbar-local.js'), temporal: require('./lib/temporal-linker.js'), log: m => console.log(m) }) : null } catch (e) { console.error('master-citations', e.message); return null } })();
/* قاموس المرادفات القانونية (legal_synonyms في mithaq-synonyms.db): بذور موثّقة + استخراج آلي + إضافات المسؤول */
const thesaurus = (() => { try { return require('./lib/misbar-thesaurus.js').init({ dataDir: DATA, log: m => console.log(m) }) } catch (e) { console.error('synonyms', e.message); return null } })();
const { lawSearch, rulingSearch: misbarRulings } = Misbar.adapters(misbar); /* الصياغة والمساعد يستشهدان من القاعدة نفسها */
/* بلا مفتاح محلي: ترخيص المكتب (إن شمل عقل المسبار) يُستعمل عبر خادم المورّد الوسيط، فلا تُوضع مفاتيح المورّد في نسخ المكاتب */
let gwCache = { at: 0, v: '' };
function gwToken() {
  if (Date.now() - gwCache.at < 60e3) return gwCache.v;
  let v = ''; try { const code = fs.readFileSync(path.join(DATA, 'license.key'), 'utf8').trim(); const fp = License.fingerprint(); const r = License.verify(code, { fp }); if (r.ok && Number(r.payload.ai) > 0 && r.payload.slug) v = 'mqgw:' + fp + ':' + code.replace(/\s+/g, '') } catch (e) {}
  gwCache = { at: Date.now(), v }; return v;
}
/* أسرار المزوّدين مشفّرة على القرص (AES-256-GCM)، والمفتاح مشتق من بصمة الجهاز؛ لا تُعاد للمتصفح أبداً */
let SECK = null;
/* مفتاح التشفير: عشوائي يُولَّد مرة واحدة في ملف مستقل (لا يعتمد على بصمة الجهاز التي قد تتغير بتغيّر ترتيب بطاقات الشبكة) */
const secKey = () => { if (SECK) return SECK; const f = path.join(DATA, 'secret.key'); try { const b = fs.readFileSync(f); if (b.length === 32) return (SECK = b) } catch (e) { } const b = crypto.randomBytes(32); fs.writeFileSync(f, b, { mode: 0o600 }); return (SECK = b) };
function secPut(name, v) { v = String(v || '').trim(); if (!v) return store.kv.set(name, null); const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', secKey(), iv); const enc = Buffer.concat([c.update(v, 'utf8'), c.final()]); store.kv.set(name, 'enc1:' + Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64')) }
function secGet(name) { const v = store.kv.get(name); if (!v) return ''; if (!String(v).startsWith('enc1:')) return String(v); try { const b = Buffer.from(String(v).slice(5), 'base64'), d = crypto.createDecipheriv('aes-256-gcm', secKey(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8') } catch (e) { return '' } }
try { for (const n of ['ai_key', 'deepseek_key', 'gemini_key']) { const v = store.kv.get(n); if (v && !String(v).startsWith('enc1:')) secPut(n, v) } } catch (e) { console.error('secret migrate', e.message) }
const keySrc = (name, env) => store.kv.get(name) ? 'office' : process.env[env] ? 'env' : gwToken() ? 'gateway' : '';
const aiKey = () => secGet('ai_key') || process.env.ANTHROPIC_API_KEY || (ED.offline?'':gwToken());
const dsKey = () => secGet('deepseek_key') || process.env.DEEPSEEK_API_KEY || (ED.offline?'':gwToken());
/* Gemini كالباقين: مفتاح المكتب إن ضُبط، وإلا البوابة بترخيص المكتب (المفتاح الحقيقي في أسرار السحابة لدى المورّد) */
const gmKey = () => secGet('gemini_key') || process.env.GEMINI_API_KEY || (ED.offline?'':gwToken());
const hujjaKey = () => secGet('hujja_openai_key');
const hujjaSettings=()=>ED.offline?{one:true,two:!!hujjaKey(),mode:'dual'}:require('./lib/hujja-provider').settings(store.kv.get('hujja_settings')||{});
const hujjaStatus=()=>({...hujjaSettings(),oneConfigured:!!(aiKey()||dsKey()||gmKey()),twoConfigured:!!hujjaKey(),privacy:store.kv.get('ai_privacy')==='1'});
/* مختبر تحليل المسبار: DeepSeek أو Claude، مراجعه من القاعدة المحلية فقط */
/* نموذج DeepSeek («مسبار 3»): من الإعدادات، ثم متغير البيئة، ثم الافتراضي deepseek-flash */
/* Shared opt-in research policy: no change to edition, portal, license, or ordinary local engines. */
const HybridNet=require('./lib/egress');
const hybridOn=()=>store.kv.get('hybrid_research_enabled')==='1';
const hybridKeys=()=>{const s=hujjaSettings();return {deepseek:s.one?(secGet('deepseek_key')||process.env.DEEPSEEK_API_KEY||''):'',claude:s.one?(secGet('ai_key')||process.env.ANTHROPIC_API_KEY||''):'',openai:s.two?(hujjaKey()||process.env.OPENAI_API_KEY||''):'',gemini:secGet('gemini_key')||process.env.GEMINI_API_KEY||''}};
const hybridProvider=()=>{const keys=hybridKeys(),pref=ED.offline?'':String(store.kv.get('ai_provider')||''),s=hujjaSettings(),order=Object.hasOwn(keys,pref)?[pref,...Object.keys(keys)]:s.mode==='secondary'?['openai','deepseek','claude','gemini']:['deepseek','gemini','openai','claude'];const provider=order.find(x=>keys[x]&&!String(keys[x]).startsWith('mqgw:'));return provider?{provider,key:keys[provider]}:null};
const hybridFactsOn=()=>hybridOn();
const hybridFire=()=>require('./lib/firecrawl-bridge-8083.cjs').create(DATA);
const hybridPolicy=()=>{const enabled=hybridOn();let fire=false;if(enabled)try{fire=hybridFire().configured()}catch{};return {enabled,llm:enabled&&!!hybridProvider(),fire,expanded:hybridFactsOn()&&!!hybridProvider()}};
const providerHosts={deepseek:'api.deepseek.com',claude:'api.anthropic.com',openai:'api.openai.com',gemini:'generativelanguage.googleapis.com'};
const DraftGuardKeyStore=require('./lib/draft-guard-key-store');
const DraftGuardProvider=require('./lib/draft-guard-provider');
const draftGuardKeyStore=DraftGuardKeyStore.create(DATA);
const draftGuardDevOnline=()=>PORT===8183&&String(process.env.ED_OFFLINE||'').toLowerCase()==='false';
const draftGuardOffline=()=>!draftGuardDevOnline()&&(ED.offline||/^(?:true|1)$/i.test(String(process.env.ED_OFFLINE||'')));
const draftGuardEnabled=()=>!draftGuardOffline()&&(draftGuardDevOnline()||(hybridOn()&&hybridFactsOn()));
const draftGuardProvider=()=>draftGuardKeyStore.read()||hybridProvider();
function draftGuardProviderStatus(me){
  const saved=draftGuardKeyStore.read();
  const selected=saved||hybridProvider();
  const offline=draftGuardOffline();
  return {ok:true,saved:!!saved,configured:!!selected,provider:selected?.provider||null,offline,
    expanded:draftGuardEnabled()&&!!selected,canManage:me.role==='admin',legalApproval:false};
}
let hybridActive=0;
async function boundedResearch(fn,enabled=hybridOn){if(!enabled()||hybridActive>=3)throw Error('HYBRID_UNAVAILABLE');hybridActive++;try{return await fn()}finally{hybridActive--}}
function parseProviderReply(value){if(value&&typeof value==='object'&&!Array.isArray(value))return value;const raw=typeof value==='string'?value.trim():'';if(!raw)return null;const clean=raw.replace(/^\s*\x60{3}(?:json|markdown|text)?\s*/i,'').replace(/\s*\x60{3}\s*$/,'').trim();if(!clean)return null;const valid=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length>0;for(const candidate of [clean,...Array.from(clean.matchAll(/\x60{3}(?:json)?\s*([\s\S]*?)\x60{3}/gi),m=>m[1]),clean.slice(clean.indexOf('{'),clean.lastIndexOf('}')+1)]){if(!candidate)continue;try{const x=JSON.parse(candidate);if(valid(x))return x}catch{}try{const x=MisbarAi.jparse(candidate);if(valid(x))return x}catch{}}return {text:raw,rawFallback:true}} async function hybridAgent(params,signal,overrideProvider,enabled=hybridOn){const p=overrideProvider||hybridProvider();if(!p)throw Error('PROVIDER_NOT_CONFIGURED');return boundedResearch(()=>HybridNet.runResearch([providerHosts[p.provider]],enabled,async()=>{const fetcher=(url,opts={})=>{if(!enabled()||signal?.aborted)throw Error('HYBRID_DISABLED');const u=new URL(url);if(u.hostname!==providerHosts[p.provider]||u.protocol!=='https:'||u.username||u.password||u.port)throw Error('DESTINATION_DENIED');return fetch(url,{...opts,redirect:'error',signal:signal?AbortSignal.any([signal,opts.signal||signal]):opts.signal})};const arg={...params,json:true,maxTokens:Math.max(128,Math.min(8192,Number(params.maxTokens)||1600))};const r=p.provider==='openai'?await require('./lib/hujja-provider').callOpenAI(p.key,arg,fetcher,process.env.MQ_HUJJA_OPENAI_MODEL||'gpt-4.1'):p.provider==='gemini'?await MisbarAi.callGemini(p.key,arg,fetcher,process.env.MQ_GEMINI_MODEL||undefined):p.provider==='claude'?await MisbarAi.callClaude(p.key,arg,fetcher):await MisbarAi.callDeepSeek(p.key,arg,fetcher,dsModelNow());const data=parseProviderReply(r.text);if(!data)throw Error('INVALID_RESPONSE');return data}),enabled)}
let hujjaStrategy;
const hybridEvidence=(id,signal)=>boundedResearch(()=>HybridNet.runResearch(['api.firecrawl.dev'],hybridOn,()=>hybridFire().runEvidence(id,signal)));
const hybridAutoOptions={policy:hybridPolicy,agent:hybridAgent,fire:hybridEvidence,cacheDir:path.join(DATA,'hybrid-research-cache')};
// Manual Mizan research: same local provider resolver as automatic expansion.
// Called only by the authenticated, local, AI-permission-checked Mizan mount.
function mizanQuestionStatus(){const p=hybridProvider(),on=hybridOn();return {configured:on&&!!p,provider:on&&p?p.provider:null,keysPresent:!!p,reason:!on?'HYBRID_DISABLED':!p?'PROVIDER_NOT_CONFIGURED':null,legalApproval:false};}
async function mizanQuestionTransport(payload){
 if(!mizanQuestionStatus().configured)throw Error('PROVIDER_NOT_READY');
 const question=typeof payload?.question==='string'?payload.question.trim():'';
 if(question.length<8||question.length>6000)throw Error('INVALID_QUESTION');
 const pii=require('./lib/misbar-pii'),masked=pii.prepare({question}).input.question;
 const signal=AbortSignal.timeout(95000);
 const result=await hybridAgent({system:'أنت مساعد بحث قانوني في الضفة الغربية. أعد JSON فقط بالشكل {"answer":"..."} باللغة العربية. الوقائع والمفاهيم المدخلة ادعاءات ومرشحات وليست حقائق ثابتة. قدم تكييفاً مرشحاً وعناصر إثبات ودفوعاً وأسئلة استيضاح. لا تخترع مادة أو حكماً أو حالة سريان. لا تطلب بيانات شخصية. لا تدع اعتماداً قانونياً.',user:masked,maxTokens:3200},signal);
 if(result?.rawFallback&&typeof result.text==='string')result.answer=result.text; if(typeof result?.answer!=='string'||!result.answer.trim())throw Error('INVALID_ANSWER');
 return {answer:result.answer};
}

const dsModelNow = () => String(store.kv.get('ai_ds_model') || process.env.MQ_DEEPSEEK_MODEL || MisbarAi.DS_MODEL).trim();
MisbarAi.setDsModel(dsModelNow);
const misbarContract = require('./lib/misbar-contract').createContractor({ keys: { anthropic: aiKey, gemini: gmKey }, audit, models: { anthropic: process.env.MQ_CLAUDE_MODEL, gemini: process.env.MQ_GEMINI_MODEL } });
const misbarStt = require('./lib/misbar-stt').createTranscriber({ keys: { gemini: gmKey }, audit, models: { gemini: process.env.MQ_GEMINI_MODEL } });
const misbarCass = (() => { try { return require('./lib/misbar-cassation').createCassation({ misbar, splitArticles: require('./lib/misbar-makanz').splitArticles, citelinks, connect: aiConnect, audit }) } catch (e) { console.error('misbar-cassation', e.message); return null } })(); const misbarLB = (() => { try { return require('./lib/misbar-lawbundle').createLawBundle({ misbar, splitArticles: require('./lib/misbar-makanz').splitArticles }) } catch (e) { console.error('misbar-lawbundle', e.message); return null } })(); const misbarJM = (() => { try { return require('./lib/misbar-judgememo').createJudgeMemo({ misbar, splitArticles: require('./lib/misbar-makanz').splitArticles, connect: aiConnect, audit }) } catch (e) { console.error('misbar-judgememo', e.message); return null } })(); const misbarMakanz = (() => { try { return require('./lib/misbar-makanz').createMakanz({ misbar, master: masterCites, connect: aiConnect, arts: require('./lib/misbar-articles.js').createArticles({ misbar }), audit, sem: () => misbarSem, citelinks, toolsEnabled: () => store.kv.get('ai_tools') !== '0', localPleading: (x) => localPleading(x), localAnalytics: (x) => localPythonAnalytics(x), dataDir: DATA, suggestLaws: (n, k) => (artIndex && artIndex.ready() ? artIndex.suggestLaws(n, k) : []), graph: legalGraph }) } catch (e) { console.error('makanz', e.message); return { handle: async () => ({ status: 503, body: { error: 'مكنز عدالة غير متاح: ' + e.message } }) } } })();
const misbarAi = MisbarAi.createAnalyzer({ misbar, fetchImpl: (url,opts) => { const host=new URL(url).hostname; return HybridNet.runResearch([host],hybridOn,()=>fetch(url,opts)); }, keys: { deepseek: dsKey, anthropic: aiKey, gemini: gmKey, openai: hujjaKey, hujja: hujjaSettings, provider: () => ED.offline ? '' : (store.kv.get('ai_provider') || ''), privacy: () => !hybridOn() && store.kv.get('ai_privacy') === '1' }, audit, models: { get deepseek() { return dsModelNow() }, anthropic: process.env.MQ_AI_MODEL, gemini: process.env.MQ_GEMINI_MODEL }, cache: (() => { try { return require('./lib/misbar-cache').createCache(path.join(DATA, 'ai-cache.db')) } catch (e) { return undefined } })() });
/* البحث الدلالي على الجهاز (اختياري): مجلد misbar-sem بجانب القاعدة، أو المضمَّن في المثبّت؛ بلا إنترنت، ويتعطّل بصمت إن غاب */
const SEM_DIR = [process.env.MQ_LAWSEM, path.join(path.dirname(MISBAR_DB), 'misbar-sem'), path.join(process.resourcesPath || '', 'lawsem')].find(d => d && fs.existsSync(path.join(d, 'lawsem.json')));
const misbarSem = SEM_DIR ? require('./lib/misbar-sem').createSem({ dir: SEM_DIR, log: m => console.log(m) }) : null;
console.log('[misbar-sem]', SEM_DIR || 'لا مجلد', misbarSem ? JSON.stringify(misbarSem.info()) : 'معطّل', 'lib:', process.env.MQ_SEM_LIB ? 'env' : 'local');
const caseDocs = require('./lib/case-documents').create({ store });
const opinionLib = require('./lib/opinion-library').create({ db: store.raw }); /* «مكتبة الآراء القانونية» (16/11) */
const LocalBrain = require('./lib/local-brain');
const LocalStats = require('./lib/local-stats');
const LocalSimilar = require('./lib/local-similar');
setTimeout(() => { try { LocalSimilar.warm() } catch (e) {} }, 30000);
const misbarLocal = require('./lib/misbar-local').createLocal({ misbar, kv: store.kv, sem: misbarSem }); if (misbarAi.setLocal) misbarAi.setLocal(misbarLocal);
const caseBrain = MisbarCase.createCaseBrain({ kv: store.kv, state: () => cur(), courts: () => allCourts(), analyzer: Object.assign(Object.create(misbarAi), { connect: aiConnect }), system: MisbarAi.SYSTEM, norm: Misbar.norm, audit, match: require('./mizan/match').match, getDoc: id => misbar.doc(id), articleIndex: () => artIndex, hujjaStatus });
const labTemplates = require('./lib/hujja-lab-templates').createLabTemplates({ analyzer: Object.assign(Object.create(misbarAi), { connect: aiConnect }), system: MisbarAi.SYSTEM, norm: Misbar.norm, getDoc: id => misbar.doc(id), articleIndex: () => artIndex, hujjaStatus });
/* الصياغة والمساعد: إن تعذّر Claude يُكمل تلقائياً بجيميني أو ديب سيك */
AiDraft.setFallback({ keys: { gemini: gmKey, deepseek: dsKey }, callGemini: MisbarAi.callGemini, callDeepSeek: MisbarAi.callDeepSeek, jparse: MisbarAi.jparse });
const drafter = AiDraft.createDrafter({ audit, getKey: aiKey, laws, lawSearch, rulingSearch: misbarRulings, model: process.env.MQ_AI_MODEL });
const extractor = AiDraft.createExtractor({ audit, getKey: aiKey, model: process.env.MQ_AI_MODEL });
const transcriber0 = AiDraft.createTranscriber({ audit, getKey: aiKey, model: process.env.MQ_AI_MODEL });
const calcExtract = AiDraft.createCalcExtractor({ audit, getKey: aiKey, model: process.env.MQ_AI_MODEL });
const rulingExtract = AiDraft.createRulingExtractor({ audit, getKey: aiKey, model: process.env.MQ_AI_MODEL });
/* تحليل أثر التشريع: نصوص حرفية من القاعدة وجدول ربط التعديلات، بلا نموذج ولا إنترنت */
const misbarImpact = (() => { try { return require('./lib/misbar-impact').createImpact({ misbar, splitArticles: require('./lib/misbar-local').splitArticles }) } catch (e) { console.error('misbar-impact', e.message); return null } })();
/* خريطة الاجتهاد القضائي: من فهرس الاستشهاد المحلي، والمبادئ المصرّح بها حرفياً؛ بلا نموذج */
const misbarCaseLaw = (() => { try { return citelinks ? require('./lib/misbar-caselaw').createCaseLaw({ misbar, citelinks, splitArticles: require('./lib/misbar-local').splitArticles }) : null } catch (e) { console.error('misbar-caselaw', e.message); return null } })();
const misbarTools = (() => { try { return require('./lib/misbar-tools').createTools({ connect: aiConnect, audit }) } catch (e) { console.error('misbar-tools', e.message); return null } })();
const assistant = AiDraft.createAssistant({ audit, getKey: aiKey, laws, lawSearch, rulingSearch: misbarRulings, model: process.env.MQ_AI_MODEL });
(function migrate() {
  if (store.kv.get('migrated_v1')) return;
  const st = readJSON(STATE_F, null); let ms = readJSON(MSG_F, null);
  if (!ms) { ms = []; if (DEMO()) for (const [c, list] of Object.entries(SEED.messages)) list.forEach(m => ms.push({ id: rid(), client: c, from: m.f === 'them' ? 'client' : 'lawyer', type: 'text', text: m.t, ch: m.ch, at: m.at, read: !m.unread, seen: true })) }
  store.tx(() => { if (st) store.saveState(null, st, 'migration', stampS()); ms.forEach(store.putMessage); store.kv.set('migrated_v1', true) });
  for (const f of [STATE_F, MSG_F]) if (fs.existsSync(f)) fs.renameSync(f, f + '.migrated-backup');
  audit({ action: 'system.migrate', detail: { state: !!st, records: st ? Store.COLL.reduce((n, c) => n + ((st[c] || []).length), 0) : 0, messages: ms.length } });
  console.log('نُقلت البيانات إلى قاعدة البيانات mithaq.db');
})();
/* إصلاح لمرة واحدة: سجلات بلا معرّف (المهل) لم تُنقل في الإصدار الأول من النقل */
(function repairNoId() {
  if (store.kv.get('repair_noid_v1')) return;
  const bak = readJSON(STATE_F + '.migrated-backup', null), cur0 = store.loadState();
  if (bak && cur0) {
    const next = JSON.parse(JSON.stringify(cur0)); let added = 0;
    for (const k of Store.COLL) {
      const have = new Set((next[k] || []).map(x => JSON.stringify({ ...x, id: undefined })));
      for (const x of bak[k] || []) if (x.id == null && !have.has(JSON.stringify({ ...x, id: undefined }))) { (next[k] = next[k] || []).push({ ...x }); added++ }
    }
    if (added) { store.saveState(cur0, next, 'system', stampS()); audit({ action: 'system.repair', detail: { records: added, note: 'سجلات بلا معرّف (المهل)' } }) }
  }
  store.kv.set('repair_noid_v1', true);
})();
let state = store.loadState();
const msgs = store.loadMessages();
const settings = () => ({ edition: 'office', officeName: OFFICE.name, lawyerName: OFFICE.lawyer, city: OFFICE.city, phone: OFFICE.phone, hours: OFFICE.hours, ...store.kv.get('settings', {}), logo: store.kv.get('office_logo', '') || '' });
/* بيانات المكتب كما تظهر للموكلين: من الإعدادات */
const officeInfo = () => { const s = settings(); return { name: s.officeName, lawyer: s.lawyerName, city: s.city, phone: s.phone, hours: s.hours } };

/* مدد الطعن: جدول قابل للتعديل من مدير النظام. القيم الافتراضية متحقق منها من أحكام منشورة إلا ما عُلّم verified:false */
const DEFAULT_RULES = [
  { id: 'civ-appeal', name: 'استئناف حكم حقوقي', nature: 'civil', to: 'استئناف', from: ['صلح', 'بداية'], urgent: false, days: 30, start: 'judgment', ref: 'م205/1 وم193 من قانون أصول المحاكمات المدنية والتجارية رقم 2 لسنة 2001', verified: true },
  { id: 'civ-appeal-urgent', name: 'استئناف في المواد المستعجلة', nature: 'civil', to: 'استئناف', from: ['صلح', 'بداية'], urgent: true, days: 15, start: 'judgment', ref: 'م205/2 من قانون أصول المحاكمات المدنية والتجارية', verified: true },
  { id: 'civ-cassation', name: 'نقض حكم حقوقي', nature: 'civil', to: 'نقض', from: ['استئناف'], urgent: false, days: 40, start: 'judgment', ref: 'م227 وم193/1 من قانون أصول المحاكمات المدنية والتجارية', verified: true },
  { id: 'crim-appeal', name: 'استئناف حكم جزائي', nature: 'criminal', to: 'استئناف', from: ['صلح', 'بداية'], urgent: false, days: 15, start: 'judgment', ref: 'م328 من قانون الإجراءات الجزائية رقم 3 لسنة 2001 المعدلة بالقرار بقانون 17 لسنة 2014', verified: true },
  { id: 'crim-cassation', name: 'نقض حكم جزائي', nature: 'criminal', to: 'نقض', from: ['استئناف'], urgent: false, days: 40, start: 'judgment', ref: 'قانون الإجراءات الجزائية رقم 3 لسنة 2001 (يحتاج تأكيد المادة والمدة)', verified: false },
];
const rules = () => { const saved = store.kv.get('appeal_rules', {}); return DEFAULT_RULES.map(r => ({ ...r, ...(saved[r.id] || {}) })) };

/* ── إشعارات الدفع (Web Push) ── */
let webpush = null;
if (ED.features.push) try { webpush = require('web-push') } catch (e) { console.log('تنبيه: مكتبة web-push غير مثبتة.') }
let vapid = readJSON(VAPID_F, null), pushSubs = readJSON(PUSH_F, {});
if (webpush) { if (!vapid) { vapid = webpush.generateVAPIDKeys(); save(VAPID_F, vapid) } webpush.setVapidDetails('mailto:office@mithaq.ps', vapid.publicKey, vapid.privateKey) }
/* إشعارات آيفون (APNs): الأجهزة في مخزن المكتب، والمفتاح .p8 لا يُعاد للمتصفح */
const apnsCfg = () => store.kv.get('apns_cfg') || null, apnsDevs = () => store.kv.get('apns_devices') || {};
const h2s = {};
function h2Send({ host, path: pth, headers, body }) {
  return new Promise(resolve => {
    let s = h2s[host];
    if (!s || s.closed || s.destroyed) { s = h2s[host] = http2.connect('https://' + host); s.on('error', () => { delete h2s[host] }); s.on('close', () => { delete h2s[host] }); s.setTimeout(10 * 60000, () => s.close()); s.unref() }
    let st = 0, d = '', done = false; const fin = v => { if (!done) { done = true; resolve(v) } };
    const r = s.request({ ':method': 'POST', ':path': pth, ...headers });
    r.setEncoding('utf8'); r.on('response', h => { st = h[':status'] }); r.on('data', x => { d += x }); r.on('end', () => fin({ status: st, body: d })); r.on('error', e => fin({ status: 0, body: String(e.message) }));
    r.setTimeout(15000, () => { r.close(); fin({ status: 0, body: 'timeout' }) });
    r.end(body);
  });
}
let tts = null;
const apns = Apns.createApns({ getCfg: async () => apnsCfg(), transport: h2Send, subtle: crypto.webcrypto.subtle });
async function apnsTo(client, payload) {
  const list = apnsDevs()[client] || [], out = [];
  for (const d of list) { const r = await apns.send(d, payload); out.push(r); if (r.gone) { store.kv.set('apns_devices', Apns.dropDevice(apnsDevs(), d.token)); broadcast('push', pushCount()) } }
  return out;
}
const pushCount = () => { const o = Object.fromEntries(Object.entries(pushSubs).map(([k, v]) => [k, v.length])); for (const [k, v] of Object.entries(apnsDevs())) o[k] = (o[k] || 0) + v.length; return o };
function preview(m) {
  if (m.type === 'voice') return 'رسالة صوتية (' + Math.floor((m.dur || 0) / 60) + ':' + String(Math.round(m.dur || 0) % 60).padStart(2, '0') + ')';
  if (m.type === 'image') return 'أرسل لك صورة' + (m.text ? ': ' + m.text : '');
  if (m.type === 'file') return 'أرسل لك مستنداً: ' + (m.name || '');
  return String(m.text || '').slice(0, 160);
}
function pushTo(client, payload) {
  apnsTo(client, payload).catch(() => {});
  if (!webpush) return;
  (pushSubs[client] || []).forEach(s => webpush.sendNotification(s, JSON.stringify(payload), { TTL: 86400, urgency: 'high' })
    .catch(err => { if (err.statusCode === 404 || err.statusCode === 410) { pushSubs[client] = (pushSubs[client] || []).filter(x => x.endpoint !== s.endpoint); save(PUSH_F, pushSubs); broadcast('push', pushCount()) } }));
}

/* ── الربط مع ميزان ── */
const vault = require('./mizan/vault'), { match: mzMatch } = require('./mizan/match'), { spawn } = require('child_process');
const MZ_STATUS_F = path.join(DATA, 'mizan', 'status.json');
let mz = readJSON(MZ_STATUS_F, {}), mzRun = null;
function mzStatus() {
  const i = vault.info();
  return { configured: !!i, cred: i && { user: i.user.replace(/.(?=.{3})/g, '•'), savedAt: i.savedAt, method: i.method }, running: !!mzRun, last: mz.last || null, captures: mz.captures || 0 };
}
const mask = u => String(u || '').replace(/.(?=.{3})/g, '•');
function mzClient(id) { const i = vault.infoClient(id), st = (mz.clients || {})[id] || {}; return { configured: !!i, cred: i && { user: mask(i.user), savedAt: i.savedAt, method: i.method, consent: i.consent }, last: st.last || null, captures: st.captures || 0, running: !!mzRun } }
function mzStart(mode, show, client, x = {}) {
  if (mzRun) return false;
  const args = [path.join(ROOT, 'mizan', 'connector.js'), mode]; if (show) args.push('--show'); if (client) args.push('--client', client); if (x.caseId) args.push('--case', x.caseId);
  const ch = spawn(process.execPath, args, { cwd: ROOT, windowsHide: true, env: { ...process.env, ...(x.env || {}), ...(process.versions.electron ? { ELECTRON_RUN_AS_NODE: '1' } : {}) } }); mzRun = ch; let buf = '', done = false;
  broadcast('mizan', { stage: 'start', msg: mode === 'capture' ? 'بدء قراءة صفحات القضايا من ميزان…' : mode === 'docs' ? 'بدء سحب أوراق القضية من ميزان…' : 'بدء تجربة الدخول إلى ميزان…', ...(x.k ? { k: x.k } : {}) });
  ch.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1);
    try { const o = JSON.parse(line); if (x.k) o.k = x.k; if (o.stage === 'docs-ready' && x.onDocs) { try { Object.assign(o, x.onDocs(o) || {}) } catch (e) { o.importError = String(e && e.message || e).slice(0, 200) } } if (o.done) { done = true; const r = { ok: o.ok, mode, at: stamp(), error: o.error || null }; if (client) { mz.clients = mz.clients || {}; mz.clients[client] = { ...(mz.clients[client] || {}), last: r, captures: ((mz.clients[client] || {}).captures || 0) + (o.ok && mode === 'capture' ? 1 : 0) } } else { mz.last = r; if (o.ok && mode === 'capture') mz.captures = (mz.captures || 0) + 1 } save(MZ_STATUS_F, mz); audit({ action: 'mizan.result', entity: client ? 'clients' : undefined, entity_id: client || undefined, detail: { mode, ok: o.ok, error: o.error || null, client: client || undefined } }) } broadcast('mizan', client ? { ...o, client } : o) } catch (e) {} } });
  ch.stderr.on('data', d => console.error('[mizan]', String(d).trim().slice(0, 300)));
  ch.on('exit', () => { mzRun = null; if (!done) { const r = { ok: false, mode, at: stamp(), error: 'توقف الموصل بشكل غير متوقع.' }; if (client) { mz.clients = mz.clients || {}; mz.clients[client] = { ...(mz.clients[client] || {}), last: r } } else mz.last = r; save(MZ_STATUS_F, mz); broadcast('mizan', { done: true, ok: false, error: r.error, client: client || undefined }) } broadcast('mizan', { stage: 'exit', status: mzStatus(), client: client || undefined, clientStatus: client ? mzClient(client) : undefined }) });
  return true;
}
const backup = require('./lib/backup').create({ store, DATA, audit: e => audit(e), stampS });
if (process.env.MQ_BACKUP !== 'off') backup.schedule();
if (restored) setTimeout(() => audit({ action: restored.ok ? 'system.restored' : 'system.restore_failed', detail: restored }), 0);
globalThis.MQ_DESKTOP = { backup, DATA }; // تطبيق سطح المكتب يستعمل النسخ نفسه (تذكير، نسخة عند الإغلاق، حفظ على قرص خارجي)
/* إعادة تشغيل الخادم بعد الاستعادة: داخل تطبيق سطح المكتب يُعاد تشغيل التطبيق، وإلا يُشغَّل الخادم من جديد بنفس الأوامر */
function restartSelf() {
  setTimeout(() => {
    if (process.versions.electron) { try { const { app } = require('electron'); app.relaunch(); app.exit(0); return } catch (e) {} }
    try { server.close() } catch (e) {}
    spawn(process.execPath, process.argv.slice(1), { cwd: process.cwd(), detached: true, stdio: 'ignore', windowsHide: true, env: { ...process.env, MQ_RESTART_WAIT: '1' } }).unref();
    process.exit(0);
  }, 700);
}
const bar = require('./lib/bar').create({ store, DATA, ROOT, audit: e => audit(e), broadcast: (t, p) => broadcast(t, p), stampS });
const isLocal = req => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && !req.headers['cf-connecting-ip'];
/* نطاق المكتب عبر الإنترنت (بموافقة المالك): يفتح شاشة المحامي فقط إذا مرّ الطلب عبر Cloudflare Access،
   وإلا يُرفض. أي نطاق آخر عبر النفق يرى بوابة الموكل فقط. */
const OFFICE_HOSTS = String(process.env.MQ_OFFICE_HOSTS || 'office.palgaz.net').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
const viaTunnel = req => !!(req.headers['cf-connecting-ip'] || req.headers['cf-ray']);
const officeHost = req => OFFICE_HOSTS.includes(String(req.headers.host || '').toLowerCase().split(':')[0]);
const sec = (req, c) => viaTunnel(req) ? c + '; Secure' : c;
const sockIp = req => String(req.socket.remoteAddress || '').replace('::ffff:', '');
/* عنوان الزائر: نثق بترويسة Cloudflare فقط إن جاء الطلب من النفق على الجهاز نفسه، وإلا يمكن لأي جهاز في الشبكة تزويرها */
const ipOf = req => (['127.0.0.1', '::1'].includes(sockIp(req)) && req.headers['cf-connecting-ip']) || sockIp(req);

/* المحاكم: الأساسية + ما أضافه المكتب أو عدّله */
const allCourts = () => { const m = new Map((SEED.courts || []).map(c => [c.id, c])); for (const c of ((state && state.courts) || [])) if (c && c.id) m.set(c.id, c); return [...m.values()] };
const cur = () => state || (!DEMO() ? EMPTY() : { clients: SEED.clients, opponents: SEED.opponents, cases: SEED.cases, hearings: SEED.hearings, deadlines: SEED.deadlines, docs: SEED.docs, mzLog: SEED.mzLog });
/* روابط الملفات موقّعة ومؤقتة: تفتحها تطبيقات الهاتف دون وضع رمز الموكل في الرابط،
   وتبطل عند تجديد رمز الموكل لأن الرمز داخل في التوقيع */
const MEDIA_TTL = 24 * 3600;
const mediaKey = (() => { let k = store.kv.get('media_key'); if (!k) { k = crypto.randomBytes(32).toString('hex'); store.kv.set('media_key', k) } return k })();
function mediaSign(file, exp) {
  const m = msgs.find(x => x.file === file), code = m ? ((cur().clients || []).find(c => c.id === m.client) || {}).code || '' : '';
  return crypto.createHmac('sha256', mediaKey).update(file + '|' + exp + '|' + code).digest('base64url').slice(0, 32);
}
const mediaUrl = file => { const exp = Math.ceil(Date.now() / 3600e3) * 3600 + MEDIA_TTL; return `/api/media/${file}?e=${exp}&s=${mediaSign(file, exp)}` };
function mediaSigned(file, sp) {
  const e = sp.get('e') || '', sig = sp.get('s') || '';
  if (!/^\d{10}$/.test(e) || !/^[A-Za-z0-9_-]{32}$/.test(sig)) return false;
  const exp = Number(e), now = Date.now() / 1000;
  if (exp <= now || exp > now + MEDIA_TTL + 3600) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(mediaSign(file, exp)));
}
const pubAdmin = m => ({ ...m, file: m.file ? mediaUrl(m.file) : null });
const pub = m => { const { by, ...x } = m; return pubAdmin(x) }; // للموكل: بلا اسم مستخدم الموظف
const labelOf = r => r && (r.name || r.no || r.title || r.purpose || r.subject || r.id);

/* ── الصلاحيات حسب الدور: المحامي الخارجي يرى القضايا المسندة إليه فقط ── */
function scope(u, S) {
  if (auth.can(u, 'all')) return S;
  const ids = new Set(u.cases || []), cases = S.cases.filter(k => ids.has(k.id));
  const cl = new Set(cases.map(k => k.client)), op = new Set(cases.flatMap(k => k.opps || []));
  return { clients: S.clients.filter(c => cl.has(c.id)), opponents: S.opponents.filter(o => op.has(o.id)), cases,
    hearings: S.hearings.filter(h => ids.has(h.k)), deadlines: S.deadlines.filter(d => ids.has(d.k)), docs: S.docs.filter(d => ids.has(d.k)), mzLog: (S.mzLog || []).filter(l => ids.has(l.k)), rulings: S.rulings || [], lawforms: S.lawforms || [], legalRefs: S.legalRefs || [], courts: S.courts || [] };
}
const canSeeClient = (u, cid) => auth.can(u, 'all') || cur().cases.some(k => k.client === cid && (u.cases || []).includes(k.id));

/* ── البث المباشر لشاشة المكتب (SSE) لكل مستخدم ما يحق له رؤيته ── */
const streams = new Map();
function broadcast(type, payload) {
  const s = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`;
  streams.forEach((u, r) => {
    if (type === 'mizan' && u.role !== 'admin') return;
    if (payload && payload.client && !canSeeClient(u, payload.client)) return;
    r.write(s);
  });
}
setInterval(() => streams.forEach((u, r) => r.write(': ping\n\n')), 25000);
/* تذكير الموكل بالجلسات المطلوب حضوره فيها: كل 8 ساعات خلال الـ48 ساعة السابقة للجلسة */
const HearingAlerts = require('./lib/hearing-alerts');
function runHearingAlerts() {
  try {
    const sent = HearingAlerts.prune(store.kv.get('hearing_alerts_sent') || {}); let n = 0;
    for (const a of HearingAlerts.plan(state, { sent, courts: allCourts() })) { addMsg({ client: a.client, from: 'lawyer', type: 'notice', text: a.text, ch: 'البوابة', by: 'system', k: a.k }); sent[a.key] = Date.now(); n++ }
    store.kv.set('hearing_alerts_sent', sent); return n;
  } catch (e) { console.error('[hearing-alerts]', e); return 0 }
}
if (!ED.offline) { setTimeout(runHearingAlerts, 20000); setInterval(runHearingAlerts, 15 * 60000) }
/* تنبيهات المحامين على الجوال (إشعارات الويب لتطبيق المحامي): جلسة اليوم/غداً، اقتراب مهلة الطعن، مستند جديد.
   تُحسب بمعرّفات ثابتة (lib/lawyer-mobile.js) وتُرسل مرة واحدة لكل مستخدم، حتى والتطبيق مغلق */
const LawyerMobile = require('./lib/lawyer-mobile'); LawyerMobile.setCourts(() => allCourts());
function runStaffAlerts() {
  try {
    if (!webpush || !state) return 0;
    const sent = store.kv.get('staff_alerts_sent') || {}, t0 = Date.now(); let n = 0;
    for (const k of Object.keys(sent)) if (t0 - sent[k] > 4 * 864e5) delete sent[k];
    for (const u of auth.list()) {
      const key = 'u:' + u.id; if (!(pushSubs[key] || []).length || u.active === false || u.active === 0) continue;
      for (const a of LawyerMobile.alerts(state, u, w => auth.can(u, w))) {
        const sk = u.id + '|' + a.id; if (sent[sk]) continue; sent[sk] = t0;
        pushTo(key, { title: a.title, body: a.body, tag: a.id, url: './#/case/' + a.k }); n++;
      }
    }
    store.kv.set('staff_alerts_sent', sent); return n;
  } catch (e) { console.error('[staff-alerts]', e); return 0 }
}
if (!ED.offline) { setTimeout(runStaffAlerts, 30000); setInterval(runStaffAlerts, 5 * 60000) }
/* بث السجلات المعدّلة لزملاء المكتب فوراً، فلا يعمل أحد على نسخة قديمة (المحامي الخارجي يراها عند إعادة التحميل) */
function broadcastRecords(recs, byId, del = []) {
  if (!recs.length && !del.length) return;
  const s = `event: records\ndata: ${JSON.stringify({ by: byId, recs, del })}\n\n`;
  let sNoFin = null; // من لا يرى الأتعاب يستلم السجلات بدونها
  streams.forEach((u, r) => { if (!auth.can(u, 'all')) return; if (auth.can(u, 'finance_view')) return r.write(s); sNoFin = sNoFin || `event: records\ndata: ${JSON.stringify({ by: byId, recs: recs.map(x => ({ kind: x.kind, rec: Perms.stripFin(x.kind, x.rec) })), del })}\n\n`; r.write(sNoFin) });
}

/* ربط الرسالة بقضيتها: صريحاً إن أُرسل رقم قضية للموكل نفسه، وإلا تلقائياً إن كانت للموكل قضية جارية واحدة */
function caseOfMsg(client, k) {
  const ks = (cur().cases || []).filter(x => x.client === client);
  if (k && ks.some(x => x.id === k)) return k;
  const act = ks.filter(x => x.status !== 'منتهية'); return act.length === 1 ? act[0].id : undefined;
}
function addMsg(m) {
  const msg = { id: rid(), at: stamp(), read: m.from === 'lawyer', seen: m.from === 'client', ...m }; msg.k = caseOfMsg(msg.client, m.k); if (!msg.k) delete msg.k; msgs.push(msg); store.putMessage(msg); broadcast('message', pubAdmin(msg));
  if (msg.from === 'lawyer') pushTo(msg.client, { title: msg.type === 'notice' ? 'إشعار من ' + officeInfo().name : 'رسالة من ' + officeInfo().lawyer, body: preview(msg), tag: 'mq-' + msg.id, url: './' });
  return msg;
}

/* ── أدوات HTTP ── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.webm': 'audio/webm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp4': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav', '.map': 'application/json', '.frag': 'text/plain', '.bin': 'application/octet-stream', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.heic': 'image/heic', '.pdf': 'application/pdf', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.xls': 'application/vnd.ms-excel', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.txt': 'text/plain; charset=utf-8', '.rtf': 'application/rtf', '.odt': 'application/vnd.oasis.opendocument.text' };
const FILE_EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heic', 'image/gif': 'gif', 'application/pdf': 'pdf', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'application/vnd.ms-excel': 'xls', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx', 'text/plain': 'txt' };
const EXT_OK = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'gif', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt', 'rtf', 'odt']);
const AUDIO_EXT = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/m4a': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mpeg': 'mp3' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-client', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const BOOT = Date.now().toString(36);
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN' };
/* تسلسل JSON آمن من الحلقات: كائن يشير إلى نفسه (مباشرة أو عبر سلسلة) يُستبدل بـ "[circular]" ويُسجَّل، بدل الانهيار */
function safeStringify(obj) {
  try { return JSON.stringify(obj) } catch (e) {
    const seen = new WeakSet(), stack = []; let cycles = 0;
    const s = JSON.stringify(obj, function (k, v) { if (v && typeof v === 'object') { while (stack.length && stack[stack.length - 1] !== this) { seen.delete(stack.pop()) } if (seen.has(v)) { cycles++; return '[circular]' } seen.add(v); stack.push(v) } return v });
    try { console.error('[json] ' + (cycles ? cycles + ' circular reference(s) removed' : 'stringify failed: ' + e.message)) } catch (x) { } return s;
  }
}
/* تحذير النص المعدَّل لكل أدوات المسبار (قرار المستشار والمشرف 2026-11-13): أي نتيجة ناجحة من مسارات /api/admin/misbar/ يظهر في نصها
   وسم «عدلت/ألغيت/أضيفت … بموجب» يُرفق بها amended_warning، فتعرضه الواجهة مهما كانت الأداة. مسار عقل القضية ومختبر التحليل يرفقانه بنفسيهما. */
function amdTag(res, code, obj) {
  try {
    const url=String(res&&res.req&&res.req.url||'');
    if(code!==200||!obj||typeof obj!=='object'||Array.isArray(obj)||!url.startsWith('/api/admin/misbar/')||url.startsWith('/api/admin/misbar/case/'))return;
    const AM=require('./lib/misbar-amended');
    const target=obj.result&&typeof obj.result==='object'?obj.result:obj;
    const U=require('./lib/legislative-update-055.cjs');if(target.amended_warning?.version===AM.SOURCE_WARNING_VERSION||obj.amended_warning?.version===AM.SOURCE_WARNING_VERSION){U.annotateWarnings(target.amended_warning||obj.amended_warning,DATA);return;}
    const w=AM.warning(AM.fromResult(obj));
    if(w){U.annotateWarnings(w,DATA);if(target!==obj)target.amended_warning=w;else obj.amended_warning=w}
  }catch(e){}
}
function json(res, code, obj, extra = {}) { amdTag(res, code, obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS, ...SEC, ...extra }); res.end(safeStringify(obj)) }
function body(req, limit = 15 * 1024 * 1024) {
  return new Promise((ok, bad) => { const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > limit) { bad(new Error('too large')); req.destroy() } else chunks.push(c) });
    req.on('end', () => ok(Buffer.concat(chunks))); req.on('error', bad) });
}
const jbody = async (req, limit = 4 * 1024 * 1024) => { try { return JSON.parse((await body(req, limit)).toString('utf8') || '{}') } catch (e) { return {} } };
function sendFile(req, res, file, cache = 'private, no-store') {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, CORS); return res.end('Not found') }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      if (!st.size || start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, ...CORS }); return res.end() } // نطاق خاطئ كان يُسقط الخادم
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Cache-Control': 'private, no-store', ...SEC, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, ...CORS });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': cache, ...CORS, ...SEC });
    fs.createReadStream(file).pipe(res);
  });
}

/* ── بيانات بوابة الموكل ── */
function clientByCode(code) { return cur().clients.find(x => (x.code || '').toUpperCase() === String(code || '').trim().toUpperCase()) }
/* صفحة رابط الدخول المرسل عبر واتساب: تتحقق من الرمز ثم تحفظه لبوابة الموكل وتفتحها */
const PLINK = code => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>الدخول إلى بوابة الموكل</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F9F6EF;color:#111B27;font-family:Cairo,Tahoma,sans-serif}.c{background:#fff;border:1px solid #EADCC6;border-radius:16px;padding:28px 24px;max-width:360px;width:calc(100% - 32px);text-align:center;box-shadow:0 10px 30px rgb(11 27 43 / .08)}h1{font-size:20px;margin:6px 0 10px}p{color:#6B7280;margin:0 0 16px;line-height:1.7}.s{width:34px;height:34px;border:3px solid #EADCC6;border-top-color:#B9965A;border-radius:50%;margin:8px auto;animation:r 1s linear infinite}@keyframes r{to{transform:rotate(1turn)}}a{display:inline-block;background:#0B1B2B;color:#F9F6EF;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:700}</style></head>
<body><div class="c" id="c"><div class="s"></div><h1>جارٍ تسجيل دخولك…</h1><p>لحظات ونفتح لك بوابة الموكل.</p></div>
<script>(async()=>{const code=${JSON.stringify(code)},c=document.getElementById('c');
const fail=m=>{c.innerHTML='<h1>تعذّر الدخول</h1><p>'+m+'</p><a href="/portal/">الدخول برمز الموكل</a>'};
try{const r=await fetch('/api/portal/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code})});const j=await r.json().catch(()=>({}));
if(!r.ok)return fail(j.error||'الرابط غير صالح أو منتهي.');
localStorage.setItem('flutter.code',JSON.stringify(j.code||code));history.replaceState(null,'','/portal/');location.replace('/portal/')}catch(e){fail('تحقق من اتصالك بالإنترنت ثم أعد فتح الرابط.')}})()</script></body></html>`;

function portalHome(cl) {
  const S = cur();
  const cases = S.cases.filter(k => k.client === cl.id).map(k => {
    const court = allCourts().find(c => c.id === k.court);
    const hs = S.hearings.filter(h => h.k === k.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return { id: k.id, no: k.no, subject: k.subject, type: k.type, role: k.role, stage: k.stage, step: k.step, status: k.status, court: court ? court.name : '',
      opponents: k.opps.map(o => (S.opponents.find(x => x.id === o) || {}).name).filter(Boolean),
      hearings: hs.map(h => ({ date: h.date, time: h.time, purpose: h.purpose, result: h.result || null, attend: !!h.attend })) };
  });
  const docs = S.docs.filter(d => d.shared && cases.some(k => k.id === d.k)).sort((a, b) => b.date.localeCompare(a.date))
    .map(d => ({ title: d.title, kind: d.kind, date: d.date, pages: d.pages, caseNo: (S.cases.find(k => k.id === d.k) || {}).no }));
  return { client: { id: cl.id, name: cl.name, code: cl.code, type: cl.type, fee: cl.fee, paid: cl.paid, cur: cl.cur || "ILS", ch: cl.ch, phone: cl.phone || '', phone2: cl.phone2 || '', whatsapp: cl.whatsapp || '' }, office: { ...officeInfo(), photo: Av.ver((store.kv.get('office_photo') || {}).data) || null }, steps: SEED.STEPS, cases, docs };
}
function ensureState() { if (!state) { state = JSON.parse(JSON.stringify(cur())); store.saveState(null, state, 'system', stampS()) } }
function touchClient(cl) { if (!state) return; const c = state.clients.find(x => x.id === cl.id); if (c) { c.last = stamp().slice(0, 10); c._v = (c._v || 0) + 1; store.putRecord('clients', c, 'portal:' + cl.code, stampS()); broadcastRecords([{ kind: 'clients', rec: c }], null) } }

/* محاولات فاشلة على البوابة لكل عنوان IP: 20 خطأ خلال 15 دقيقة توقف العنوان (يشمل كل مسارات البوابة، لا الدخول فقط) */
const pfails = new Map();
const pBlocked = ip => { const t = pfails.get(ip); return !!t && Date.now() - t.at < 15 * 60e3 && t.n >= 20 };
const pFail = ip => { const now = Date.now(), t = pfails.get(ip); if (!t || now - t.at > 15 * 60e3) pfails.set(ip, { n: 1, at: now }); else t.n++; if (pfails.size > 5000) for (const [k, v] of pfails) if (now - v.at > 15 * 60e3) pfails.delete(k) };

/* محاولات الدخول لكل عنوان IP (حماية من التخمين) */
const tries = new Map();
function throttled(ip) { const now = Date.now(), t = tries.get(ip) || { n: 0, at: now }; if (now - t.at > 10 * 60e3) { t.n = 0; t.at = now } t.n++; tries.set(ip, t); return t.n > 30 }

/* Loopback-only bridge to the deterministic Python Misbar analytics.
   No cloud URLs, API keys, third-party services, or case-data persistence. */
/* The declared issue decides; otherwise '' and the engine classifies by whole words. Sniffing «شيك» in the facts
   here sent land/agency cases (a price paid by cheque, any amount in «شيكل») to the cheque analysis. */
function localKind(input) {
  const sub = String(input.issue_sub || '');
  const issue = String(input.issue || '');
  if (input._case_type) return input._case_type;   /* فرع اختاره المصنِّف (عقل المسبار) أو المحرك المحلي نفسه */
  return issue === 'labor' || /عمل|فصل|مكافأة/.test(sub) ? 'labor'
    : issue === 'commercial' && /شيك/.test(sub) ? 'cheque'
    : /إيجار|مأجور/.test(sub) ? 'lease'
    : issue === 'realestate' ? 'general' : '';
}
/* MQ_QBANK_FALLBACK (2026-11-28): بنك الأسئلة في المحرك المحلي لا يغطي كل الفروع (الأراضي مثلاً) فيرجع articles فارغة.
   عندها يُستعمل فهرس المواد في السيرفر نفسه (artIndex + الفهرس الدلالي) عبر lawRetrieve، والنص من القاعدة وحدها. */
async function localBridge(pathName, body, timeout) {
  const q = body && (body.question || body.verify_text);
  const grounded = pathName === '/api/internal/makanz-qbank' && body && body.ground && q && typeof lawRetrieve === 'function';
  let r;
  /* المحرك المحلي بطيء (5–10 ث للسؤال) والطلبات المتوازية تتراكم: مهلة قصيرة ثم فهرس المواد بدل «انتهى الوقت» */
  try { r = await localBridgeRaw(pathName, body, grounded ? Math.min(timeout || 12000, 12000) : timeout) }
  catch (e) { if (!grounded) throw e; r = { articles: [], kind: 'related', engine_error: String(e && e.message || e).slice(0, 80) } }
  try {
    if (grounded && r && Array.isArray(r.articles) && r.articles.length === 0) {
      const lr = await lawRetrieve(String(q), null, 10, false);
      const arts = (lr && lr.arts || []).map(x => ({ law: x.law, law_name: x.law_name || x.lawName || x.title, article: String(x.article || x.art || ''), text: x.text || x.excerpt || '', source: 'server-article-index' }));
      try { const KS = require('./lib/knowledge-service.js'); KS.open(DATA); arts.splice(0, arts.length, ...KS.enrichArticles(arts, 3)) } catch (e) { }
      if (arts.length) { r.articles = arts; r.kind = r.kind || 'related'; r.fallback = 'server-article-index'; delete r.not_found }
    }
  } catch (e) { }
  return r;
}
function localBridgeRaw(pathName, body, timeout) {
  const payload = JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1', port: 8184, path: pathName,
      method: 'POST',
      headers: {'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(payload), 'Connection': 'close'},
      timeout, agent: false
    }, response => {
      let text = '';
      response.setEncoding('utf8');
      response.on('data', chunk => {
        text += chunk;
        if (text.length > 1500000) response.destroy(new Error('Local result too large'));
      });
      response.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(text) } catch (err) { }
        if (response.statusCode !== 200) {
          const e = new Error((parsed && (parsed.error || parsed.detail)) || ('Local engine HTTP ' + response.statusCode));
          e.status = response.statusCode; e.failed = parsed && parsed.failed;
          return reject(e);
        }
        if (!parsed || !parsed.ok || !parsed.result) return reject(new Error('Invalid local result'));
        resolve(parsed.result);
      });
      response.on('error', reject);
    });
    /* 2026-11-17 17:28: تصنيف تشخيصي (lib/bridge-diag): المهلة 15 ثانية كما هي، بلا إعادة محاولة */
    req.on('timeout', () => { req.destroy(require('./lib/bridge-diag.js').bridgeError(require('./lib/bridge-diag.js').TIMEOUT, globalThis.MQ_ENGINE)) });
    /* المحرك المحلي متوقف (المنفذ 8000 لا يستجيب): رسالة واضحة بدل «تعذّر الجواب» */
    req.on('error', err => { if (err && err.engineDown) return reject(err);
      if (err && ['ECONNREFUSED', 'ECONNRESET', 'EHOSTUNREACH'].includes(err.code)) return reject(require('./lib/bridge-diag.js').bridgeError(err, globalThis.MQ_ENGINE));
      reject(err) });
    req.end(payload);
  });
}
/* قرار المستشار 2026-11-10 10:56: إن لم يستجب المحرك المحلي (مثلاً أثناء إعادة تشغيله) تُعاد المحاولة مرة واحدة بعد ثانيتين */
async function localPythonAnalyticsRetry(input) {
  try { return await localPythonAnalytics(input) }
  catch (e) { if (e?.engineDown) throw e; return localPythonAnalytics(input) }
}
/* «عقل المسبار» مصنِّفاً (قرار المستشار 2026-11-10 11:57): قبل التحليل تُرسل الوقائع — بعد حجب الأسماء — إلى النموذج ليختار
   الفرع من قائمة مغلقة فقط. لا يضيف مادة ولا نصاً؛ اختياره يوجّه المحرك المحلي (نوع القضية) والاسترجاع (حذف قانون العمل من
   قضية غير عمالية)، ويُعرض للمحامي إن خالف تصنيف المحرك. لا يعمل في «التحليل الشامل المحلي» ولا في النسخة دون إنترنت. */
const SUP_BRANCHES = { labor: ['عمل', 'labor'], cheque: ['شيكات وأوراق تجارية', 'cheque'], lease: ['إيجار', 'lease'], land: ['أراضٍ وعقارات', 'general'],
  sale: ['مدني/تجاري: بيع', 'general'], civil: ['مدني (مسؤولية، عقود أخرى)', 'general'], personal: ['أحوال شخصية ومواريث', 'general'], criminal: ['جزاء', 'general'], admin: ['إداري', 'general'] };
const SUP_SYSTEM = 'أنت مصنِّف قضايا في القانون الفلسطيني. اقرأ الوقائع وحدد فرع القانون الذي يحكم النزاع الأساسي فقط. ' +
  'كلمة «عامل» أو «موظف» لا تجعل القضية عمالية إلا إذا كان النزاع بين عامل وصاحب عمل على علاقة العمل نفسها؛ وكلمة «ثمن» لا تجعلها قضية شيك إلا بوجود شيك. ' +
  'أعد JSON فقط: {"branch":"labor|cheque|lease|land|sale|civil|personal|criminal|admin","reason":"سطر واحد"}.';
async function superviseBranch(facts) {
 const f=String(facts||'').trim().slice(0,16000);if(f.length<15)return null;
 const c=require('./lib/hujjah/hydra-lab-v25.cjs').classify({facts:f,region:'wb',consultation:true});
 return {...c,case_type:SUP_BRANCHES[c.branch]?.[1]||null,source:'local'};
}
async function localPythonAnalytics(input) {
  return localBridge('/api/internal/makanz-local', {
    facts_text: String(input.facts || '').slice(0, 7000), case_type: localKind(input),
    evidence: String(input.evidence || '').slice(0, 3500),
    opponent_defenses: String(input.opponent_defenses || '').slice(0, 3000),
    side: ['claimant', 'respondent'].includes(input.side) ? input.side : '',
    appeal_type: '', start_date: ''
  }, 12000);
}
/* Local draft (counsel approval 2026-11-10 03:40): claim, reply or notice from the local analysis only; inh_table =
   the inheritance annex. A draft failing any of the five checks comes back as an error, never as a document. */
async function localPleading(input) {
  return localBridge('/api/internal/makanz-pleading', {
    facts_text: String(input.facts || '').slice(0, 7000), case_type: localKind(input),
    evidence: String(input.evidence || '').slice(0, 3500),
    opponent_defenses: String(input.opponent_defenses || '').slice(0, 3000),
    side: ['claimant', 'respondent'].includes(input.side) ? input.side : '',
    doc_type: String(input.doc_type || '')
  }, 20000);
}

/* بنك أسئلة المساعد الإجرائي (اعتماد المستشار 2026-11-10 06:20): الجواب من القاعدة وموديول الإجراءات على الجهاز فقط */
async function localQbank(body) {
  const b = body || {};
  return localBridge('/api/internal/makanz-qbank', {
    question: String(b.question || '').slice(0, 600), qid: /^Q\d{2}$/.test(String(b.qid || '')) ? b.qid : '',
    facts_text: String(b.facts || '').slice(0, 7000), catalog: b.catalog === true, amend: b.amend === true
  }, 15000);
}

/* «اسأل مسبار» (قرار 2026-11-10 06:38/06:44): أداة داخلية للأسئلة القانونية العامة. السؤال يُرسل مع النص النافذ للمواد
   المطابقة من القاعدة، ويُطلب الجواب بأقسام البطاقة، ثم تُفحص كل مادة يذكرها الجواب على القاعدة وتُحسب الشارة. */
const ASK_DISCLAIMER = 'هذا الرأي استرشادي، ولا يُعتمد إلا بعد مراجعة المحامي.';
/* قرار المستشار 14:35: الهيكل الخماسي حرفياً (التكييف، الأركان، الدفوع، السند، النتيجة)، مع قاعدة «المبدأ العام» إن لم يوجد نص. */
const ASK_SYSTEM = 'أنت الآن «عقل مسبار»، مساعد قانوني في القانون الفلسطيني. أجب على السؤال القانوني بالهيكل الخماسي حصراً، وفي JSON فقط بهذه المفاتيح: ' +
  'qualification (1. التكييف القانوني والوصف الموضوعي: طبيعة النزاع والأطراف)، ' +
  'elements (2. تحديد الأركان والشرائط القانونية: العناصر التي يقوم عليها النزاع)، ' +
  'defenses (3. معالجة الدفوع والنزاعات: حجج الطرفين والرد القانوني عليها)، ' +
  'basis (4. السند القانوني: النصوص المرفقة من القاعدة بصيغة «المادة (رقم) من <اسم القانون>»، وإن نقلت عبارة مادة فانقلها حرفياً من نصها المرفق؛ وما لا يحكمه نص مرفق فاكتبه مبدأً عاماً بلا رقم مادة وابدأه بعبارة «[مبدأ عام - لا يوجد نص خاص]»)، ' +
  'conclusion (5. النتيجة والملخص التنفيذي: النتيجة أولاً — جازمة إن قامت على نص مرفق، وتبدأ بكلمة «الراجح» إن قامت على مبدأ عام — ثم الاستثناءات، وكل استثناء يعمل لصالح الطرف الآخر ولا يكرر الحكم نفسه)، ' +
  'tactic (التكتيك العملي للمحامي في خطوة أو خطوتين). ' +
  'ممنوع: أن تبدأ النتيجة بعبارة «يعتمد على»؛ أعطِ نتيجة واضحة واذكر الاستثناءات. ممنوع أن تخترع أرقام مواد غير موجودة في النصوص المرفقة. ' +
  'في مسائل العقود والمعاملات المدنية في الضفة: المرجع العام مجلة الأحكام العدلية والقوانين الخاصة المرفقة؛ لا تطبق قواعد قانون مدني غير مرفق (المصري أو الأردني). ' +
  'لا تسمِّ نظرية فقهية أو قانونية لا ترد في النصوص المرفقة (كالغلط الجوهري أو مسؤولية المنتج أو الوكالة الظاهرة) إلا مقرونة بعبارة «[نظرية مقارنة — غير ملزمة في القانون الفلسطيني]». ممنوع أي نص خارج الـ JSON.';
/* «اسأل مسبار»: «ما الأحكام التي استشهدت بالمادة 45 من قانون العمل؟» (موافقة المستشار 2026-11-11 04:13) — من شبكة الإحالات
   (lib/misbar-citelinks.js)، والمادة مربوطة بقانونها لا برقمها وحده. الترتيب: النقض/العدل العليا/الدستورية الفلسطينية، ثم التمييز الأردني
   (بحسب صلته بالضفة)، ثم الاستئناف، ثم غيرها. بلا نموذج: كل ما يُعرض من القاعدة. */
const CITED_RX = /(?:الاحكام|الأحكام|القرارات|السوابق|احكام|أحكام)[^؟?]{0,40}?(?:استشهدت|استندت|طبقت|طبّقت|فسرت|فسّرت|ذكرت|تناولت)\s*(?:ب|على|إلى|الى)?\s*(?:ال)?ماد[ةه]\s*(?:رقم\s*)?\(?\s*([0-9٠-٩]{1,4})\s*\)?\s*(?:من|في)\s+([^؟?]{3,90})/;
/* سؤال مقارنة بين مفاهيم: «الفرق بين…»، «ما الفرق…»، «قارن…»، «الفروق بين…» */
const ASK_CMP_RX = /(?:^|\s)(?:ما\s+)?(?:هو\s+|هي\s+)?(?:ال)?(?:فرق|فروق|فارق)\s+(?:بين|ما\s+بين)|(?:^|\s)قارن(?:ي|وا)?\s|(?:^|\s)(?:مقارنة|المقارنة)\s+بين|(?:^|\s)ميّ?ز\s+بين/;
function citedQuery(q) { const m = CITED_RX.exec(String(q || '')); if (!m) return null; return { n: Number(String(m[1]).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660)), name: m[2].trim().replace(/[.،]+$/, '') } }
async function resolveLaw(name) {
  const D2 = s => String(s).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660);
  const ny = /(\d{1,4})\s*(?:\/|لسن[ةه]|لعام)\s*(\d{4})/.exec(D2(name));
  if (ny) { const r = await misbar.byNumber('law', ny[1], ny[2]); if (r.length) return r[0] }
  const clean = name.replace(/\b(?:رقم|لسن[ةه]|لعام)\b|\(|\)|\d+|\/|م\b/g, ' ').replace(/\s+/g, ' ').trim();
  const rows = (await misbar.byTitle(clean, 'PS_LEGISLATION', 60)).filter(x => /^\s*(?:ال)?(?:قانون|مجلة|قرار\s*بقانون)/.test(x.title) && !/تعديل|معدل/.test(x.title));
  rows.sort((a, b) => (a.status_code === 'in_force' ? 0 : 1) - (b.status_code === 'in_force' ? 0 : 1) || a.title.length - b.title.length);
  return rows[0] || null;
}
/* موضع ذكر رقم المادة في نص (بالأرقام اللاتينية أو الهندية)، أو -1. رابط الإحالة قد يأتي من بيانات المصدر دون أن يذكر الحكم المادة في نصه. */
function citedAt(text, n) { const t = String(text || ''), ar = String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); const m = new RegExp('(?<![0-9٠-٩])(?:' + n + '|' + ar + ')(?![0-9٠-٩])').exec(t); return m ? m.index : -1 }
async function askCited(cq) {
  const law = await resolveLaw(cq.name);
  if (!law) { const e = new Error('لم أجد في القاعدة قانوناً باسم «' + cq.name + '». اكتب اسمه كما في عنوانه، مثل «قانون العمل رقم (7) لسنة 2000».'); e.status = 404; throw e }
  if (!citelinks) { const e = new Error('شبكة الإحالات غير متاحة على هذا الجهاز.'); e.status = 503; throw e }
  const r = await citelinks.rulingsFor({ id: law.id, n: cq.n, limit: 30, compare: true });
  if (r.building) { const e = new Error('شبكة الإحالات تُبنى الآن على هذا الجهاز؛ أعد السؤال بعد دقائق.'); e.status = 503; throw e }
  if (r.error) { const e = new Error(r.error); e.status = 404; throw e }
  const JC = (JO_CLASS && JO_CLASS.rulings) || {}, ORD = { g: 0, y: 1, r: 2, x: 3, u: 3 };
  const rank = it => { const c = String(it.court || ''), s = String(it.src || ''), jo = /تمييز/.test(c) || s === 'JO_CASSATION';
    if (!jo && /النقض|العدل العليا|الدستورية|المحكمة العليا/.test(c)) return 0; if (jo) return 1 + ORD[(JC[String(it.id)] || [])[0] || 'u'] / 10; if (/استئناف/.test(c)) return 2; return 3 };
  const items = (r.items || []).map((it, i) => ({ it, i, k: rank(it) })).sort((a, b) => a.k - b.k || a.i - b.i).map(({ it, k }) => ({ id: it.id, court: it.court || '', case_no: it.case_no || '', year: it.year || '', date: it.date || '', snippet: String(it.summary || '').slice(0, 420),
    level: k < 1 ? 'نقض' : k < 2 ? 'تمييز أردني' : k < 3 ? 'استئناف' : 'أخرى', wb: k >= 1 && k < 2 ? (JC[String(it.id)] || [])[0] || 'u' : null, _k: k }));
  /* تحقق (2026-11-11 06:15): هل يذكر نص الحكم المادة فعلاً؟ إن ذكرها في متنه لا في المقتطف أُخذ المقتطف من موضع الذكر؛ وإن لم يذكرها عُلِّم ووُضع بعد المتحقق منه في درجته */
  for (const x of items) { x.in_text = citedAt(x.snippet, cq.n) >= 0;
    if (!x.in_text) { try { const d = await misbar.doc(x.id), b = String((d && d.body) || ''), at = citedAt(b, cq.n); if (at >= 0) { x.in_text = true; x.snippet = (at > 200 ? '… ' : '') + b.slice(Math.max(0, at - 200), at + 220).replace(/\s+/g, ' ').trim() } } catch (e) { } } }
  items.sort((a, b) => a._k - b._k || (a.in_text === b.in_text ? 0 : a.in_text ? -1 : 1)); for (const x of items) delete x._k;
  const unver = items.filter(x => !x.in_text).length;
  const cnt = l => items.filter(x => x.level === l).length;
  return { kind: 'cited', label: 'الأحكام التي استشهدت بالمادة', question: 'المادة ' + cq.n + ' من ' + law.title, law: { id: law.id, title: law.title }, art: cq.n,
    article: await (async () => { try { const d = await misbar.doc(law.id); return String(require('./lib/misbar-makanz').splitArticles(d.body).get(cq.n) || '').slice(0, 1500) } catch (e) { return '' } })(), total: r.total || items.length, items,
    summary: `${r.total || items.length} حكماً في القاعدة استشهد بالمادة ${cq.n} من ${law.title}` + (items.length ? ` (المعروض ${items.length}: نقض ${cnt('نقض')}، تمييز أردني ${cnt('تمييز أردني')}، استئناف ${cnt('استئناف')}، أخرى ${cnt('أخرى')}).` : '.') + (unver ? ` منها ${unver} لم أجد المادة في نصها؛ ربطها من بيانات المصدر.` : ''), unverified: unver,
    merged: r.merged_ids || null, cites: [], badge: items.length ? 'green' : 'red' };
}
/* أنماط «اسأل مسبار» التي لم تُوصل بنواة القرار بعد (رأي، متعدد، مقارنة): حين يعمل المفتاح تُوسم صراحة ولا تُعرض متحققة؛ مغلق = لا شيء يُضاف */
/* Unified observational ledger for all successful Ask Misbar outputs.
   Fail closed on registry failure, without changing the original answer. */
function sendAskLedger(res,status,body) {
  if(status===200 && body && body.result && typeof body.result==='object') {
    try {
      body.result.legal_claims_registry=require('./lib/legal-claims-register-8083.cjs').compileAsk(body.result);
      require('./lib/legal-conditions-8083.cjs').enforce(body.result);
      if(body.result.verification_hold)body.result.legal_claims_registry.conditions_review=body.result.conditions_review;
    } catch(e) {
      body.result.legal_claims_registry={
        schema:'misbar.legal-claims-observation.v1',state:'CHECK_FAILED',
        legalApproval:false,legal_verification_performed:false,
        error:'تعذّر إعداد سجل المدققات؛ لم يُعتبر أي فحص ناجحاً.'
      };
    }
  }
  return json(res,status,body);
}
function askGateNote() {
  if (require('./lib/citation-gate.js').mode() === 'off') return {};
  return { decision: { applied: false, reason: 'method_not_wired', note: 'هذا النمط لم يمر ببوابة الاستشهاد بعد؛ لا يُعرض بوصفه متحققاً.' }, badge_scope: 'text_status_only' };
}
async function askMisbar(question, askOpts = {}) {
  /* حقلا السريان (قرار 2026-11-17 21:15، R3/R7): تاريخ رفع الدعوى وتاريخ الرسائل كما أدخلهما المستخدم؛ لا يُفترض تاريخ */
  const _dates = askOpts.dates || null;
  /* سجل الأدلة وتأكيدات الأركان البشرية (موافقة 2026-11-17 23:17): من الطلب فقط، وخلف MQ_EVIDENCE_REVIEW / MQ_ELEMENTS؛ وإلا null كما كان */
  const _evid = askOpts.evidence || null, _elConf = askOpts.elementConfirmations || null;
  /* حقل السؤال في المحرك المحلي حده 600؛ النص الأطول (المفتاح يعمل) يُبحث بأوله هنا وبكل سؤال على حدة أدناه */
  /* تصنيف فشل المحرك المحلي بمرحلته (اعتماد 16:26، المفتاح يعمل): لا يُعرض فشل تقني جواباً */
  const _gOn = require('./lib/citation-gate.js').mode() !== 'off', _GF = require('./lib/gen-failure.js');
  const _local = async (stage, body, ms) => { try { return await localBridge('/api/internal/makanz-qbank', body, ms) } catch (e) {
    if (!_gOn) throw e; const f = _GF.classify({ stage, source: 'local_engine', error: e }); const er = new Error(_GF.message(f)); er.status = 502; er.failure = f;
    try { require('./lib/diag-log.js').record({ stage, source: 'local_engine', input: question, request_bytes: Buffer.byteLength(JSON.stringify(body)), status: e.status || null, failure: f, response: String(e.message || '') }) } catch (x) {}
    throw er } };
  const ground = await _local('retrieval', { question: question.slice(0, 600), ground: true }, 15000);   /* الاسترجاع دون تعديل في هذه المرحلة (اعتماد 16:38) */
  let arts = (ground.articles || []).slice(0, 6);
  /* 1.1.11: مواد المفهوم المثبَّتة (كما في «رأي قانوني») أولاً — بيان النقيب أُجيب بالمجلة لأن البحث بالسؤال وحده لم يجد المادة 30 من الأساسي */
  const ox = OpinionX.expand(question), PUB = OpinionX.isPublic(ox.concepts);
  try { const pinned = await OpinionX.pinArticles(ox.pins, id => misbar.doc(id), require('./lib/misbar-makanz').splitArticles, arts.map(a => a.law + ':' + a.article), 6);
    if (pinned.length) arts = pinned.slice(0, 4).concat(arts) } catch (e) { }
  { const gen = await lawRetrieve(question, ox, 8, true), have = new Set(arts.slice(0, 4).map(a => a.law + ':' + a.article));
    if (gen.arts.length) { const head = arts.slice(0, 4), rest = arts.slice(4), mix = gen.arts.filter(a => !have.has(a.law + ':' + a.article));
      const seen = new Set(), out = []; for (const a of head.concat(mix, rest)) { const k = a.law + ':' + a.article; if (!seen.has(k)) { seen.add(k); out.push(a) } } arts = out }
    arts = arts.slice(0, 10) }
  /* المرحلة الرابعة، البند 1 (اعتماد المشرف 15:30) خلف MQ_CITATION_GATE: النص كاملاً، وكل سؤال وحدة مستقلة يُسترجع لها بسؤالها هي
     (مع الوقائع الأصلية نفسها في التعليمات)، فلا يضيع سؤال لأن الاسترجاع بُني على أولها. المفتاح مغلق = لا تغيير */
  if (require('./lib/citation-gate.js').mode() !== 'off') {
    const _units = require('./lib/decision-core.js').units(question);
    if (_units.length > 1) {
      const per = await Promise.all(_units.slice(0, 6).map(async u => {
        const out = [];
        try { out.push(...((await localBridge('/api/internal/makanz-qbank', { question: u.query, ground: true }, 45000)).articles || []).slice(0, 3)) } catch (e) { }
        try { const g = await lawRetrieve(u.query, OpinionX.expand(u.query), 4, true); out.push(...(g.arts || []).slice(0, 4)) } catch (e) { }
        return out }));
      /* دبابيس كل سؤال (MQ_UNIT_PINS، قرار 21:46): حتمية من مفاهيم السؤال نفسه، تُقدَّم بعد الرأس — كانت م19 من البينات تسقط بقص دبابيس القضية عند 4 */
      const UBx = require('./lib/unit-bundle.js');
      if (UBx.on()) { const SAu = require('./lib/misbar-makanz').splitArticles, have = arts.slice(0, 4).map(a => a.law + ':' + a.article);
        const unitPins = await Promise.all(_units.slice(0, 6).map(async u => { try { return await OpinionX.pinArticles(OpinionX.expand(u.query).pins.slice(0, 2), id => misbar.doc(id), SAu, have, 2) } catch (e) { return [] } }));
        arts = UBx.merge({ head: arts.slice(0, 4), unitPins, per, rest: arts.slice(4), cap: 22 }) }
      else { const seen = new Set(), merged = [];
        for (const a of arts.slice(0, 4).concat(...per, arts.slice(4))) { const k = a.law + ':' + a.article; if (!seen.has(k)) { seen.add(k); merged.push(a) } }
        arts = merged.slice(0, 18) } } }
  /* 1.1.13: السؤال الطويل المركّب يرجع بصفر مواد — يُبحث بجمله */
  if (!arts.length) { const L = await Promise.all(OpinionX.sentences(question, 3).map(s => localBridge('/api/internal/makanz-qbank', { question: s, ground: true }, 45000).then(x => (x.articles || []).slice(0, 3)).catch(() => [])));
    const seen = new Set(); for (const a of L.flat()) { const k = a.law + ':' + a.article; if (!seen.has(k)) { seen.add(k); arts.push(a) } } arts = arts.slice(0, 8) }
  /* «لا رأي بلا نص» (اعتماد 2026-11-16 13:01): صفر مواد = تنبيه أمين، بلا استدعاء للنموذج */
  if (!arts.length) return { kind: 'notice', question, text: OpinionX.NO_TEXT, badge: 'red', cites: [] };
  /* «جلب الباب كاملاً» (المرحلة 3): المواد المجاورة (±3) لأول قانونين، للسياق، حتى لا تفوت مادة في الباب نفسه بلفظ مختلف */
  const near = [];
  try { const SA = require('./lib/misbar-makanz').splitArticles, have = new Set(arts.map(a => a.law + ':' + a.article));
    for (const lid of [...new Set(arts.map(a => a.law).filter(Number.isInteger))].slice(0, 2)) {
      const d = await misbar.doc(lid); if (!d || !d.body) continue; const m = SA(d.body);
      for (const a of arts.filter(x => x.law === lid)) for (let k = Number(a.article) - 3; k <= Number(a.article) + 3; k++) {
        if (near.length >= 8 || !m.has(k) || have.has(lid + ':' + k)) continue; have.add(lid + ':' + k);
        near.push({ law: lid, law_name: a.law_name, article: k, text: String(m.get(k)).slice(0, 700) }) } } } catch (e) { }
  /* قرار 2026-11-17 20:07 (أولاً) خلف MQ_ARTICLE_EXCERPT، مغلق افتراضياً: نص المادة الكامل من القاعدة يبقى مرجعاً (full_text)، ويرى المحرك
     مقتطفاً واعياً لبنيتها بدل القص عند 900 حرف — نص تشريعي فقط، والسريان خارج الاقتباس؛ والمقتطف الناقص معلن ويمنع الاستنتاج الحصري (_axPartial) */
  const _ax = String(process.env.MQ_ARTICLE_EXCERPT || '').trim().toLowerCase() === 'on', _axSet = new Set();
  const _axPartial = _ax ? (l, n) => _axSet.has(Number(l) + ':' + String(n)) : undefined;
  if (_ax) { const AXm = require('./lib/article-excerpt.js'), SAm = require('./lib/misbar-makanz').splitArticles, qsT = require('./lib/decision-core.js').units(question).map(u => u.text), dcm = new Map();
    for (const [list, budget] of [[arts, 0], [near, 900]]) for (const a of list) { try {
      if (!dcm.has(a.law)) dcm.set(a.law, await misbar.doc(Number(a.law)).catch(() => null));
      const dd = dcm.get(a.law), full = dd && dd.body ? String(SAm(dd.body).get(Number(a.article)) || '') : ''; if (!full) continue;
      const x = AXm.build(full, qsT, budget ? { budget } : {});
      a.full_text = full; a.body = x.body; a.text = x.text; a.excerpt_note = x.notice ? ' ' + x.notice.trim() : ''; a.excerpt = { complete: x.complete, shown: x.shown, omitted: x.omitted };
      if (!x.complete) _axSet.add(Number(a.law) + ':' + String(a.article));
      const v = x.notes.filter(n => n.category === 'validity' && n.in_force).map(n => 'نافذ من ' + n.in_force + (n.verification === 'approved' ? ' (معتمد)' : ''));
      if (v.length) a.validity = v.join('؛ ') } catch (e) { } } }
  const _artLine = a => `— ${a.law_name}، المادة (${a.article}): «${_ax ? (a.body || a.text) : a.text}»${_ax ? (a.excerpt_note || '') + (a.validity ? ' [بيانات السريان: ' + a.validity + ']' : '') : ''}`;
  const user = 'السؤال: ' + question + '\n\nالنصوص النافذة من القاعدة:\n' +
    (arts.length ? arts.map(_artLine).join('\n') : '(لا نصوص مطابقة في القاعدة)') +
    (near.length ? '\n\nمواد مجاورة من الباب نفسه (للسياق، ويجوز الاستناد إليها إن كانت هي الحاكمة):\n' + near.map(_artLine).join('\n') : '') +
    (PUB ? '\n\nتنبيه: المسألة من القانون العام (دستورية أو إدارية): لا تستعمل مجلة الأحكام العدلية مطلقاً؛ استند إلى النصوص المرفقة، فإن لم تكفِ فإلى مبادئ القانون العام المستقرة مع عبارة «[مبدأ عام - لا يوجد نص خاص]».' : '');
  const key = dsKey(); if (!key) { const e = new Error('خدمة «اسأل مسبار» غير مهيأة'); e.status = 503; throw e }
  /* المفاتيح بالصيغتين (qualification… أو takyeef/arkaan/dufoo/sanad/natija كما في نسخة المستشار 14:36)؛ قسم ناقص = طلب إكمال واحد */
  const ALIAS = { qualification: 'takyeef', elements: 'arkaan', defenses: 'dufoo', basis: 'sanad', conclusion: 'natija' };
  const pick5 = o => { const x = o && typeof o === 'object' ? o : {}; const out = {}; for (const [k, a] of Object.entries(ALIAS)) out[k] = x[k] || x[a] || ''; out.tactic = x.tactic || ''; out.direct = x.direct || ''; return out };
  const missing5 = o => Object.keys(ALIAS).filter(k => String(o[k] || '').trim().length < 5);
  /* نواة القرار الموحدة (قرار المشرف 2026-11-17 14:37) خلف MQ_CITATION_GATE، مغلقة افتراضياً: يُطلب الجواب المباشر بمعرّفات الوقائع والبنود،
     ويمر بالبوابة نفسها التي يمر بها المختبر — lib/decision-core.js. المفتاح مغلق = التعليمات والنتيجة كما كانتا */
  const _gm = require('./lib/citation-gate.js').mode();
  const userG = _gm === 'off' ? user : user + '\n\n' + require('./lib/decision-core.js').sourceIndex(arts.concat(near)) + '\n\n' + require('./lib/decision-core.js').promptBlock(question, _gm) + '\nأضف المفتاح "direct_answers" بالشكل أعلاه إلى JSON ردك، مع الأقسام الخمسة كما هي.';
  /* البند 4 من المرحلة الرابعة (خلف المفتاح): كل فشل بنوعه ومرحلته، وكل محاولة برقمها، والإكمال يُذكر بالأقسام التي جاءت منه */
  const GFx = require('./lib/gen-failure.js'), _glog = GFx.log(), _reqB = Buffer.byteLength(ASK_SYSTEM + userG, 'utf8');
  const _fail = (f, resp, ms, status) => { try { require('./lib/diag-log.js').record({ attempt_id: 'ask-' + Date.now().toString(36), stage: f.stage, source: f.source || 'deepseek', input: question, request_bytes: _reqB, response: resp || '', ms, status, failure: f }) } catch (x) {}
    const e = new Error(GFx.message(f)); e.status = 502; e.failure = f; e.generation = _glog.summary(); return e };
  /* اعتماد المشرف 16:43 (خلف المفتاح): النص متعدد الأسئلة = طلب مستقل لكل سؤال بترتيب جدول الاعتماد (lib/ask-split.js)، علاجاً لقطع JSON.
     كل جواب يمر بالنواة وحده؛ والتجميع لا يعيد الاستدلال. سؤال واحد = المسار الموحد السابق كما هو */
  if (_gm !== 'off' && require('./lib/decision-core.js').units(question).length > 1) {
    const DAx = require('./lib/direct-answers.js'), FIx = require('./lib/fact-index.js'), DCx = require('./lib/decision-core.js'), SAx = require('./lib/misbar-makanz').splitArticles, LSx = require('./lib/law-status.js'), UBx = require('./lib/unit-bundle.js');
    const base = user + '\n\n' + DCx.sourceIndex(arts.concat(near)), fi = FIx.index(question);
    const callModel = async (u, ctx) => { const t1 = Date.now();
      const up = base + '\n\n' + DAx.promptBlock([{ n: u.n, text: u.text }], { quote: _gm === 'strict', facts: fi, reasoning: process.env.MQ_REASONING_GATE === 'on' }) + '\n\n' + ctx.prompt +
        `\n\nأعد JSON فقط بالمفتاح "direct_answers" لهذا السؤال وحده (q = ${u.n})، ولا تكتب الأقسام الخمسة ولا أسئلة أخرى.`;
      let r; try { r = await MisbarAi.callDeepSeek(key, { system: ASK_SYSTEM, user: up, maxTokens: UBx.unitTokens(), json: true }, fetch) }
      catch (e) { const f = GFx.classify({ stage: 'model', source: 'deepseek', error: e }); f.question_id = ctx.question_id; try { require('./lib/diag-log.js').record({ attempt_id: ctx.question_id + '-' + ctx.context_sha.slice(0, 8), stage: 'model', source: 'deepseek', input: question, request_bytes: Buffer.byteLength(up), response: String(e.message || ''), ms: Date.now() - t1, status: e.status || null, failure: f }) } catch (x) {} const er = new Error('model'); er.failure = f; throw er }
      const j = MisbarAi.jparse(r.text);
      if (!j || typeof j !== 'object') { const f = GFx.classify({ stage: 'parse', source: 'deepseek', text: r.text, parsed: null }); f.question_id = ctx.question_id; try { require('./lib/diag-log.js').record({ attempt_id: ctx.question_id + '-' + ctx.context_sha.slice(0, 8), stage: 'parse', source: 'deepseek', input: question, request_bytes: Buffer.byteLength(up), response: r.text, ms: Date.now() - t1, status: 200, failure: f }) } catch (x) {} const er = new Error('parse'); er.failure = f; throw er }
      return j };
    const decideOne = async (u, raw) => { const d = await DCx.decide({ text: question, raw: raw.direct_answers, sources: arts.concat(near), path: 'ask', mode: _gm, partial: _axPartial, dates: _dates,
        read: async (l, n) => { const dd = await misbar.doc(Number(l)); return dd && dd.body ? String(SAx(dd.body).get(Number(n)) || '') : '' },
        lawBlock: async l => { const dd = await misbar.doc(Number(l)); return dd ? LSx.blockReason(dd) : '' }, negativeRules: require('./lib/negative-rules.js').load(),
        ...(_evid ? { evidence: _evid.list } : {}), ...(_elConf ? { elementConfirmations: _elConf } : {}) });
      const q = (d.questions || []).find(x => x.n === u.n) || { n: u.n, status: 'unanswered', answer: '' }; q.decision_inputs = d.decision_inputs; if (d.calculations) q.calculations = d.calculations; return q };
    const sp = await require('./lib/ask-split.js').run({ text: question, callModel, decideOne });
    if (!sp.questions.some(q => q.status !== 'failed' && q.status !== 'suspended')) { const f = (sp.questions.find(q => q.failure) || {}).failure || { category: 'UNKNOWN', type: 'unknown', stage: 'model' };
      const e = new Error(GFx.message(f)); e.status = 502; e.failure = f; e.generation = { split: true, calls: sp.calls }; throw e }
    const okQ = sp.questions.filter(q => q.answer), cnt = k => sp.questions.filter(q => q.status === k).length;
    const conclusion = okQ.map(q => `(${q.n}) ${q.answer}`).join(' ');
    const check = await _local('verify', DCx.verifyPayload(conclusion, [...new Set(arts.map(a => a.law))].slice(0, 6), question), 15000);
    const direct = { questions: sp.questions, counts: { total: sp.questions.length, grounded: cnt('grounded'), conditional: cnt('conditional'), cannot: cnt('cannot'), unanswered: cnt('unanswered'), failed: cnt('failed'), suspended: cnt('suspended') },
      complete: sp.complete, failed: sp.failed, suspended: sp.suspended, split: { context_sha: sp.context_sha, deps_version: sp.deps_version, deps: sp.deps, order: sp.order },
      gate: { ok: false, blockers: sp.complete ? [] : ['تقرير غير مكتمل: فشل تقني في ' + sp.failed.concat(sp.suspended).length + ' من الأسئلة'] }, citation_gate: { mode: _gm, split: true } };
    return { label: 'عقل مسبار يجيب', question, qualification: '', elements: '', defenses: '', basis: '', conclusion, tactic: '', direct: direct, disclaimer: ASK_DISCLAIMER,
      badge: check.badge, cites: [], reasons: check.reasons || [], notice: '', domain: ground.domain || [], concepts: ox.concepts, suggest_opinion: PUB,
      grounding: arts.map(a => ({ law_name: a.law_name, article: a.article })), bank_id: ground.bank_id || null, generation: { split: true, calls: sp.calls },
      incomplete: !sp.complete, badge_scope: 'text_status_only', badge_note: 'الشارة تدل على وجود المواد ونفاذها فقط، لا على صحة الاستدلال؛ حالة كل جواب في «direct».',
      ...(_ax ? { excerpts: arts.concat(near).filter(a => a.excerpt).map(a => ({ law: a.law, article: String(a.article), ...a.excerpt })) } : {}) };
  }
  let r; { const t1 = Date.now();
    try { r = await MisbarAi.callDeepSeek(key, { system: ASK_SYSTEM, user: userG, maxTokens: _gm === 'off' ? 2200 : 3200, json: true }, fetch) }
    catch (e) { if (_gm === 'off') throw e; const f = GFx.classify({ stage: 'model', source: 'deepseek', error: e }); _glog.attempt({ stage: 'model', ok: false, ms: Date.now() - t1, failure: f }); throw _fail(f, String(e.message || ''), Date.now() - t1, e.status || null) }
    _glog.attempt({ stage: 'model', ok: true, ms: Date.now() - t1 }) }
  const _rawJ = parseProviderReply(r.text);
  let j = pick5(_rawJ);
  if (missing5(j).length) { const miss0 = missing5(j), t2 = Date.now();
    if (_gm !== 'off') { const a = _glog.summary().attempts[0]; a.incomplete = GFx.classify({ stage: 'parse', text: r.text, parsed: _rawJ, missing: miss0 }) }
    try { const r2 = await MisbarAi.callDeepSeek(key, { system: ASK_SYSTEM, user: userG + '\n\nردك السابق ينقصه: ' + miss0.join('، ') + '. أعد JSON كاملاً بالأقسام الخمسة كلها.', maxTokens: 2200, json: true }, fetch); const j2 = pick5(parseProviderReply(r2.text)); const filled = []; for (const k of Object.keys(j2)) if (!String(j[k] || '').trim() && String(j2[k] || '').trim()) { j[k] = j2[k]; filled.push(k) }
      _glog.attempt({ stage: 'complete_missing', ok: true, ms: Date.now() - t2, asked: miss0, filled }) }
    catch (e) { _glog.attempt({ stage: 'complete_missing', ok: false, ms: Date.now() - t2, asked: miss0, failure: GFx.classify({ stage: 'complete_missing', error: e }) }) } }
  if (_rawJ) { const absent = '\u0644\u0645 \u064a\u0631\u062f \u0641\u064a \u0631\u062f \u0627\u0644\u0645\u0632\u0648\u062f'; if (!String(j.conclusion || j.direct || '').trim()) j.conclusion = _rawJ.rawFallback ? _rawJ.text : (typeof _rawJ.answer === 'string' ? _rawJ.answer : typeof _rawJ.text === 'string' ? _rawJ.text : absent); for (const k of [...Object.keys(ALIAS),'tactic']) if (!String(j[k] || '').trim()) j[k] = absent; }
  const clip = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const card = { qualification: clip(j.qualification, 900), elements: clip(j.elements, 900), defenses: clip(j.defenses, 1200), basis: clip(j.basis, 1200),
    conclusion: clip(j.conclusion || j.direct, 900), tactic: clip(j.tactic, 500) };
  card.direct = card.conclusion;   /* توافق مع الواجهة والفحص */
  if (!card.direct) { if (_gm !== 'off') throw _fail(GFx.classify({ stage: 'parse', source: 'deepseek', text: r.text, parsed: _rawJ, missing: missing5(j) }) || { category: 'INVALID_RESPONSE_FORMAT', type: 'empty_answer', stage: 'parse', source: 'deepseek' }, r.text, null, 200);
    const e = new Error('لم يُرجع النموذج جواباً صالحاً'); e.status = 502; throw e }
  const hints = [...new Set(arts.map(a => a.law))].slice(0, 6);
  // قرار المستشار 09:59: تُفحص المواد على فرع السؤال، ويظهر «لم يتم العثور على نص صريح في القاعدة» إن لم يُرسل نص.
  /* اعتماد 16:38 (إصلاح 400): حقل «question» هنا للتوجيه وحده 600 — يُبنى من الأسئلة كلها حتمياً؛ نص الجواب الخاضع للتحقق كامل */
  const check = await _local('verify', require('./lib/decision-core.js').verifyPayload([card.qualification, card.elements, card.defenses, card.basis, card.conclusion, card.tactic].join(' \n '), hints, question), 15000);
  const cites = OpinionX.quoteCheck([card.qualification, card.elements, card.defenses, card.basis, card.conclusion, card.tactic].join('\n'), check.cites || []);
  const qbad = cites.some(c => c.quote_mismatch);
  OpinionX.tagCard(card, arts.map(a => a.text || '').join('\n'));
  if (/^\s*\[?مبدأ عام/.test(card.basis)) { card.conclusion = OpinionX.rajih(card.conclusion); card.direct = card.conclusion }
  const result = { label: 'عقل مسبار يجيب', question, ...card, disclaimer: ASK_DISCLAIMER, badge: qbad && check.badge === 'green' ? 'yellow' : check.badge, cites,
    reasons: check.reasons || [], notice: PUB ? '' : (ground.not_found || ''), domain: ground.domain || [], concepts: ox.concepts, suggest_opinion: PUB,
    grounding: arts.map(a => ({ law_name: a.law_name, article: a.article })), bank_id: ground.bank_id || null };
  if (require('./lib/opinion-gate.js').on()) result.gate_required = true;
  if (_ax) result.excerpts = arts.concat(near).filter(a => a.excerpt).map(a => ({ law: a.law, article: String(a.article), ...a.excerpt }));
  if (_gm !== 'off') {
    /* القرار القانوني من النواة نفسها (لا إعادة تقييم في الواجهة)؛ والشارة القديمة تدل على وجود المواد ونفاذها فقط */
    const SAx = require('./lib/misbar-makanz').splitArticles, LSx = require('./lib/law-status.js');
    result.direct = await require('./lib/decision-core.js').decide({ text: question, raw: _rawJ && _rawJ.direct_answers, sources: arts.concat(near), path: 'ask', mode: _gm, partial: _axPartial, dates: _dates,
      read: async (l, n) => { const d = await misbar.doc(Number(l)); return d && d.body ? String(SAx(d.body).get(Number(n)) || '') : '' },
      lawBlock: async l => { const d = await misbar.doc(Number(l)); return d ? LSx.blockReason(d) : '' }, negativeRules: require('./lib/negative-rules.js').load(),
      ...(_evid ? { evidence: _evid.list } : {}), ...(_elConf ? { elementConfirmations: _elConf } : {}) });
    if (_evid && result.direct) result.direct.evidence_register = { count: _evid.list.length, rejected: _evid.rejected };
    /* الحاسبة الحتمية على أقسام البطاقة أيضاً (البند 2): لا مبلغ يخالف الحساب في أي قسم معروض */
    if (result.direct && result.direct.calculations) { const LCx = require('./lib/labor-calc.js'), cc = { corrections: [], unverified: [] };
      for (const f of ['qualification', 'elements', 'defenses', 'basis', 'conclusion', 'tactic', 'direct']) { if (typeof result[f] !== 'string' || !result[f]) continue;
        const r = LCx.check(result[f], result.direct.calculations); result[f] = r.text; cc.corrections.push(...r.corrections.map(x => ({ field: f, ...x }))); cc.unverified.push(...r.unverified.map(x => ({ field: f, amount: x.amount }))) }
      result.calc_check = cc }
    result.generation = _glog.summary();
    result.badge_scope = 'text_status_only';
    result.badge_note = 'الشارة تدل على وجود المواد ونفاذها فقط، لا على صحة الاستدلال؛ حالة الجواب في «direct».';
  }
  return result;
}

/* «اشرح التعديل» (الموافقة (ب) على «آخر التعديلات»): زر اختياري يشرح أثر التعديل. يُرسل النص الحرفي من القاعدة وحده،
   ويُفحص كل رقم مادة في الشرح على القاعدة كما في «اسأل مسبار». */
const AMEND_SYSTEM = 'أنت مساعد قانوني في القانون الفلسطيني. اشرح للمحامي أثر التعديل التشريعي المعروض: ماذا كان النص، وماذا صار، وما الذي تغيّر عملياً. ' +
  'اعتمد فقط على النصوص المرفقة من قاعدة التشريعات، ولا تذكر مادة أو أداة غير مذكورة فيها، ولا تخترع نصوصاً. اكتب كل مادة بصيغة «المادة (رقم) من <اسم القانون>». ' +
  'أعد JSON فقط بالمفاتيح: direct (سطر أو سطران: خلاصة ما تغيّر)، basis (فقرة قصيرة تقارن النصين)، tactic (أثر عملي واحد على المحامي أو نص فارغ).';
function amendContext(r) {
  const law = (r.law && r.law.title) || '', L = [];
  if (r.kind === 'article') {
    L.push(`القانون: ${law}، المادة (${r.article})`);
    if (r.consolidated) L.push(`النص المدمج في القاعدة: «${r.consolidated}»`);
    for (const h of r.history || []) for (const o of h.ops || []) L.push(`— ${h.title} (${h.date || ''})${o.part ? '، ' + o.part : ''}: «${o.text || o.clause}»`);
  } else if (r.kind === 'instrument') {
    const v = r.instrument || {}; L.push(`الأداة: ${v.title || ''} (${v.date || ''}) — تعدّل: ${(r.laws || []).map(x => x.title).join('، ')}`);
    for (const o of v.ops || []) L.push(`— المادة (${o.article})${o.part ? '، ' + o.part : ''}: «${o.text || o.clause}»`);
  } else if (r.kind === 'law') {
    L.push(`القانون: ${law}`);
    for (const e of r.instruments || []) L.push(`— ${e.title} (${e.date || ''}): المواد ${(e.articles || []).join('، ')}`);
  }
  return L.join('\n').slice(0, 12000);
}
async function explainAmendment(question) {
  const r = await localBridge('/api/internal/makanz-qbank', { question, amend: true }, 45000);
  if (!r || r.kind === 'not_found' || (r.kind === 'article' && !(r.history || []).length) || (r.kind === 'law' && !(r.instruments || []).length)) {
    const e = new Error('لا تعديل في القاعدة يُشرح لهذا السؤال'); e.status = 404; throw e }
  const key = dsKey(); if (!key) { const e = new Error('خدمة «اسأل مسبار» غير مهيأة'); e.status = 503; throw e }
  const out = await MisbarAi.callDeepSeek(key, { system: AMEND_SYSTEM, user: 'السؤال: ' + question + '\n\nالنصوص من القاعدة:\n' + amendContext(r), maxTokens: 900, json: true }, fetch);
  const j = MisbarAi.jparse(out.text) || {};
  const clip = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const card = { direct: clip(j.direct, 400), basis: clip(j.basis, 900), tactic: clip(j.tactic, 500) };
  if (!card.direct) { const e = new Error('لم يُرجع النموذج جواباً صالحاً'); e.status = 502; throw e }
  const hints = [r.law && r.law.id, ...((r.laws || []).map(x => x.id))].filter(Number.isInteger).slice(0, 6);
  const check = await localBridge('/api/internal/makanz-qbank', { verify_text: [card.direct, card.basis, card.tactic].join(' \n '), hint_laws: hints }, 45000);
  return { label: 'عقل مسبار يشرح التعديل', question, ...card, disclaimer: ASK_DISCLAIMER, badge: check.badge, cites: check.cites || [], grounding: [] };
}

/* ── التوجيه ── */
function internalExternalRoute(p) { return p.startsWith('/api/admin/ai/') || ['analyze','reverify-ai','principle','conflict','extract','contract','stt'].some(a=>p==='/api/admin/misbar/'+a); }
async function api(req, res, u) {
  const p = u.pathname, M = req.method, ip = ipOf(req);
  if (M === 'OPTIONS') { res.writeHead(204, CORS); return res.end() }
  if (ED.offline && !internalExternalRoute(p) && (p.startsWith('/api/portal/') || p.startsWith('/api/admin/ai/') || p === '/api/admin/misbar/analyze' || p === '/api/admin/misbar/reverify-ai' || p === '/api/admin/misbar/principle' || p === '/api/admin/misbar/conflict' || p === '/api/admin/misbar/extract' || p === '/api/admin/misbar/contract' || p === '/api/admin/misbar/stt' || (p.startsWith('/api/mizan/') && p !== '/api/mizan/status') || p === '/api/bar/refresh')) return json(res, 403, OFFLINE_ERR);
  /* 2026-11-15 (قرار المالك): الربط مع ميزان متوقف حتى انتهاء التفاهم معهم؛ يُشغَّل بـ mizan_enabled = '1'، والبيانات السابقة تبقى كما هي */
  if (!mizanOn() && p.startsWith('/api/mizan/') && p !== '/api/mizan/status') return json(res, 403, { error: MIZAN_OFF, mizan_off: true });
  /* الباقة: الباحث لا يصل إلى البوابة وميزان والموبايل ومراسلات الموكلين حتى من خارج القائمة */
  if (Plan.blockedApi(planInfo().plan, p)) return json(res, 403, { error: Plan.BLOCK_MSG });
  /* نسخة التجربة: عقل المسبار المباشر وأدوات الصياغة السحابية تُحسب من الحدّ حين تنجح (المختبر وعقل القضية عبر aiConnect) */
  if (planInfo().plan === 'trial' && require('./lib/trial-quota').isCloudRoute(p, M)) { const g = trialQ().gate(); if (g) return json(res, g.status, g.body); res.on('finish', () => { if (res.statusCode === 200) trialQ().inc() }) }
  if (p === '/api/edition') return json(res, 200, { ...ED.pub(), dataId: DATA_ID, plan: { ...planInfo(), ...(planInfo().plan === 'trial' ? { trial: { ...((license.status() || {}).trial || {}), ...(trialQ().info() || {}) } } : {}) }, mizan: mizanOn(), demo: TrialDemo.has(state) || TrialDemo.pending(store, state, planInfo().plan) }); // dataId: تطبيق سطح المكتب لا يلتصق بخادم يعمل على مجلد بيانات آخر
  if (p === '/api/health') return json(res, 200, { ok: true, at: stamp() });
  /* تعريف المكتب لتطبيق الآيفون قبل الدخول (اسمه فقط، دون بيانات موكلين) */
  if (p === '/api/portal/office' && M === 'GET') { const o = officeInfo(); return json(res, 200, { app: 'mithaq', name: o.name || '', city: o.city || '', logo: settings().logo || '' }) }
  if (p === '/api/portal/push-key') return json(res, 200, { enabled: !!webpush, key: vapid ? vapid.publicKey : null });

  // ملفات الرسائل الصوتية والمرفقات (أسماؤها عشوائية غير قابلة للتخمين)
  if (p.startsWith('/api/media/')) {
    /* الملف يُفتح برابط موقّع ساري، أو بجلسة موظف يرى موكل الملف؛ ملفات الأحكام غير المرتبطة بمحادثة لمن يملك صلاحية المكتب كله */
    const f = p.slice(11);
    if (!/^[a-f0-9]{12}\.[a-z0-9]{2,5}$/.test(f)) return json(res, 404, { error: 'الملف غير موجود.' });
    if (!mediaSigned(f, u.searchParams)) {
      const me = auth.fromReq(req), m = msgs.find(x => x.file === f);
      if (!me) return json(res, 403, { error: 'لا تملك صلاحية لهذا الملف.' });
      const caseDoc = (cur().docs || []).some(d => d.file === '/api/media/' + f && (me.cases || []).includes(d.k)); /* مستند قضية رُفع إليها مباشرة */
      if (!auth.can(me, 'all') && !caseDoc && (!m || !canSeeClient(me, m.client))) return json(res, 403, { error: 'لا تملك صلاحية لهذا الملف.' });
    }
    return sendFile(req, res, path.join(MEDIA, f));
  }

  /* ── بوابة الموكل ── */
  if (p.startsWith('/api/portal/') && pBlocked(ip)) return json(res, 429, { error: 'محاولات كثيرة. حاول بعد قليل.' });
  if (p === '/api/portal/login' && M === 'POST') {
    if (throttled(ip)) return json(res, 429, { error: 'محاولات كثيرة. حاول بعد قليل.' });
    const { code } = await jbody(req); const cl = clientByCode(code);
    if (!cl) { pFail(ip); return json(res, 401, { error: 'رمز الدخول غير صحيح. تأكد من الرمز الذي وصلك من المكتب.' }) }
    if (!cl.portal) return json(res, 403, { error: 'البوابة غير مفعّلة لحسابك بعد. تواصل مع المكتب لتفعيلها.' });
    touchClient(cl); audit({ username: 'portal:' + cl.code, action: 'portal.login', entity: 'clients', entity_id: cl.id, detail: { label: cl.name }, ip });
    return json(res, 200, { ok: true, name: cl.name, code: cl.code });
  }
  if (p.startsWith('/api/portal/')) {
    const cl = clientByCode(req.headers['x-client'] || u.searchParams.get('code'));
    if (!cl || !cl.portal) { if (!cl) pFail(ip); return json(res, 401, { error: 'انتهت الجلسة، يرجى الدخول من جديد.' }) }
    const who = { username: 'portal:' + cl.code, ip };
    if (p === '/api/portal/home') return json(res, 200, portalHome(cl));
    if (p === '/api/portal/lawyer-photo' && M === 'GET') {
      const x = Av.parts((store.kv.get('office_photo') || {}).data); if (!x) return json(res, 404, { error: 'لا توجد صورة' });
      const buf = Buffer.from(x.b64, 'base64'); res.writeHead(200, { 'Content-Type': x.type, 'Content-Length': buf.length, 'Cache-Control': 'private, max-age=86400', ...SEC }); return res.end(buf);
    }
    if (p === '/api/portal/profile' && M === 'POST') {
      const b = await jbody(req), ok = v => /^[+\d][\d\s-]{5,19}$/.test(v), clean = v => String(v || '').trim().slice(0, 20);
      const upd = { phone: clean(b.phone), phone2: clean(b.phone2), whatsapp: clean(b.whatsapp) };
      if (Object.values(upd).some(v => v && !ok(v))) return json(res, 400, { error: 'تحقق من الأرقام: أرقام فقط، ويمكن أن تبدأ بـ +' });
      ensureState();
      const c = state.clients.find(x => x.id === cl.id), before = { ...c }; Object.assign(c, upd); c._v = (c._v || 0) + 1; store.putRecord('clients', c, who.username, stampS()); broadcastRecords([{ kind: 'clients', rec: c }], null);
      audit({ ...who, action: 'record.update', entity: 'clients', entity_id: c.id, detail: { label: c.name, fields: Store.diffFields(before, c), via: 'portal' } });
      broadcast('profile', { client: cl.id, ...upd });
      return json(res, 200, upd);
    }
    if (p === '/api/portal/apns-register' && M === 'POST') {
      /* تطبيق الآيفون يسجّل رمز جهازه ليصله التنبيه والتطبيق مغلق؛ off=true عند تسجيل الخروج */
      const b = await jbody(req) || {}; if (!Apns.okToken(b.token)) return json(res, 400, { error: 'رمز جهاز غير صالح' });
      store.kv.set('apns_devices', b.off ? Apns.dropDevice(apnsDevs(), b.token) : Apns.addDevice(apnsDevs(), cl.id, String(b.token).toLowerCase(), b.env, stamp()));
      broadcast('push', pushCount()); return json(res, 200, { ok: true, ready: !!(apnsCfg() || {}).p8 });
    }
    if (p === '/api/portal/push-subscribe' && M === 'POST') {
      const s = await jbody(req); if (!WebPush.okSub(s)) return json(res, 400, { error: 'اشتراك غير صالح' });
      const list = (pushSubs[cl.id] = pushSubs[cl.id] || []); if (!list.some(x => x.endpoint === s.endpoint)) { list.push({ endpoint: s.endpoint, keys: s.keys }); save(PUSH_F, pushSubs); broadcast('push', pushCount()) }
      return json(res, 200, { ok: true });
    }
    if (p === '/api/portal/messages' && M === 'GET') {
      const changed = [];
      if (!u.searchParams.get('peek')) msgs.forEach(m => { if (m.client === cl.id && m.from === 'lawyer' && !m.seen) { m.seen = true; changed.push(m) } });
      if (changed.length) { store.putMessages(changed); broadcast('seen', { client: cl.id }) }
      return json(res, 200, msgs.filter(m => m.client === cl.id).map(pub));
    }
    if (p === '/api/portal/messages' && M === 'POST') {
      const { text } = await jbody(req); const t = String(text || '').trim().slice(0, 4000);
      if (!t) return json(res, 400, { error: 'الرسالة فارغة.' });
      const m = addMsg({ client: cl.id, from: 'client', type: 'text', text: t, ch: 'البوابة' });
      audit({ ...who, action: 'message.receive', entity: 'messages', entity_id: m.id, detail: { client: cl.id, label: cl.name, type: 'text' } });
      return json(res, 201, pub(m));
    }
    if (p === '/api/portal/voice' && M === 'POST') return voice(req, res, u, cl.id, 'client', who);
    if (p === '/api/portal/file' && M === 'POST') return attach(req, res, u, cl.id, 'client', who);
    return json(res, 404, { error: 'not found' });
  }

  /* ── تسجيل الدخول لشاشة المكتب ── */
  if (p === '/api/auth/status') return json(res, 200, { setup: !auth.hasUsers(), local: isLocal(req), office: settings().officeName, lawyer: settings().lawyerName, edition: ED.pub() });
  if (p === '/api/auth/setup' && M === 'POST') {
    if (auth.hasUsers()) return json(res, 409, { error: 'تم إعداد النظام مسبقاً.' });
    if (!isLocal(req)) return json(res, 403, { error: 'إنشاء حساب المدير الأول متاح من جهاز المكتب فقط.' });
    const b = await jbody(req);
    let user; try { user = auth.createUser({ username: b.username, name: b.name, role: 'admin', password: b.password }, stampS()) } catch (e) { return json(res, 400, { error: e.message }) }
    audit({ user_id: user.id, username: user.username, action: 'auth.setup', entity: 'users', entity_id: user.id, detail: { label: user.name }, ip });
    const r = auth.login(b.username, b.password, ip, req.headers['user-agent'], stampS());
    audit({ user_id: user.id, username: user.username, action: 'auth.login', ip });
    return json(res, 200, { user: r.user }, { 'Set-Cookie': sec(req, auth.cookie(r.token)) });
  }
  if (p === '/api/auth/login' && M === 'POST') {
    if (throttled(ip)) return json(res, 429, { error: 'محاولات كثيرة من هذا الجهاز. حاول بعد 10 دقائق.' });
    const b = await jbody(req), r = auth.login(b.username, b.password, ip, req.headers['user-agent'], stampS());
    if (r.error) {
      audit({ user_id: r.user && r.user.id, username: String(b.username || '').slice(0, 40), action: r.locked ? 'auth.locked' : 'auth.login_failed', ip });
      return json(res, 401, { error: r.error });
    }
    audit({ user_id: r.user.id, username: r.user.username, action: 'auth.login', ip });
    return json(res, 200, { user: r.user }, { 'Set-Cookie': sec(req, auth.cookie(r.token)) });
  }
  if (p === '/api/auth/logout' && M === 'POST') {
    const me = auth.fromReq(req); if (me) { auth.logout(me.token); audit({ user_id: me.id, username: me.username, action: 'auth.logout', ip }) }
    return json(res, 200, { ok: true }, { 'Set-Cookie': sec(req, auth.clearCookie()) });
  }

  /* كل ما بعد هذا يتطلب مستخدماً مسجلاً */
  const me = auth.fromReq(req);
  if (!me) return json(res, 401, { error: 'انتهت الجلسة. سجّل الدخول من جديد.', login: true });
  const who = { user_id: me.id, username: me.username, ip };
  const need = what => { if (!auth.can(me, what)) { json(res, 403, { error: 'لا تملك صلاحية لهذا الإجراء.' }); return false } return true };


  // Draft guard credential settings: only the authenticated local admin may save.
  // GET exposes status only, including while the edition is offline.
  if (p === '/api/settings/draft-guard-provider') {
    if (!need('ai')) return;
    if (!DraftGuardKeyStore.localRequest(req,PORT,isLocal)) return json(res,403,{error:'LOCAL_ONLY',legalApproval:false});
    if (M === 'GET') {
      try { return json(res,200,draftGuardProviderStatus(me)); }
      catch (_) { return json(res,503,{error:'SECURE_STORE_UNAVAILABLE',legalApproval:false}); }
    }
    if (M !== 'POST') return json(res,405,{error:'METHOD_NOT_ALLOWED',legalApproval:false});
    if (me.role !== 'admin') return json(res,403,{error:'ADMIN_ONLY',legalApproval:false});
    try {
      const b=await jbody(req,4096);
      draftGuardKeyStore.save(b.provider,b.key);
      return json(res,200,draftGuardProviderStatus(me));
    } catch (e) {
      return json(res,e.message==='INVALID_CONFIG'?400:503,{error:e.message==='INVALID_CONFIG'?'INVALID_CONFIG':'SECURE_STORE_UNAVAILABLE',legalApproval:false});
    }
  }

  if (p === '/api/external-agent/draft-guard' && req.method === 'POST') {
    if (!need('ai')) return;
    let selected,model;
    const fail=(e,aborted=false)=>{
      const d=DraftGuardProvider.diagnostic(e,selected?.provider,model,aborted);
      console.warn('[draft-guard] '+JSON.stringify({at:new Date().toISOString(),status:d.status,...d.body}));
      if(!res.destroyed&&!res.writableEnded)return json(res,d.status,d.body);
    };
    if (!DraftGuardKeyStore.localRequest(req,PORT,isLocal)) return fail(Error('LOCAL_ONLY'));
    if (!draftGuardEnabled()) return fail(Error('PRIVACY_MODE'));
    try { selected=draftGuardProvider(); } catch (_) { return fail(Error('SECURE_STORE_UNAVAILABLE')); }
    if (!selected) return fail(Error('PROVIDER_NOT_CONFIGURED'));
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),120000),stop=()=>ctl.abort();
    res.once('close',stop);
    try {
      model=selected.provider==='openai'?(process.env.MQ_HUJJA_OPENAI_MODEL||'gpt-4.1'):selected.provider==='gemini'?(process.env.MQ_GEMINI_MODEL||'gemini-flash-latest'):selected.provider==='claude'?MisbarAi.AN_MODEL:'deepseek-chat';
      const cfg=DraftGuardProvider.config(selected.provider,model);
      const b=await jbody(req,256*1024);
      const result=await require('./lib/external-draft-guard').review(b,async (args,signal)=>{
        if(!draftGuardEnabled())throw Error('PRIVACY_MODE');
        return boundedResearch(()=>HybridNet.runResearch([cfg.host],draftGuardEnabled,()=>DraftGuardProvider.call(selected,model,args,(url,opts={})=>{
          if(!draftGuardEnabled())throw Error('PRIVACY_MODE');
          const u=new URL(url);
          if(u.hostname!==cfg.host||u.protocol!=='https:'||u.username||u.password||u.port)throw Error('DESTINATION_DENIED');
          return fetch(url,{...opts,redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(58000)])});
        })),draftGuardEnabled);
      },selected.provider,ctl.signal);
      return json(res,200,result);
    } catch(e) { return fail(e,ctl.signal.aborted); }
    finally {clearTimeout(timer);res.removeListener('close',stop);}
  }

  /* Isolated Misbar research routes. */
  if (['/api/deepseek-analyze','/api/external-agent/tool','/api/external-agent/test','/api/case-branch','/api/qanoon/provider-status'].includes(p)) {
    if (!need('ai')) return;
    if (!isLocal(req) || (req.headers.origin && !['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))) return json(res,403,{error:'LOCAL_ONLY',legalApproval:false});
    const selected=hybridProvider(),provider=selected?.provider,blocked=!hybridOn();
    if(p==='/api/qanoon/provider-status'){
      if(M!=='GET')return json(res,405,{error:'METHOD_NOT_ALLOWED'});
      return json(res,200,{configured:!!provider&&!blocked,provider:!blocked?provider||null:null,expanded:hybridFactsOn()&&!!provider,legalApproval:false});
    }
    if(M!=='POST')return json(res,405,{error:'METHOD_NOT_ALLOWED'});
    if(p==='/api/case-branch'){
      const b=await jbody(req,256*1024),f=String(b.facts||'').trim();
      if(f.length<15)return json(res,400,{error:'invalid_legal_input'});
      const c=await superviseBranch(f);return json(res,200,{content:{primary:c?.primaryBranch||'auto',secondary:c?.secondaryBranches||[],reason:c?.label||'غير محسوم',quotes:[]},branchGuard:c,legalApproval:false});
    }
    if(blocked)return json(res,403,{error:'PRIVACY_MODE',message:'محلي فقط',legalApproval:false});
    if(!provider)return json(res,503,{error:'PROVIDER_NOT_CONFIGURED',message:'\u0644\u0645 \u064a\u064f\u0636\u0628\u0637 \u0645\u0632\u0648\u062f \u0641\u064a \u0645\u064a\u062b\u0627\u0642',legalApproval:false});
    const b=await jbody(req,256*1024);
    const askOnly=p==='/api/external-agent/tool'&&b.toolId==='ask_misbar';
    if(p!=='/api/external-agent/test'&&!askOnly&&!hybridFactsOn())return json(res,403,{error:'EXTERNAL_CONSENT_REQUIRED',message:'يلزم حفظ الإذن العام للتحليل الموسع في الإعدادات',legalApproval:false});
    const ctl=new AbortController();
    const timer=setTimeout(()=>ctl.abort(),p==='/api/deepseek-analyze'?600000:100000);
    const stop=()=>ctl.abort();res.once('close',stop);
    try{
      const engine=require('./lib/qanoon-ai-engine-8083.cjs');
      const key=selected.key;
      const call=async args=>{
        if(ctl.signal.aborted)throw Error('TIMEOUT');
        if(!hybridOn()||(p!=='/api/external-agent/test'&&!askOnly&&!hybridFactsOn()))throw Error('PRIVACY_MODE');
        const signal=args.signal?AbortSignal.any([ctl.signal,args.signal]):ctl.signal;
        const fetcher=(url,opts)=>{const u=new URL(url);if(u.protocol!=='https:'||u.hostname!==providerHosts[provider]||u.username||u.password||u.port||!hybridOn())throw Error('DESTINATION_DENIED');return HybridNet.runResearch([providerHosts[provider]],hybridOn,()=>fetch(url,{...opts,signal,redirect:'error'}));};
        const params={system:args.system,user:args.user,maxTokens:Math.min(args.maxTokens||3200,8192),json:true};
        let r;
        try{
          r=provider==='openai'?await require('./lib/hujja-provider').callOpenAI(key,params,fetcher,process.env.MQ_HUJJA_OPENAI_MODEL||'gpt-4.1'):provider==='gemini'?await MisbarAi.callGemini(key,params,fetcher,process.env.MQ_GEMINI_MODEL||undefined):provider==='claude'?await MisbarAi.callClaude(key,params,fetcher):await MisbarAi.callDeepSeek(key,params,fetcher,dsModelNow());
        }catch(e){if(signal.aborted)throw Error('TIMEOUT');if(e.kind==='auth')throw Error('PROVIDER_HTTP_401');if(e.kind==='busy')throw Error('PROVIDER_HTTP_429');throw Error('PROVIDER_UNAVAILABLE')}
        const data=MisbarAi.jparse(r.text);if(!data||typeof data!=='object')throw Error('INVALID_JSON');
        return {data,usage:{promptTokens:r.usage?.in||0,completionTokens:r.usage?.out||0,totalTokens:(r.usage?.in||0)+(r.usage?.out||0)}};
      };
      if(p==='/api/external-agent/test'){
        const r=await call({system:'Return JSON only.',user:'{"ok":true}',maxTokens:128});
        return json(res,200,{ok:r.data.ok===true,provider,legalApproval:false});
      }
      const clip=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
      const pii=require('./lib/misbar-pii');const rawQuestion=clip(b.customInput,6000),rawFacts=clip(b.facts,30000);const masked=pii.prepare({question:rawQuestion,facts:rawFacts}).input;const question=masked.question;
      const ask=p==='/api/external-agent/tool'&&b.toolId==='ask_misbar';
      const clean={facts:ask?question:masked.facts,jurisdiction:'west_bank',branch:clip(b.branch,40)||'auto',factDate:clip(b.factDate,10)||null,perspective:clip(b.perspective,30),toolId:clip(b.toolId,50),customInput:question,partiesContext:'',datesAndAmounts:'',availableDocuments:'',apiKey:'MITHAQ_SERVER_MANAGED',provider,externalConsent:true};
      if((b.jurisdiction&&b.jurisdiction!=='west_bank')||!clean.facts)return json(res,400,{error:'invalid_legal_input',legalApproval:false});
      if(p==='/api/case-branch'){
        if(clean.facts.length<25)return json(res,400,{error:'invalid_legal_input'});
        const prompt=engine.buildBranchPrompt(clean.facts),r=await call({...prompt,maxTokens:600});
        return json(res,200,{content:engine.guardBranch(clean.facts,r.data),legalApproval:false});
      }
      const branchGuard=await superviseBranch(ask?rawQuestion:rawFacts);
      clean.branch=branchGuard?.primaryBranch||'auto';clean.branchGuard=branchGuard;
      return await engine.create(DATA).handle(p,clean,res,call,(status,j)=>{
        if(!res.destroyed&&!res.writableEnded)return json(res,status,{...j,provider,legalApproval:false,legal_verification_performed:false,outputState:'CANDIDATE'});
      });
    }catch(e){if(!res.destroyed&&!res.writableEnded)return json(res,ctl.signal.aborted?504:502,{error:'VERIFICATION_OR_PROVIDER_FAILED',code:ctl.signal.aborted?'TIMEOUT':'PROVIDER_UNAVAILABLE',legalApproval:false});}
    finally{clearTimeout(timer);res.removeListener('close',stop);}
  }

  if (p.startsWith('/api/hujjah/')) {
    if (!need('ai')) return;
    if (!hujjahIntegration) return json(res, 503, {error:'HUJJAH_DISABLED',legalApproval:false});
    return hujjahIntegration.handle(req,res);
  }
  /* مختبر الحجة — المرحلة الخامسة (اعتماد 2026-11-18 15:49): خلف MQ_ARGUMENT_LAB=on (مطفأة افتراضياً)، للمسؤول وحده، قضية اصطناعية فقط */
  if (p === '/api/admin/argument-lab') { const AL = require('./lib/argument-lab-page.js'); if (!AL.on()) return json(res, 404, { error: 'غير موجود' }); if (!need('manage')) return; res.writeHead(200, AL.headers()); return res.end(AL.html({ arts: u.searchParams.get('arts') })) }
  /* مركز التقارير (2026-11-17، خلف MQ_REPORTS=on، مغلق افتراضياً): الصلاحيات وعزل القضايا في lib/report-routes.js */
  if(p==='/api/reports-enabled')return json(res,200,{enabled:reportsOn()});
  if (p === '/api/reports' || p.startsWith('/api/reports/')) { if (!reportsOn()) return json(res, 404, { error: 'مركز التقارير غير مفعّل' });
    const r = await require('./lib/report-routes.js').handle({ M, p, body: M === 'POST' ? ((await jbody(req)) || {}) : {}, query: Object.fromEntries(u.searchParams), me }, reportDeps());
    if (r.raw) { res.writeHead(r.status, { ...r.headers, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }); return res.end(r.raw) } return json(res, r.status, r.body) }

  /* Secure local comparison vault: authenticated office use only.
     Strict allow-list and fixed directory; no facts or full reports persisted. */
  if (p === '/api/admin/misbar/comparisons' && (M === 'POST' || M === 'GET')) {
    if (!need('ai')) return;
    const vault = require('./lib/comparison-store');
    if (M === 'GET') return json(res, 200, {
      ok: true, stored_at: vault.DIR,
      comparisons: vault.list(u.searchParams.get('limit') || 30)
    });
    try {
      const input = await jbody(req, vault.MAX_BODY);
      const result = vault.save(input, me.username);
      audit({ ...who, action: 'misbar.comparison_saved',
        entity: 'comparison', entity_id: result.id,
        detail: { file_name: result.file_name, entries: result.entries } });
      return json(res, 201, result);
    } catch (error) {
      if (error && error.status === 400) return json(res, 400, { error: error.message });
      if (error && (error.message || '').includes('too large')) return json(res, 413, { error: 'ملف المقارنة أكبر من المسموح.' });
      return json(res, 500, { error: 'تعذّر حفظ المقارنة داخل مجلد المشروع.' });
    }
  }

  if (p === '/api/auth/me') return json(res, 200, { user: { ...me, token: undefined }, roles: Object.fromEntries(Object.entries(auth.ROLES).map(([k, v]) => [k, v.label])), perms: Object.fromEntries(Object.entries(Perms.PERMS).map(([k, v]) => [k, v.label])), rolePerms: Object.fromEntries(Object.keys(auth.ROLES).map(k => [k, Perms.permsOf({ role: k })])), settings: settings(), edition: ED.pub() });
  if (p === '/api/me/password' && M === 'POST') {
    const b = await jbody(req);
    if (!auth.checkPassword(me.id, b.current)) return json(res, 400, { error: 'كلمة المرور الحالية غير صحيحة.' });
    try { auth.setPassword(me.id, b.password, false) } catch (e) { return json(res, 400, { error: e.message }) }
    audit({ ...who, action: 'user.password_change', entity: 'users', entity_id: me.id });
    return json(res, 200, { ok: true });
  }

  // البث المباشر لشاشة المكتب
  if (p === '/api/stream') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 3000\n\n'); streams.set(res, me); req.on('close', () => streams.delete(res)); return;
  }

  /* ── تطبيق المحامي للجوال (lawyer/): بيانات مضغوطة من الحالة نفسها وقاعدة البيانات نفسها ── */
  if (p.startsWith('/api/admin/mobile/')) {
    const a = p.slice(18), S = cur() || {}, can = w => auth.can(me, w);
    if (a === 'home' && M === 'GET') { const o = officeInfo(); return json(res, 200, { ...LawyerMobile.home(S, me, can), user: { id: me.id, name: me.name, username: me.username, role: me.role }, office: { name: o.name || '', lawyer: o.lawyer || '', logo: settings().logo || '' }, push: !!webpush }) }
    if (a === 'cases' && M === 'GET') return json(res, 200, LawyerMobile.cases(S, me, can, u.searchParams.get('q') || ''));
    if (a === 'case' && M === 'GET') { const r = LawyerMobile.caseFile(S, store.kv, me, can, String(u.searchParams.get('k') || '')); return r ? json(res, 200, r) : json(res, 404, { error: 'القضية غير موجودة أو لا تملك صلاحية لها.' }) }
    if (a === 'doc' && M === 'GET') { const r = LawyerMobile.docText(S, me, can, String(u.searchParams.get('id') || '')); return r ? json(res, 200, r) : json(res, 404, { error: 'المستند غير موجود.' }) }
    if (a === 'alerts' && M === 'GET') return json(res, 200, { alerts: LawyerMobile.alerts(S, me, can), now: Date.now() });
    if (a === 'task-done' && M === 'POST') {
      if (!need('write')) return; ensureState();
      const b = await jbody(req), d = (state.deadlines || []).find(x => x.id === String(b.id || ''));
      if (!d) return json(res, 404, { error: 'المهمة غير موجودة.' });
      if (!LawyerMobile.visibleCases(state, me, can).some(k => k.id === d.k)) return json(res, 403, { error: 'لا تملك صلاحية لهذه القضية.' });
      const rec = { ...d, done: b.done !== false, _v: (d._v || 0) + 1 };
      store.putRecord('deadlines', rec, me.username, stampS()); Object.assign(d, rec);
      broadcastRecords([{ kind: 'deadlines', rec }], null);
      audit({ ...who, action: 'record.update', entity: 'deadlines', entity_id: d.id, detail: { label: d.title, fields: ['done'], via: 'mobile' } });
      return json(res, 200, { ok: true, id: d.id, done: rec.done });
    }
    if (a === 'push-key' && M === 'GET') return json(res, 200, { enabled: !!webpush, key: vapid ? vapid.publicKey : null });
    if (a === 'push-subscribe' && M === 'POST') {
      const s = await jbody(req); if (!WebPush.okSub(s)) return json(res, 400, { error: 'اشتراك غير صالح' });
      const list = (pushSubs['u:' + me.id] = pushSubs['u:' + me.id] || []); if (!list.some(x => x.endpoint === s.endpoint)) { list.push({ endpoint: s.endpoint, keys: s.keys }); save(PUSH_F, pushSubs) }
      return json(res, 200, { ok: true, devices: list.length });
    }
    if (a === 'push-unsubscribe' && M === 'POST') { const s = await jbody(req); pushSubs['u:' + me.id] = (pushSubs['u:' + me.id] || []).filter(x => x.endpoint !== (s && s.endpoint)); save(PUSH_F, pushSubs); return json(res, 200, { ok: true }) }
    if (a === 'push-test' && M === 'POST') { if (!webpush) return json(res, 503, { error: 'خدمة الإشعارات غير مفعّلة على الخادم.' }); pushTo('u:' + me.id, { title: 'تجربة التنبيه', body: 'هكذا تصلك تنبيهات الجلسات والمهل حتى والتطبيق مغلق.', tag: 'mq-test', url: './' }); return json(res, 200, { ok: true, devices: (pushSubs['u:' + me.id] || []).length }) }
    return json(res, 404, { error: 'غير موجود' });
  }

  /* الإعدادات */
  /* التقويم القضائي للمكتب: الراحة الأسبوعية والعطل المعتمدة والعطلة القضائية (legal-calendar.js) */
  if (p === '/api/admin/calendar' && M === 'GET') return json(res, 200, store.kv.get('calendar', { rest: [5], holidays: [], recess: [] }));
  if (p === '/api/admin/calendar' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req), okD = v => /^\d{4}-\d\d-\d\d$/.test(String(v || '')), tx = (v, n) => String(v || '').trim().slice(0, n);
    const cal = { rest: [...new Set((Array.isArray(b.rest) ? b.rest : [5]).map(Number).filter(n => n >= 0 && n <= 6))],
      holidays: (Array.isArray(b.holidays) ? b.holidays : []).filter(x => x && okD(x.date) && tx(x.name, 80)).slice(0, 400).map(x => ({ date: x.date, name: tx(x.name, 80) })),
      recess: (Array.isArray(b.recess) ? b.recess : []).filter(x => x && okD(x.from) && okD(x.to) && x.to >= x.from).slice(0, 10).map(x => ({ from: x.from, to: x.to, note: tx(x.note, 120) })) };
    store.kv.set('calendar', cal); audit({ ...who, action: 'calendar.update', detail: { holidays: cal.holidays.length, recess: cal.recess.length } });
    return json(res, 200, cal);
  }
  /* مدقق الاستدلال: إعادة تقييم أركان المواد بعد إضافة واقعة ناقصة (فحص قواعد فقط، دون إرسال أي نص للنموذج) */
  if (p === '/api/admin/misbar/reverify' && M === 'POST') {
    if (!need('ai')) return;
    const b = await jbody(req), r = b && b.result && typeof b.result === 'object' ? b.result : {};
    let autoTx = {}; try { const EL = require('./lib/misbar-elements.js'), MK = require('./lib/misbar-makanz'); for (const x of (Array.isArray(r.rule_statutes) ? r.rule_statutes.slice(0, 20) : [])) { const id = Number(String(x.source_id || '').replace(/\D/g, '')), art = String(x.article || '').match(/\d+/); if (!id || !art || !EL.AUTO_LAWS.has(id) || autoTx[id + ':' + art[0]]) continue; const d = await misbar.doc(id), m = d && d.body ? MK.splitArticles(d.body) : null, t = m && (m.get ? m.get(Number(art[0])) : m[art[0]]); if (t) autoTx[id + ':' + art[0]] = typeof t === 'string' ? t : (t.text || '') } } catch (e) { }
    try { return json(res, 200, require('./lib/misbar-reasoning.js').verify({ rule_statutes: Array.isArray(r.rule_statutes) ? r.rule_statutes.slice(0, 20) : [], application: String(r.application || '').slice(0, 8000), arguments_for: Array.isArray(r.arguments_for) ? r.arguments_for.slice(0, 20) : [], conclusion: r.conclusion }, String(b.facts || '').slice(0, 20000), { criminal: r.criminal_mode === 'accused' || !!b.criminal, autoText: (l, a2) => autoTx[l + ':' + a2] || '' })) } catch (e) { return json(res, 400, { error: 'تعذّر إعادة التقييم' }) }
  }
  /* المستشار التفاعلي (طلب المستشار 2026-11-12 07:16) — نسخة أولى للعرض: سؤال في سياق القضية المفتوحة، ومواد المحرك المحلي تُقرأ ولا تُعدَّل */
  if ((p === '/api/advisor' || p === '/api/admin/misbar/advisor') && M === 'POST') {
    if (!need('ai')) return;
    if (ED.offline && !hybridOn()) return json(res, 403, OFFLINE_ERR);
    if (!misbarMakanz || typeof misbarMakanz.advisor !== 'function') return json(res, 503, { error: 'المستشار التفاعلي غير متاح على هذا الجهاز.' });
    const b = (await jbody(req, 96 * 1024)) || {};
    let ground = [];
    if (String(b.message || '').trim().length >= 3) { try { const q = (String(b.message || '').slice(0, 400) + '\n' + String((b.case_context || {}).facts || '').slice(0, 500)).trim(); ground = ((await localBridge('/api/internal/makanz-qbank', { question: q, ground: true }, 45000)).articles || []).slice(0, 6) } catch (e) { ground = [] } }
    const r = await misbarMakanz.advisor({ ...b, ground: ground.map(a => ({ source_id: a.law, article: a.article, law: a.law_name })) }, me);
    /* ربط مختبر الحجة بالمحرك (2026-11-18 06:35) — للعرض فقط، خلف MQ_ADVISOR_GATE (مطفأة افتراضياً) */
    if (r.status === 200 && r.body && require('./lib/advisor-gate.js').on()) { try { const eg = require('./lib/advisor-gate.js').review(r.body, { dates: require('./lib/legal-review.js').datesFrom(b) }); if (eg) r.body.engine = eg } catch (e) {} }
    return json(res, r.status, r.body);
  }
  /* 1.1.23 مستكشف الرسم البياني ومدير الأسهم (طلب المشرف 2026-11-17): للمسؤول وحده. الملف المرفق لا يُكتب فيه؛ نسخة المكتب في مجلد البيانات،
     كل تعديل مسودة حتى الاعتماد، ولا سهم بلا مادة موجودة في الفهرس، ونسخة قبل كل كتابة، وقيد في سجل التدقيق، وإعادة تحميل الرسم بعدها */
  
  /* أنطولوجيا التشريعات الفلسطينية (هايدرا V2.5) المربوطة محلياً */
  if (p === '/api/hydra/ontology' && M === 'GET') {
    try { return json(res,200,require('./lib/hydra-unified-explorer.cjs').data); }
    catch(err){return json(res,500,{error:'تعذر تحميل أنطولوجيا هايدرا الموحدة'});}
  }
  if (p === '/api/hydra/browser.js' && M === 'GET') {
    const h=require('./lib/hydra-unified-explorer.cjs');
    res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Hydra-Source-SHA256':h.sha256});
    return res.end(h.browser());
  }

  if (p === '/api/admin/graph' || p.startsWith('/api/admin/graph/')) {
    if (!need('manage')) return;
    if (!legalGraph) return json(res, 503, { error: 'الرسم البياني القانوني غير متاح' });
    const GS = require('./lib/graph-store.js'), artOf = (l, n) => (artIndex && artIndex.ready() ? artIndex.article(l, n) : undefined);
    const gs = GS.create({ seed: path.join(ROOT, 'config', 'legal_graph.json'), file: path.join(DATA, 'legal_graph.json'), histDir: path.join(DATA, 'graph-history'), article: artOf });
    const sp = p.split('/').slice(4), qs = new URL(req.url, 'http://x').searchParams;
    if (M === 'GET' && !sp.length) { const d = gs.doc(), laws = {};
      for (const e of d.edges) { const s = e.source || {}; if (s.law && !laws[s.law]) { const a = artOf(s.law, s.article); if (a && a.law_name) laws[s.law] = a.law_name } }
      return json(res, 200, { nodes: d.nodes, edges: d.edges, rev: d.rev || 0, updated_at: d.updated_at || '', updated_by: d.updated_by || '', status: legalGraph.status(), invalid: legalGraph.invalid(), laws, index_ready: !!(artIndex && artIndex.ready()), labels: { types: GS.TYPE_AR, nodes: GS.NODE_AR, status: GS.STATUS_AR } }) }
    if (M === 'GET' && sp[0] === 'article') { const a = artOf(qs.get('law'), qs.get('no')); if (a === undefined) return json(res, 503, { error: 'فهرس المواد غير جاهز بعد' }); return a ? json(res, 200, a) : json(res, 404, { error: 'المادة غير موجودة في الفهرس' }) }
    if (M === 'GET' && sp[0] === 'history') return json(res, 200, { history: gs.history().reverse() });
    if (M !== 'POST') return json(res, 404, { error: 'غير موجود' });
    const b = await jbody(req), user = me.name || me.username;
    let r, act;
    if (sp[0] === 'edge' && !sp[1]) { r = gs.addEdge(b, user); act = 'add' }
    else if (sp[0] === 'edge' && !sp[2]) { r = gs.updateEdge(sp[1], b, user); act = 'update' }
    else if (sp[0] === 'edge' && sp[2] === 'approve') { r = gs.approve(sp[1], user); act = 'approve' }
    else if (sp[0] === 'edge' && sp[2] === 'disable') { r = gs.disable(sp[1], b && b.reason, user); act = 'disable' }
    else if (sp[0] === 'edge' && sp[2] === 'enable') { r = gs.enable(sp[1], user); act = 'enable' }
    else if (sp[0] === 'node') { r = gs.addNode(b, user); act = 'node' }
    else if (sp[0] === 'revert') { r = gs.revert(b && b.name, user); act = 'revert' }
    else return json(res, 404, { error: 'غير موجود' });
    if (!r.error) { try { legalGraph.load() } catch (e) { }
      const e = r.edge || {}; audit({ ...who, action: 'graph.' + act, entity: 'graph', entity_id: String(e.id || (r.node && r.node.id) || (b && b.name) || ''), detail: e.id ? { from: e.from, type: e.type, to: e.to, law: (e.source || {}).law, article: (e.source || {}).article, rule: (e.source || {}).rule, reason: e.disabled_reason } : { node: r.node && r.node.id, name: b && b.name } }) }
    return json(res, r.error ? 400 : 200, r);
  }
  /* قاموس المرادفات القانونية: عرض وبحث وفلترة وإضافة وتعديل وحذف (للمسؤول) */
  if (p === '/api/admin/synonyms' || p.startsWith('/api/admin/synonyms/')) {
    if (!need('manage')) return;
    if (!thesaurus) return json(res, 503, { error: 'قاموس المرادفات غير متاح' });
    const sp = p.split('/'), sid = sp[4] || '', del = sp[5] === 'delete', qs = new URL(req.url, 'http://x').searchParams;
    if (M === 'GET' && sid === 'export') { const rows = thesaurus.exportAll(); audit({ ...who, action: 'synonyms.export', entity: 'synonyms', detail: { records: rows.length } }); return json(res, 200, { rows }) }
    if (M === 'GET' && !sid) return json(res, 200, { ...thesaurus.list({ q: qs.get('q') || '', source: qs.get('source') || '', status: qs.get('status') || '', limit: Number(qs.get('limit')) || 60, offset: Number(qs.get('offset')) || 0 }), stats: thesaurus.stats() });
    if (M !== 'POST') return json(res, 404, { error: 'غير موجود' });
    const b = await jbody(req);
    const r = !sid ? thesaurus.add(b, me.username) : del ? thesaurus.remove(sid) : thesaurus.update(sid, b, me.username);
    if (!r.error) audit({ ...who, action: !sid ? 'synonyms.add' : del ? 'synonyms.delete' : 'synonyms.update', entity: 'synonyms', entity_id: String(r.id || sid), detail: { label: [b.term, b.synonym].filter(Boolean).join(' = '), enabled: b.enabled } });
    return json(res, r.error ? 400 : 200, r);
  }

  /* Misbar legislative verification: three isolated endpoints. */
  if (p === '/api/legislation/verify-currency' || p === '/api/legislation/verify-firecrawl' || p === '/api/legislation/firecrawl/test') {
    const localCheck = p === '/api/legislation/verify-currency';
    const testKey = p === '/api/legislation/firecrawl/test';
    if (M !== 'POST') return json(res,405,{error:'\u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u0637\u0644\u0628 \u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d\u0629',legalApproval:false});
    if (!isLocal(req) || (req.headers.origin && !['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))) return json(res,403,{error:'\u0627\u0644\u062a\u062d\u0642\u0642 \u0645\u062a\u0627\u062d \u0645\u0646 \u0648\u0627\u062c\u0647\u0629 \u0645\u064a\u062b\u0627\u0642 \u0627\u0644\u0645\u062d\u0644\u064a\u0629 \u0641\u0642\u0637',legalApproval:false});
    if (!localCheck && ED.offline&&!hybridOn()) return json(res,403,{error:'\u0627\u0644\u0646\u0633\u062e\u0629 \u0645\u0639\u0632\u0648\u0644\u0629 \u0639\u0646 \u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a',legalApproval:false});
    try {
      const b = await jbody(req,24*1024);
      const bridge = require('./lib/qanoon-validity-bridge.cjs').create(DATA);
      const laws = Array.isArray(b.laws) ? b.laws.map(x=>({lawName:typeof x?.lawName==='string'?x.lawName:'',articleNumber:typeof x?.articleNumber==='string'||typeof x?.articleNumber==='number'?String(x.articleNumber):'',year:typeof x?.year==='string'||typeof x?.year==='number'?String(x.year):''})) : [];
      if (localCheck) return json(res,200,bridge.local({laws,jurisdiction:b.jurisdiction,eventDate:b.eventDate}));
      const apiKey = '';
      const fcResearch=fn=>ED.offline?HybridNet.runResearch(['api.firecrawl.dev'],hybridOn,fn):fn();
      if (testKey) {
        if (apiKey) return json(res,200,await bridge.testKey({apiKey}));
        const r=await fcResearch(()=>require('./lib/firecrawl-bridge-8083.cjs').create(DATA).run(11157,false));
        return json(res,200,{ok:true,provider:'firecrawl',source_url:r.source_url,legalApproval:false});
      }
      if (b.jurisdiction && b.jurisdiction !== 'west_bank') return json(res,400,{error:'\u0646\u0637\u0627\u0642 \u0627\u0644\u0628\u062d\u062b \u0647\u0648 \u0627\u0644\u0636\u0641\u0629 \u0627\u0644\u063a\u0631\u0628\u064a\u0629 \u0641\u0642\u0637',legalApproval:false});
      return json(res,200,await fcResearch(()=>bridge.live({laws,apiKey,externalConsent:b.externalConsent===true})));
    } catch(e) {
      const codes=['CONSENT_REQUIRED','INVALID_REFERENCES','NO_VALID_LOCAL_REFERENCE','TOO_MANY_REFERENCES','INVALID_KEY','KEY_MISSING','HTTP_401','HTTP_403','HTTP_429','FIRECRAWL_HTTP_401','FIRECRAWL_HTTP_403','FIRECRAWL_HTTP_429','NO_OFFICIAL_SOURCE','NO_VERIFIED_TITLE_MATCH','AMBIGUOUS_SOURCE'];
      const code=codes.includes(e.message)?e.message:'VERIFICATION_FAILED';
      const messages={CONSENT_REQUIRED:'\u064a\u0644\u0632\u0645 \u0637\u0644\u0628 \u0635\u0631\u064a\u062d \u0644\u0644\u062a\u062d\u0642\u0642 \u0627\u0644\u062e\u0627\u0631\u062c\u064a',INVALID_REFERENCES:'\u062d\u062f\u062f \u0645\u0631\u0627\u062c\u0639 \u062a\u0634\u0631\u064a\u0639\u064a\u0629 \u0635\u0627\u0644\u062d\u0629',NO_VALID_LOCAL_REFERENCE:'\u0644\u0645 \u062a\u062a\u0637\u0627\u0628\u0642 \u0627\u0644\u0645\u0631\u0627\u062c\u0639 \u0645\u0639 \u0627\u0644\u0645\u062f\u0648\u0646\u0629 \u0627\u0644\u0645\u062d\u0644\u064a\u0629',TOO_MANY_REFERENCES:'\u0639\u062f\u062f \u0627\u0644\u0645\u0631\u0627\u062c\u0639 \u064a\u062a\u062c\u0627\u0648\u0632 \u0627\u0644\u062d\u062f \u0627\u0644\u0645\u0633\u0645\u0648\u062d',INVALID_KEY:'\u0635\u064a\u063a\u0629 \u0627\u0644\u0645\u0641\u062a\u0627\u062d \u063a\u064a\u0631 \u0635\u0627\u0644\u062d\u0629',KEY_MISSING:'\u0645\u0641\u062a\u0627\u062d Firecrawl \u063a\u064a\u0631 \u0645\u062d\u0641\u0648\u0638',NO_OFFICIAL_SOURCE:'\u0644\u0645 \u064a\u0639\u062b\u0631 \u0627\u0644\u0628\u062d\u062b \u0639\u0644\u0649 \u0645\u0635\u062f\u0631 \u0631\u0633\u0645\u064a',NO_VERIFIED_TITLE_MATCH:'\u0644\u0645 \u062a\u062b\u0628\u062a \u0645\u0637\u0627\u0628\u0642\u0629 \u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062a\u0634\u0631\u064a\u0639',AMBIGUOUS_SOURCE:'\u062a\u0639\u062f\u062f\u062a \u0627\u0644\u0645\u0635\u0627\u062f\u0631 \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629'};
      return json(res,400,{error:messages[code]||'\u062a\u0639\u0630\u0631 \u0625\u062a\u0645\u0627\u0645 \u0627\u0644\u062a\u062d\u0642\u0642\u061b \u0631\u0627\u062c\u0639 \u0625\u0639\u062f\u0627\u062f\u0627\u062a \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0623\u0648 \u0627\u0644\u0645\u0631\u0627\u062c\u0639',code,legalApproval:false});
    }
  }

  if (p === '/api/settings/firecrawl') {
    if(!need('manage'))return;
    if(!isLocal(req))return json(res,403,{error:'الإعدادات محلية فقط'});
    res.setHeader('Cache-Control','no-store');
    try{
      const F=require('./lib/firecrawl-bridge-8083.cjs').create(DATA);
      if(M==='GET')return json(res,200,{...F.status(),offline:ED.offline&&!hybridOn()});
      if(M!=='POST')return json(res,405,{error:'طريقة الطلب غير مسموحة'});
      if(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))return json(res,403,{error:'مصدر الطلب غير مسموح'});
      const b=await jbody(req,4096);
      if(b.action==='save')return json(res,200,F.save(b.key));
      if(ED.offline&&!hybridOn())return json(res,403,{error:'محلي فقط'});
      const runFire=(id,persist)=>ED.offline?HybridNet.runResearch(['api.firecrawl.dev'],hybridOn,()=>F.run(id,persist)):F.run(id,persist);
      if(b.action==='test')return json(res,200,await runFire(11157,false));
      if(b.action==='run')return json(res,200,await runFire(b.law_id,true));
      return json(res,400,{error:'طلب غير صالح'});
    }catch(e){
      const msgs={KEY_MISSING:'احفظ مفتاح Firecrawl أولاً',INVALID_KEY:'صيغة المفتاح غير صالحة',ENCRYPTION_FAILED:'تعذر التشفير باستخدام ويندوز',HTTP_401:'المفتاح غير صالح أو غير مصرح به',HTTP_403:'رفضت الخدمة الطلب',HTTP_429:'تم بلوغ حد الاستخدام',UNSUPPORTED_LAW:'معرّف التشريع غير موجود في الفهرس الفلسطيني',SOURCE_NOT_VERIFIED:'لم يتحقق مصدر النص',TITLE_MISMATCH:'عنوان التشريع لا يطابق السجل',TITLE_MISSING:'عنوان التشريع المحلي غير متاح',NO_OFFICIAL_SOURCE:'لم يعثر البحث على صفحة رسمية لهذا التشريع',NO_VERIFIED_TITLE_MATCH:'لم تتحقق مطابقة عنوان التشريع بالمصدر الرسمي',AMBIGUOUS_SOURCE:'وجدت أكثر من صفحة مطابقة؛ يلزم فحص الهوية'};
      return json(res,400,{error:msgs[e.message]||'تعذر تنفيذ طلب Firecrawl؛ تحقق من الاتصال والإعدادات'});
    }
  }
  if (p === '/api/settings/legislative-update-055') {
    if(!need('manage'))return;
    if(!isLocal(req))return json(res,403,{error:'الإعدادات محلية فقط'});
    const U=require('./lib/legislative-update-055.cjs');
    try{
      res.setHeader('Cache-Control','no-store');
      if(M==='GET')return json(res,200,U.status(store,DATA));
      if(M!=='POST')return json(res,405,{error:'طريقة الطلب غير مسموحة'});
      if(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))return json(res,403,{error:'مصدر الطلب غير مسموح'});
      const b=await jbody(req,8192);
      if(b.action==='schedule'){if(ED.offline&&b.scheduled)return json(res,403,{error:'محلي فقط'});U.configure(store,b);return json(res,200,U.status(store,DATA));}
      if(b.action==='run'){if(ED.offline)return json(res,403,{error:'محلي فقط'});const check=await U.run(store,DATA,{law_id:b.law_id??null});return json(res,200,{check,...U.status(store,DATA)});}
      return json(res,400,{error:'طلب غير صالح'});
    }catch(e){return json(res,400,{error:'تعذر تحديث سجل التشريعات. تحقق من معرّف التشريع والمصادر.'});}
  }
  if (p === '/api/settings/force-sources-045') {
    if(!need('manage'))return;
    if(!isLocal(req))return json(res,403,{error:'Local settings only.'});
    const F=require('./lib/legislative-reference-049.cjs'),oldF=require('./lib/legislative-reference-045.cjs');
    try {
      res.setHeader('Cache-Control','no-store');
      if(M==='GET')return json(res,200,F.status(store,DATA));
      if(M!=='POST')return json(res,405,{error:'Method not allowed.'});
      if(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))return json(res,403,{error:'Invalid origin.'});
      const b=await jbody(req,24*1024);
      if(b.action==='configure'){F.configure(store,b);audit({...who,action:'settings.force_sources',entity:'settings',detail:{enabled:F.config(store)}});return json(res,200,F.status(store,DATA));}
      if(b.action==='credential'){F.saveCredential(store,b.source,b.username,b.password);audit({...who,action:'settings.force_account',entity:'settings',detail:{source:b.source}});return json(res,200,F.status(store,DATA));}
      if(b.action==='observe'){const x=oldF.record({data:DATA,runtime:path.join(ROOT,'analysis-runtime'),store,body:b});audit({...who,action:'settings.force_observation',entity:'settings',detail:{id:x.id,source:x.source,key:x.key}});return json(res,200,F.status(store,DATA));}
      if(b.action==='check'){if(ED.offline)return json(res,403,{error:'محلي فقط'});return json(res,200,await F.check(b.source,store));}
      if(b.action==='lookup'){if(ED.offline)return json(res,403,{error:'Offline edition.'});return json(res,200,await F.lookup(String(b.key||''),store,DATA));}
      return json(res,400,{error:'Invalid action.'});
    }catch(e){return json(res,400,{error:'تعذر تنفيذ طلب مصدر السريان. تحقق من البيانات أو الاتصال.'});}
  }
  if (p === '/api/admin/misbar/grounded-fixture-045' && M === 'POST') {
    if(!need('manage')||!need('ai'))return;
    if(!isLocal(req))return json(res,403,{error:'Local test only.'});
    const b=await jbody(req,1024);
    if(!b||Object.keys(b).length!==1||b.synthetic_replay!==true)return json(res,400,{error:'Synthetic replay only.'});
    try{const x=await require('./lib/grounded-preview-045.cjs').runFixture();return json(res,x.status,require('./lib/legislative-reference-045.cjs').attach(x,store,DATA).body);}
    catch(e){return json(res,503,{error:String(e.message).slice(0,250)});}
  }
  if(p==='/api/settings/hybrid-research'){
    if(!need(M==='POST'?'manage':'ai'))return;
    if(!isLocal(req)||(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin)))return json(res,403,{error:'LOCAL_ONLY'});
    if(M==='POST'){if(me.role!=='admin')return json(res,403,{error:'ADMIN_ONLY'});const b=await jbody(req,1024);if(typeof b.enabled!=='boolean')return json(res,400,{error:'INVALID_SETTING'});store.kv.set('hybrid_research_enabled',b.enabled?'1':'0');store.kv.set('hybrid_consent_version',b.enabled?'2':'0');audit({...who,action:'settings.hybrid_research',detail:{enabled:b.enabled}});}
    else if(M!=='GET')return json(res,405,{error:'METHOD_NOT_ALLOWED'});
    return json(res,200,{configured:store.kv.get('hybrid_research_enabled')==='1',...hybridPolicy(),legalApproval:false});
  }
  if (p === '/api/settings' && M === 'GET') return json(res, 200, settings());
  /* النسخ الاحتياطي: حالة آخر نسخة، وتشغيل يدوي */
  if (p === '/api/backup/status') { if (!need('manage')) return; return json(res, 200, backup.status()) }
  if (p === '/api/backup/run' && M === 'POST') { if (!need('manage')) return; const r = backup.run('manual:' + me.username); return json(res, r.ok ? 200 : 500, r.ok ? r : { error: 'تعذّر النسخ الاحتياطي: ' + r.error }) }
  /* ترخيص المكتب: بصمة الجهاز وتفاصيل الترخيص، وتفعيل كود جديد (يشمل رصيد عقل المسبار عبر الخادم الوسيط) */
  /* تشغيل الربط مع ميزان أو إطفاؤه (مسؤول النظام) */
  if (p === '/api/admin/mizan-enabled') {
    if (!need('manage')) return;
    if (M === 'POST') { const b = await jbody(req); store.kv.set('mizan_enabled', b && b.on ? '1' : '0'); audit({ ...who, action: b && b.on ? 'mizan.enabled' : 'mizan.disabled', entity: 'settings' }) }
    return json(res, 200, { enabled: mizanOn() });
  }
  if (p === '/api/admin/license' && M === 'GET') {
    if (!need('manage')) return; const fp = License.fingerprint(); let code = ''; try { code = fs.readFileSync(path.join(DATA, 'license.key'), 'utf8').trim() } catch (e) {}
    const r = code ? License.verify(code, { fp }) : null, pl = r && r.payload || {};
    return json(res, 200, { fp, active: !!(r && r.ok), error: r && !r.ok ? r.error : '', office: pl.office || '', slug: pl.slug || '', edition: pl.edition || '', users: pl.users || 0, exp: pl.exp || '', ai: Number(pl.ai || 0), plan: planInfo(), gateway: !!gwToken(), localKeys: !!(store.kv.get('deepseek_key') || process.env.DEEPSEEK_API_KEY || store.kv.get('ai_key') || process.env.ANTHROPIC_API_KEY), pubReady: !!License.PUBLIC_KEY_PEM });
  }
  if (p === '/api/admin/license' && M === 'POST') {
    if (!need('manage')) return; const b = await jbody(req); const r = license.activate(String(b.code || ''));
    audit({ ...who, action: r.ok ? 'license.activated' : 'license.failed', entity: 'settings', detail: r.ok ? { office: r.office, slug: (License.verify(String(b.code || '').trim(), { fp: License.fingerprint() }).payload || {}).slug } : { error: r.error } });
    gwCache.at = 0; return json(res, r.ok ? 200 : 400, r.ok ? { ok: true } : { error: r.error });
  }
  if (p === '/api/backup/remind' && M === 'GET') { if (!need('manage')) return; return json(res, 200, backup.remind()) }
  if (p === '/api/backup/snooze' && M === 'POST') { if (!need('manage')) return; audit({ user_id: me.id, username: me.username, action: 'system.backup_snooze' }); return json(res, 200, backup.snooze()) }
  if (p === '/api/backup/config' && M === 'POST') { if (!need('manage')) return; const r = backup.setCfg(await jbody(req)); return json(res, r.ok ? 200 : 400, r.ok ? r : { error: r.error }) }
  if (p === '/api/backup/export' && M === 'POST') { if (!need('manage')) return; const b = await jbody(req); const r = backup.exportTo(b.dir, me.username); return json(res, r.ok ? 200 : 400, r.ok ? r : { error: r.error }) }
  if (p === '/api/backup/restore' && M === 'POST') {
    if (!need('manage')) return; const b = await jbody(req);
    if (b.confirm !== 'استعادة') return json(res, 400, { error: 'اكتب كلمة «استعادة» للتأكيد' });
    const r = backup.restore(b.id, me.username); if (!r.ok) return json(res, 400, { error: r.error });
    json(res, 200, r); return restartSelf();
  }
  if (p === '/api/backup/restored' && M === 'GET') { if (!need('manage')) return; return json(res, 200, readJSON(path.join(DATA, 'restore.done.json'), null)) }
  if (p === '/api/settings' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req), before = settings();
    const t = (v, d, n) => String(v == null ? d : v).trim().slice(0, n) || d;
    const next = { edition: ['office', 'insurance'].includes(b.edition) ? b.edition : before.edition, officeName: t(b.officeName, before.officeName, 120), lawyerName: t(b.lawyerName, before.lawyerName, 80), city: t(b.city, before.city, 40), phone: t(b.phone, before.phone, 30), hours: t(b.hours, before.hours, 80) };
    store.kv.set('settings', next);
    audit({ ...who, action: 'settings.update', detail: { fields: Store.diffFields((({ logo, ...r }) => r)(before), next) } });
    return json(res, 200, settings());
  }
  /* شعار المكتب أو الشركة للترويسة المطبوعة والمرسلة: صورة مصغّرة (PNG/JPEG/WebP) محفوظة على الجهاز */
  if (p === '/api/settings/logo' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req), v = String((b && b.logo) || '');
    if (v && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > 600000)) return json(res, 400, { error: 'الشعار يجب أن يكون صورة PNG أو JPG أو WebP بحجم معقول.' });
    store.kv.set('office_logo', v);
    audit({ ...who, action: 'settings.update', detail: { fields: ['logo'], removed: !v } });
    return json(res, 200, settings());
  }

  /* دليل محامي النقابة (نسخة من الصفحة العامة) */
  if (p === '/api/bar' && M === 'GET') { const s = u.searchParams; return json(res, 200, bar.search({ q: s.get('q') || '', city: s.get('city') || '', status: s.get('status') || '', phone: s.get('phone') || '', offset: s.get('offset'), limit: s.get('limit') })) }
  if (p === '/api/bar/status') return json(res, 200, bar.status());
  if (p === '/api/bar/refresh' && M === 'POST') {
    if (!need('manage')) return;
    if (!isLocal(req)) return json(res, 403, { error: 'التحديث متاح من جهاز المكتب فقط.' });
    if (!bar.refresh(who)) return json(res, 409, { error: 'التحديث قيد التنفيذ.' });
    return json(res, 202, bar.status());
  }

  /* مدد الطعن */
  if (p === '/api/rules' && M === 'GET') return json(res, 200, rules());
  if (p === '/api/rules' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req), before = rules(), saved = store.kv.get('appeal_rules', {}), changes = [];
    for (const r of Array.isArray(b) ? b : []) {
      const d = DEFAULT_RULES.find(x => x.id === r.id); if (!d) continue;
      const days = Math.round(+r.days); if (!(days >= 1 && days <= 365)) return json(res, 400, { error: 'المدة يجب أن تكون بين 1 و365 يوماً.' });
      const next = { days, verified: !!r.verified, ref: String(r.ref || d.ref).slice(0, 200) }, old = before.find(x => x.id === r.id);
      const f = Store.diffFields({ days: old.days, verified: old.verified, ref: old.ref }, next);
      if (f.length) { saved[r.id] = next; changes.push({ id: r.id, name: d.name, fields: f }) }
    }
    store.kv.set('appeal_rules', saved);
    changes.forEach(c => audit({ ...who, action: 'rules.update', entity: 'rules', entity_id: c.id, detail: { label: c.name, fields: c.fields } }));
    return json(res, 200, rules());
  }

  /* المستخدمون (مدير النظام فقط) */
  if (p === '/api/users' && M === 'GET') { if (!need('manage')) return; return json(res, 200, auth.list()) }
  if (p === '/api/users' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req);
    let user; try { user = auth.createUser({ username: b.username, name: b.name, role: b.role, password: b.password, cases: Array.isArray(b.cases) ? b.cases : [], perms: Array.isArray(b.perms) ? b.perms : null, mustChange: true }, stampS()) } catch (e) { return json(res, 400, { error: e.message }) }
    audit({ ...who, action: 'user.create', entity: 'users', entity_id: user.id, detail: { label: user.name, username: user.username, role: user.role, cases: user.cases } });
    return json(res, 201, user);
  }
  const um = /^\/api\/users\/([\w]+)(\/password)?$/.exec(p);
  if (um && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req);
    if (um[2]) {
      try { auth.setPassword(um[1], b.password, true); auth.logoutUser(um[1]) } catch (e) { return json(res, 400, { error: e.message }) }
      audit({ ...who, action: 'user.password_reset', entity: 'users', entity_id: um[1], detail: { label: (auth.get(um[1]) || {}).name } });
      return json(res, 200, { ok: true });
    }
    let r; try { r = auth.updateUser(um[1], { name: b.name, role: b.role, active: b.active, cases: Array.isArray(b.cases) ? b.cases : null, perms: Array.isArray(b.perms) || b.perms === null ? b.perms : undefined }, me.id) } catch (e) { return json(res, 400, { error: e.message }) }
    const strip = x => ({ name: x.name, role: x.role, active: x.active, cases: x.cases, perms: (x.perms || []).join(',') });
    audit({ ...who, action: 'user.update', entity: 'users', entity_id: um[1], detail: { label: r.after.name, fields: Store.diffFields(strip(r.before), strip(r.after)) } });
    return json(res, 200, r.after);
  }

  /* سجل التدقيق (مدير النظام فقط) */
  if (p === '/api/audit') { if (!need('manage')) return; const s = u.searchParams; return json(res, 200, store.auditList({ limit: s.get('limit'), before: s.get('before'), action: s.get('action') || '', user: s.get('user') || '', text: s.get('q') || '' })) }
  if (p === '/api/audit/verify') { if (!need('manage')) return; return json(res, 200, store.auditVerify()) }

  /* الربط مع ميزان: لمدير النظام ومن جهاز المكتب فقط */
  if (p.startsWith('/api/mizan/')) {
    if (!need('manage')) return;
    if (!isLocal(req)) return json(res, 403, { error: 'إعدادات ميزان متاحة من جهاز المكتب فقط.' });
    if (p === '/api/mizan/status') return json(res, 200, mzStatus());
    if (p === '/api/mizan/credentials' && M === 'POST') {
      const { username, password } = await jbody(req);
      try { vault.save(username, password) } catch (e) { return json(res, 400, { error: e.message }) }
      audit({ ...who, action: 'mizan.credentials', detail: { user: String(username || '').replace(/.(?=.{3})/g, '•') } });
      return json(res, 200, mzStatus());
    }
    if (p === '/api/mizan/forget' && M === 'POST') {
      vault.forget(); fs.rmSync(path.join(vault.DIR, 'browser-profile'), { recursive: true, force: true });
      audit({ ...who, action: 'mizan.forget' });
      return json(res, 200, mzStatus());
    }
    if (p === '/api/mizan/run' && M === 'POST') {
      const { mode, show } = await jbody(req);
      if (!vault.info()) return json(res, 400, { error: 'احفظ بيانات الدخول إلى ميزان أولاً.' });
      if (!mzStart(mode === 'capture' ? 'capture' : 'test', !!show)) return json(res, 409, { error: 'عملية قراءة من ميزان قيد التنفيذ حالياً.' });
      audit({ ...who, action: 'mizan.run', detail: { mode: mode === 'capture' ? 'capture' : 'test' } });
      return json(res, 202, mzStatus());
    }
    /* حساب الموكل في ميزان (بموافقة الموكل الموثّقة): يُحفظ مشفّراً على جهاز المكتب ولا يُعاد */
    if (p === '/api/mizan/client' && M === 'GET') { const id = u.searchParams.get('id') || ''; if (!cur().clients.some(c => c.id === id)) return json(res, 404, { error: 'موكل غير معروف.' }); return json(res, 200, mzClient(id)) }
    if (p === '/api/mizan/client' && M === 'POST') {
      const b = await jbody(req), c = cur().clients.find(x => x.id === b.client); if (!c) return json(res, 404, { error: 'موكل غير معروف.' });
      if (b.forget) { vault.forgetClient(c.id); audit({ ...who, action: 'mizan.client_forget', entity: 'clients', entity_id: c.id, detail: { label: c.name } }); return json(res, 200, mzClient(c.id)) }
      if (!b.consent) return json(res, 400, { error: 'وثّق موافقة الموكل على استخدام حسابه في ميزان أولاً.' });
      try { vault.saveClient(c.id, b.username, b.password, { by: me.username, at: stampS(), how: String(b.consentHow || '').slice(0, 120) }) } catch (e) { return json(res, 400, { error: e.message }) }
      audit({ ...who, action: 'mizan.client_credentials', entity: 'clients', entity_id: c.id, detail: { label: c.name, user: mask(b.username), consent: String(b.consentHow || '').slice(0, 120) } });
      return json(res, 200, mzClient(c.id));
    }
    if (p === '/api/mizan/client-run' && M === 'POST') {
      const { client, mode, show } = await jbody(req); if (!cur().clients.some(c => c.id === client)) return json(res, 404, { error: 'موكل غير معروف.' });
      if (!vault.infoClient(client)) return json(res, 400, { error: 'احفظ حساب الموكل في ميزان أولاً.' });
      if (!mzStart(mode === 'capture' ? 'capture' : 'test', !!show, client)) return json(res, 409, { error: 'عملية قراءة من ميزان قيد التنفيذ حالياً.' });
      audit({ ...who, action: 'mizan.run', entity: 'clients', entity_id: client, detail: { mode: mode === 'capture' ? 'capture' : 'test', client } });
      return json(res, 202, mzClient(client));
    }
    /* سحب أوراق قضية من ميزان إلى حافظة مستنداتها (موافقة المحامي 2026-11-12 15:02): بحساب موكل القضية المحفوظ.
       رقم القضية الداخلي في ميزان يؤخذ من ملف القضية (mzId)، وإلا من آخر قراءة لحساب الموكل بمطابقة رقم الدعوى/السنة */
    if (p === '/api/mizan/case-docs' && M === 'POST') {
      if (!need('docs')) return;
      const b = await jbody(req), k = (cur().cases || []).find(c => c.id === b.k); if (!k) return json(res, 404, { error: 'قضية غير معروفة.' });
      if (!auth.can(me, 'all') && !(me.cases || []).includes(k.id)) return json(res, 403, { error: 'لا تملك صلاحية لهذه القضية.' });
      const client = k.client; if (!vault.infoClient(client)) return json(res, 400, { error: 'احفظ حساب موكل هذه القضية في ميزان أولاً (من ملف الموكل).' });
      let caseId = String(k.mzId || '').replace(/\D/g, '');
      /* رقم الدعوى في ميزان: من حقل الربط، أو من مرجع ميزان الكامل («محكمة …-رقم-سنة»)، أو من رقم القضية إن كان بصيغة رقم/سنة */
      const refNo = (String(k.mz || '').match(/-\s*(\d{1,7})\s*-\s*(\d{4})\s*$/) || []).slice(1);
      const want = String(k.mzRef || (refNo.length ? +refNo[0] + '/' + refNo[1] : '') || (/^\d{1,7}\/\d{4}$/.test(String(k.no || '').trim()) ? k.no : '')).replace(/\s/g, '');
      if (!caseId && !want) return json(res, 400, { error: 'هذه القضية غير مربوطة بقضية في ميزان بعد (لا رقم دعوى لها هناك). استورد قضايا الموكل من «الربط مع ميزان» ثم اسحب الأوراق من القضية المستوردة.' });
      if (!caseId) { const CAP = path.join(vault.DIR, 'capture');
        const dirs = fs.existsSync(CAP) ? fs.readdirSync(CAP).filter(d => d.startsWith('client-' + client + '-')).sort().reverse() : [];
        for (const d of dirs) { try { const r = require('./lib/mizan-parse.js').parseCapture(path.join(CAP, d)).records.find(x => x.mzId && String(x.caseNo).replace(/\s/g, '') === want); if (r) { caseId = String(r.mzId); break } } catch (e) { } }
      }
      if (!caseId) return json(res, 400, { error: 'لم أجد هذه القضية في آخر قراءة لحساب الموكل في ميزان. شغّل «قراءة صفحات قضاياه» من ملف الموكل ثم أعد المحاولة.' });
      const mine = (cur().docs || []).filter(d => d.k === k.id && d.mz && d.mz.caseId === caseId), skip = mine.map(d => d.mz.key);
      const onDocs = o => {
        const man = JSON.parse(fs.readFileSync(path.join(o.dir, 'manifest.json'), 'utf8')); ensureState(); state.docs = state.docs || [];
        const have = new Set((state.docs || []).filter(d => d.k === k.id && d.mz && d.mz.caseId === caseId).map(d => d.mz.key)), recs = [];
        for (const it of man.items || []) {
          if (have.has(it.key)) continue;
          const buf = fs.readFileSync(path.join(o.dir, it.f)); if (buf.slice(0, 5).toString('latin1') !== '%PDF-') continue;
          const id = rid(), file = id + '.pdf'; fs.writeFileSync(path.join(MEDIA, file), buf);
          const iso = (String(it.date).match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/) || []).slice(1).map((v, i) => i ? v.padStart(2, '0') : v).join('-');
          const rec = { id: 'd' + Date.now().toString(36) + recs.length, k: k.id, title: it.kind + ' — ' + (iso || it.date), kind: it.kind, date: iso || '', src: 'ميزان', pages: 1, shared: false, file: '/api/media/' + file,
            mz: { caseId, key: it.key, at: stampS(), bytes: it.bytes, sha256: it.sha256, by: me.username } };
          store.putRecord('docs', rec, me.username, stampS()); state.docs.push(rec); recs.push(rec); have.add(it.key);
        }
        if (recs.length) broadcastRecords(recs.map(rec => ({ kind: 'docs', rec })), null);
        audit({ ...who, action: 'mizan.case_docs', entity: 'cases', entity_id: k.id, detail: { caseId, added: recs.length, failed: (man.fail || []).length, files: recs.map(r => ({ id: r.id, kind: r.kind, sha256: r.mz.sha256 })) } });
        try { fs.rmSync(o.dir, { recursive: true, force: true }) } catch (e) { }
        return { added: recs.length, msg: `أُضيف إلى حافظة القضية ${recs.length} مستنداً${(man.fail || []).length ? '، وتعذّر ' + man.fail.length : ''}${skip.length ? ' (تُخطّي ' + skip.length + ' سُحب من قبل)' : ''}`, fail: (man.fail || []).map(f => f.kind + ' ' + f.date + ': ' + f.error) };
      };
      if (!mzStart('docs', b.show !== false, client, { caseId, k: k.id, env: { MZ_SKIP: JSON.stringify(skip) }, onDocs })) return json(res, 409, { error: 'عملية أخرى مع ميزان قيد التنفيذ حالياً.' });
      audit({ ...who, action: 'mizan.run', entity: 'cases', entity_id: k.id, detail: { mode: 'docs', caseId, client } });
      return json(res, 202, { ok: true, caseId, skip: skip.length });
    }
    /* صفحات ميزان المحفوظة (من حساب المحامي أو حساب الموكل، أو مستوردة من زميل): قائمة، نص مقروء للاستخراج، تصدير واستيراد */
    if (p.startsWith('/api/mizan/captures')) {
      const CAP = path.join(vault.DIR, 'capture'); fs.mkdirSync(CAP, { recursive: true });
      const safeId = id => /^[\w.-]{6,120}$/.test(String(id || '')) && fs.existsSync(path.join(CAP, id)) ? String(id) : null;
      const pagesOf = id => fs.readdirSync(path.join(CAP, id)).filter(f => f.endsWith('.html')).sort();
      const htmlText = h => String(h).replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(td|th)>/gi, ' | ').replace(/<(br|\/tr|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
      if (p === '/api/mizan/captures' && M === 'GET') {
        const list = fs.readdirSync(CAP).filter(d => fs.statSync(path.join(CAP, d)).isDirectory()).map(d => { let idx = {}; try { idx = JSON.parse(fs.readFileSync(path.join(CAP, d, 'index.json'), 'utf8')) } catch (e) {} return { id: d, at: idx.at || '', from: idx.from || (d.startsWith('client-') ? 'client' : d.startsWith('import-') ? 'import' : 'lawyer'), pages: pagesOf(d).length } }).sort((a, b) => String(b.id).localeCompare(String(a.id)));
        return json(res, 200, { captures: list.slice(0, 30) });
      }
      if (p === '/api/mizan/captures/text' && M === 'GET') {
        const id = safeId(u.searchParams.get('id')); if (!id) return json(res, 404, { error: 'لا توجد هذه النسخة.' });
        const text = pagesOf(id).map(f => '=== ' + f.replace(/\.html$/, '') + ' ===\n' + htmlText(fs.readFileSync(path.join(CAP, id, f), 'utf8'))).join('\n\n').slice(0, 60000);
        return json(res, 200, { id, text });
      }
      /* قارئ الحقول (2026-11-12): سجلات منظمة من جدول القضايا وصفحات التفاصيل المحفوظة، بلا نموذج ولا إرسال إلى أي جهة */
      if (p === '/api/mizan/captures/records' && M === 'GET') {
        const id = safeId(u.searchParams.get('id')); if (!id) return json(res, 404, { error: 'لا توجد هذه النسخة.' });
        const r = require('./lib/mizan-parse.js').parseCapture(path.join(CAP, id));
        audit({ ...who, action: 'mizan.capture_records', detail: { id, rows: r.rows, detailed: r.detailed } });
        return json(res, 200, { id, ...r });
      }
      if (p === '/api/mizan/captures/export' && M === 'GET') {
        const id = safeId(u.searchParams.get('id')); if (!id) return json(res, 404, { error: 'لا توجد هذه النسخة.' });
        const bundle = { app: 'misbar-mizan-pages', v: 1, at: stamp(), from: id, pages: pagesOf(id).map(f => ({ name: f, html: fs.readFileSync(path.join(CAP, id, f), 'utf8') })) };
        audit({ ...who, action: 'mizan.capture_export', detail: { id, pages: bundle.pages.length } });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="mizan-pages-${id.slice(-24)}.json"`, 'Cache-Control': 'no-store', ...SEC }); return res.end(JSON.stringify(bundle));
      }
      if (p === '/api/mizan/captures/import' && M === 'POST') {
        const b = await jbody(req, 40 * 1024 * 1024);
        if (!b || b.app !== 'misbar-mizan-pages' || !Array.isArray(b.pages) || !b.pages.length) return json(res, 400, { error: 'الملف ليس ملف صفحات ميزان صادراً من المِسْبار.' });
        const id = 'import-' + new Date().toISOString().replace(/[:.]/g, '-'), dir = path.join(CAP, id); fs.mkdirSync(dir, { recursive: true });
        b.pages.slice(0, 40).forEach((pg, i) => fs.writeFileSync(path.join(dir, String(i).padStart(2, '0') + '-' + String(pg.name || 'page').replace(/[^\w؀-ۿ.-]+/g, '_').replace(/\.html$/, '').slice(0, 50) + '.html'), String(pg.html || '').slice(0, 3e6)));
        fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ at: stamp(), from: 'import', source: String(b.from || '').slice(0, 80) }));
        audit({ ...who, action: 'mizan.capture_import', detail: { id, pages: Math.min(40, b.pages.length) } });
        return json(res, 201, { id });
      }
      return json(res, 404, { error: 'not found' });
    }
    if (p === '/api/mizan/match' && M === 'POST') {
      const { records } = await jbody(req); const S = cur();
      return json(res, 200, mzMatch(Array.isArray(records) ? records : [], { cases: S.cases.map(k => ({ ...k, courtName: (allCourts().find(c => c.id === k.court) || {}).name })), clients: S.clients, hearings: S.hearings }));
    }
    return json(res, 404, { error: 'not found' });
  }

  /* ── شاشة المكتب ── */
  if (p === '/api/admin/bootstrap') {
    /* نسخة التجربة: قضية تجريبية مكتملة مرة واحدة إن كان المكتب فارغاً (lib/trial-demo.js) */
    if (TrialDemo.seed(store, state, planInfo().plan, new Date().toISOString().slice(0, 10))) { state = store.loadState(); audit({ ...who, action: 'state.demo_seed', detail: { case: TrialDemo.CASE_ID } }) }
    const st = Perms.viewState(me, auth.can(me, 'all') ? (state || (DEMO() ? null : EMPTY())) : scope(me, cur()));
    return json(res, 200, { state: st, messages: msgs.filter(m => canSeeClient(me, m.client)).map(pubAdmin), push: pushCount(), pushReady: !!webpush || !!(apnsCfg() || {}).p8, user: { ...me, token: undefined }, settings: settings(), edition: ED.pub() });
  }
  /* الحفظ الآمن: المتصفح يرسل السجلات المتغيرة فقط مع رقم إصدار كل سجل (lib/merge.js) */
  if (p === '/api/admin/state' && M === 'POST') {
    if (!need('write')) return;
    const b = Perms.restoreFin(me, state, await jbody(req, 25 * 1024 * 1024));
    const first = !state, at = stampS();
    const r = Merge.plan(state, b, { randomBytes: n => crypto.randomBytes(n), hashId: (k, x) => 'a' + crypto.createHash('sha1').update(k + JSON.stringify(x)).digest('hex').slice(0, 10) });
    if (!r) return json(res, 400, { error: 'طلب حفظ غير صالح' });
    const pg = Perms.guardWrites(me, r.writes, state); if (pg) return json(res, 403, { error: pg });
    const lg = Merge.lawformsGuard(state, r.writes, auth.can(me, 'manage')); if (lg) return json(res, 403, { error: lg });
    store.applyWrites(r.writes, r.next.mzLog, me.username, at); state = r.next;
    if (first) audit({ ...who, action: 'state.init', detail: { records: r.writes.length } });
    else r.writes.forEach(c => audit({ ...who, action: 'record.' + c.op, entity: c.kind, entity_id: c.id, detail: { label: labelOf(c.rec), ...(c.fields ? { fields: c.fields } : {}) } }));
    r.codes.filter(([id]) => r.writes.some(w => w.op === 'create' && w.id === id)).forEach(([id]) => audit({ ...who, action: 'portal.code_issue', entity: 'clients', entity_id: id }));
    if (r.conflicts.length) audit({ ...who, action: 'state.conflict', detail: { n: r.conflicts.length, ids: r.conflicts.slice(0, 20).map(c => c.kind + ':' + c.id) } });
    broadcastRecords(r.writes.filter(w => w.op !== 'delete').map(w => ({ kind: w.kind, rec: w.rec })), String(req.headers['x-mq-tab'] || '').slice(0, 16) || null, r.writes.filter(w => w.op === 'delete').map(w => ({ kind: w.kind, id: w.id })));
    return json(res, 200, { ok: true, changed: r.writes.length, versions: r.versions, conflicts: r.conflicts, codes: r.codes });
  }
  /* تجديد رمز دخول موكل (عند الشك بتسريبه)، أو كل الرموز القديمة الضعيفة دفعة واحدة */
  if ((p === '/api/admin/client-code' || p === '/api/admin/rotate-weak') && M === 'POST') {
    if (!need(p.endsWith('weak') ? 'manage' : 'clients')) return;
    if (!state) return json(res, 409, { error: 'لا توجد بيانات محفوظة بعد.' });
    const { client } = p.endsWith('weak') ? {} : await jbody(req);
    if (!p.endsWith('weak') && !state.clients.some(c => c.id === client)) return json(res, 404, { error: 'الموكل غير موجود' });
    const done = Merge.rotate(state, p.endsWith('weak') ? 'weak' : [client], { randomBytes: n => crypto.randomBytes(n) }), at = stampS();
    store.applyWrites(done.map(d => ({ op: 'update', kind: 'clients', id: d.rec.id, rec: d.rec })), undefined, me.username, at);
    done.forEach(d => audit({ ...who, action: 'portal.code_rotate', entity: 'clients', entity_id: d.rec.id, detail: { label: d.rec.name } }));
    broadcastRecords(done.map(d => ({ kind: 'clients', rec: d.rec })), null);
    return json(res, 200, { ok: true, n: done.length, clients: done.map(d => ({ id: d.rec.id, code: d.rec.code, _v: d.rec._v })) });
  }
  if (p === '/api/admin/message-case' && M === 'POST') {
    /* ربط رسالة أو مرفق بقضية من قضايا الموكل نفسه (أو إلغاء الربط) */
    if (!need('messages')) return;
    const { id, k } = await jbody(req) || {}; const m = msgs.find(x => x.id === id);
    if (!m || !canSeeClient(me, m.client)) return json(res, 404, { error: 'الرسالة غير موجودة' });
    if (k && !(cur().cases || []).some(x => x.id === k && x.client === m.client)) return json(res, 400, { error: 'القضية لا تخص هذا الموكل' });
    if (k) m.k = k; else delete m.k; store.putMessage(m); broadcast('message', pubAdmin(m));
    audit({ ...who, action: 'message.case', entity: 'messages', entity_id: m.id, detail: { client: m.client, k: k || '' } });
    return json(res, 200, { ok: true, k: m.k || '' });
  }
  if (p === '/api/admin/messages' && M === 'POST') {
    if (!need('messages')) return;
    const { client, text, ch, type, k } = await jbody(req); const t = String(text || '').trim().slice(0, 4000);
    if (!client || !t) return json(res, 400, { error: 'missing' });
    const m = addMsg({ client, from: 'lawyer', type: type === 'notice' ? 'notice' : 'text', text: t, ch: ch || 'البوابة', by: me.username, k });
    audit({ ...who, action: 'message.send', entity: 'messages', entity_id: m.id, detail: { client, label: (cur().clients.find(c => c.id === client) || {}).name, type: m.type, preview: t.slice(0, 80) } });
    return json(res, 201, pubAdmin(m));
  }
  if (p === '/api/admin/voice' && M === 'POST') { if (!need('messages')) return; return voice(req, res, u, u.searchParams.get('client'), 'lawyer', who) }
  if (p === '/api/admin/file' && M === 'POST') { if (!need('messages')) return; return attach(req, res, u, u.searchParams.get('client'), 'lawyer', who) }
    /* الصورة الشخصية، واختيارياً صورة محامي المكتب التي تظهر للموكلين في تطبيقهم */
    if (p === '/api/admin/me/avatar') {
      const canC = auth.can(me, 'manage') || me.role === 'lawyer', op = store.kv.get('office_photo');
      if (M === 'GET') return json(res, 200, { data: (store.kv.get('avatars') || {})[me.username] || null, forClients: !!(op && op.by === me.username), canClients: canC, officePhoto: !!op });
      if (M === 'POST') {
        const b = await jbody(req) || {}, r = Av.cleanAvatar(b.data); if (r.error) return json(res, 400, { error: r.error });
        const av = { ...(store.kv.get('avatars') || {}) }; if (r.data) av[me.username] = r.data; else delete av[me.username]; store.kv.set('avatars', av);
        if (canC && b.forClients && r.data) store.kv.set('office_photo', { data: r.data, by: me.username, at: Date.now() });
        else if (op && op.by === me.username && (!b.forClients || !r.data)) store.kv.set('office_photo', null);
        audit({ ...who, action: 'user.avatar', entity: 'users', entity_id: me.id, detail: { removed: !r.data, forClients: !!(canC && b.forClients && r.data) } });
        return json(res, 200, { ok: true });
      }
    }
  if (p.startsWith('/api/admin/tts')) {
    /* النطق العربي السحابي (ElevenLabs) لتنبيهات الرسائل: المفتاح في الخادم فقط */
    tts = tts || Tts.createTts({ getCfg: async () => store.kv.get('tts_cfg') || null, audit });
    if (p === '/api/admin/tts' && M === 'GET') return json(res, 200, { ...Tts.pubCfg(store.kv.get('tts_cfg')), canManage: auth.can(me, 'manage') });
    if (p === '/api/admin/tts' && M === 'POST') {
      if (!need('manage')) return; const r = Tts.cleanCfg(await jbody(req) || {}, store.kv.get('tts_cfg'));
      if (r.error) return json(res, 400, { error: r.error });
      store.kv.set('tts_cfg', r.cfg); audit({ ...who, action: r.cfg ? 'tts.cfg_set' : 'tts.cfg_removed', entity: 'settings', detail: r.cfg ? { last4: r.cfg.key.slice(-4), voice: r.cfg.voiceName || r.cfg.voiceId || '', model: r.cfg.model } : {} });
      return json(res, 200, Tts.pubCfg(r.cfg));
    }
    if (p === '/api/admin/tts/voices' && M === 'GET') { if (!need('manage')) return; const r = await tts.voices(); return json(res, r.status, r.body) }
    if (p === '/api/admin/tts/speak' && M === 'POST') {
      const sb = await jbody(req, 8 * 1024) || {}; const r = await tts.speak(sb.text, me, sb.kind === 'read' ? 'read' : 'alert');
      if (!r.audio) return json(res, r.status, r.body);
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': r.audio.length, 'Cache-Control': 'private, no-store', ...CORS, ...SEC }); return res.end(Buffer.from(r.audio));
    }
    return json(res, 404, { error: 'not found' });
  }
  if (p === '/api/admin/apns' || p === '/api/admin/apns/test') {
    /* إعداد إشعارات آيفون من حساب Apple Developer: المفتاح يُحفظ هنا ولا يُعاد */
    if (!need('manage')) return;
    if (M === 'GET') { const d = apnsDevs(); return json(res, 200, { ...Apns.pubCfg(apnsCfg()), devices: Object.values(d).reduce((n, l) => n + l.length, 0), clients: Object.keys(d).length }) }
    const b = await jbody(req) || {};
    if (p === '/api/admin/apns/test') {
      if (!(apnsCfg() || {}).p8) return json(res, 400, { error: 'أدخل إعدادات Apple أولاً.' });
      const c = (cur().clients || []).find(x => x.id === b.client); if (!c) return json(res, 400, { error: 'اختر موكلاً' });
      if (!(apnsDevs()[c.id] || []).length) return json(res, 400, { error: 'لم يسجّل هذا الموكل دخوله من تطبيق الآيفون بعد.' });
      const r = await apnsTo(c.id, { title: 'تجربة من ' + officeInfo().name, body: 'هكذا تصلك رسائل المحامي على الآيفون', tag: 'mq-test' });
      audit({ ...who, action: 'apns.test', entity: 'clients', entity_id: c.id, detail: { label: c.name, ok: r.filter(x => x.ok).length, fail: r.filter(x => !x.ok).map(x => x.reason) } });
      return json(res, 200, { sent: r.filter(x => x.ok).length, failed: r.filter(x => !x.ok).map(x => x.reason) });
    }
    if (b.clear) { store.kv.set('apns_cfg', null); audit({ ...who, action: 'apns.cfg_removed', entity: 'settings' }); return json(res, 200, { configured: false }) }
    const r = Apns.cleanCfg(b, apnsCfg()); if (r.error) return json(res, 400, { error: r.error });
    store.kv.set('apns_cfg', r.cfg); audit({ ...who, action: 'apns.cfg_set', entity: 'settings', detail: { keyId: r.cfg.keyId, teamId: r.cfg.teamId, topic: r.cfg.topic } });
    return json(res, 200, Apns.pubCfg(r.cfg));
  }
  if (p.startsWith('/api/admin/ai/')) {
    /* صياغة اللوائح بعقل المسبار الواعي: المفتاح يُحفظ في الخادم ولا يُعاد للمتصفح أبداً */
    const a = p.slice(14);
    if (a === 'status' && M === 'GET') { const k = aiKey(), adm = me.role === 'admin'; return json(res, 200, { configured: !!k, last4: adm && k ? k.slice(-4) : '', model: adm ? AiDraft.MODEL : '', types: AiDraft.DOC_TYPES, canManage: auth.can(me, 'manage') }) }
    if (a === 'key' && M === 'POST') {
      if (me.role !== 'admin') return json(res, 403, { error: 'هذا الإعداد لمسؤول النظام فقط.' }); const b = await jbody(req); const k = String(b.key || '').trim();
      if (k && !/^sk-ant-[\w-]{20,200}$/.test(k)) return json(res, 400, { error: 'صيغة المفتاح غير صحيحة.' });
      secPut('ai_key', k); audit({ ...who, action: k ? 'ai.key_set' : 'ai.key_removed', entity: 'settings', detail: k ? { last4: k.slice(-4) } : {} });
      return json(res, 200, { ok: true, configured: !!k, last4: k ? k.slice(-4) : '' });
    }
    /* بيانات القضية تُقرأ من الخادم بمعرّفها وصلاحية المستخدم، ولا تُقبل أسماء أو خصوم يرسلها المتصفح */
    const aiScoped = input => {
      const id = String(input.caseId || '').trim();
      if (!id) return input.case && Object.keys(input.case).length ? { status: 400, error: 'معرّف القضية مطلوب لحماية بيانات القضية.' } : { body: input };
      const S = cur(), k = S.cases.find(c => c.id === id);
      if (!k || (!auth.can(me, 'all') && !(me.cases || []).includes(id))) return { status: 403, error: 'لا تملك صلاحية الوصول إلى هذه القضية.' };
      const c = (S.clients || []).find(x => x.id === k.client) || {}, ct = allCourts().find(x => x.id === k.court) || {};
      const opp = (k.opps || []).map(o => (S.opponents || []).find(x => x.id === o)).filter(Boolean), cfg = settings();
      return { body: { ...input, case: { no: k.no, court: ct.name || '', type: k.type, subject: k.subject, role: k.role, stage: k.stage, value: k.value, client: c.name || '', opponents: opp.map(o => o.name), opponentLawyers: opp.map(o => o.lawyer).filter(Boolean), lawyer: cfg.lawyerName || '', office: cfg.officeName || '' } } };
    };
    if (a === 'extract' && M === 'POST') { if (!need('ai')) return; const b = aiScoped(await jbody(req, 16 * 1024 * 1024)); if (b.error) return json(res, b.status, { error: b.error }); const r = await extractor(b.body, me); return json(res, r.status, r.body) }
    if (a === 'calc' && M === 'POST') { if (!need('ai')) return; const r = await calcExtract(await jbody(req), me); return json(res, r.status, r.body) }
    if (a === 'usage' && M === 'GET') { if (!need('manage')) return; const m = /^\d{4}-\d{2}$/.test(u.searchParams.get('month') || '') ? u.searchParams.get('month') : stampS().slice(0, 7); const next = (() => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}` })(); return json(res, 200, { month: m, prices: AiDraft.PRICES, model: AiDraft.MODEL, ...AiDraft.usageSummary(store.aiAudit(m + '-01').filter(r => r.at < next + '-01')) }) }
    if (a === 'ruling' && M === 'POST') { if (!need('ai')) return; const b = await jbody(req); let r = await rulingExtract(b, me); if (r.body && r.body.needKey && misbarTools) r = await misbarTools.principle({ ...b, consent: true }, me); return json(res, r.status, r.body) }
    if (a === 'transcribe' && M === 'POST') { if (!need('ai')) return; const r = await transcriber0(await jbody(req, 16 * 1024 * 1024), me); return json(res, r.status, r.body) }
    if (a === 'legal-review' && M === 'POST') {
      /* تدقيق مسودة محفوظة بعقل المسبار الواعي: موافقة صريحة، والنص يُقرأ من المسودة المحفوظة في القضية نفسها */
      if (!need('write')) return;
      const input = await jbody(req, 32 * 1024);
      if (input.consent !== true) return json(res, 422, { error: 'يلزم التصريح الصريح بإرسال نص المسودة إلى عقل المسبار الواعي.' });
      if (!input.caseId || !input.docId) return json(res, 400, { error: 'يجب تحديد القضية والمسودة.' });
      const sc = aiScoped({ caseId: input.caseId }); if (sc.error) return json(res, sc.status, { error: sc.error });
      const doc = (cur().docs || []).find(d => String(d.id) === String(input.docId) && String(d.k) === String(input.caseId));
      if (!doc) return json(res, 404, { error: 'المسودة غير موجودة ضمن هذه القضية.' });
      if (String(doc.text || '').trim().length < 50) return json(res, 400, { error: 'المستند لا يحتوي نصاً كافياً للتدقيق.' });
      const r = await assistant({ ...sc.body, mode: 'gaps', text: doc.text, web: false, question: '' }, me, { rulings: cur().rulings || [] });
      return json(res, r.status, { ...r.body, docId: doc.id, docVersion: doc._v || 0 });
    }
    if (a === 'assist' && M === 'POST') { if (!need('ai')) return; const b = aiScoped(await jbody(req, 16 * 1024 * 1024)); if (b.error) return json(res, b.status, { error: b.error }); const r = await assistant(b.body, me, { rulings: cur().rulings || [] }); return json(res, r.status, r.body) }
    if (a === 'draft' && M === 'POST') { if (!need('ai')) return; const b = aiScoped(await jbody(req, 2 * 1024 * 1024)); if (b.error) return json(res, b.status, { error: b.error }); const ex = { rulings: cur().rulings || [] }; try { const cid = b.body && b.body.caseId, kk = cid && (cur().cases || []).find(x => x.id === cid); if (kk) { ex.brain = caseBrain.approvedSummary ? caseBrain.approvedSummary(cid) : ''; ex.lawRefs = (Array.isArray(kk.lawRefs) ? kk.lawRefs : []).map(r => (r.art ? 'المادة (' + r.art + ') من ' : '') + (r.title || '') + (r.case_no ? ' رقم ' + r.case_no : '') + (r.year ? ' — ' + r.year : '')).filter(x => x.trim()).slice(0, 20) } } catch (x) {} const r = await drafter(b.body, me, ex); return json(res, r.status, r.body) }
    return json(res, 404, { error: 'غير موجود' });
  }
  /* مستندات القضايا المولَّدة: حفظ مسودة (لائحة/مذكرة/إنذار) في ملف القضية، وقراءتها */
  /* رابط موقّع مؤقت لملف مستند: يفتحه المتصفح الخارجي (الذي لا يحمل جلسة التطبيق) بعد التحقق من صلاحية المستخدم هنا */
  if (p === '/api/media-link' && M === 'GET') {
    const f = String(u.searchParams.get('f') || '').replace(/^\/api\/media\//, '').split('?')[0];
    if (!/^[a-f0-9]{12}\.[a-z0-9]{2,5}$/.test(f) || !fs.existsSync(path.join(MEDIA, f))) return json(res, 404, { error: 'الملف غير موجود.' });
    const d = (cur().docs || []).find(x => x.file === '/api/media/' + f), m = msgs.find(x => x.file === f);
    if (!(auth.can(me, 'all') || (d && (me.cases || []).includes(d.k)) || (m && canSeeClient(me, m.client)))) return json(res, 403, { error: 'لا تملك صلاحية لهذا الملف.' });
    if (d) audit({ ...who, action: 'document.open', entity: 'docs', entity_id: d.id, detail: { case: d.k, label: d.title } });
    return json(res, 200, { url: mediaUrl(f) });
  }
  /* «مكتبة الآراء القانونية» (اعتماد المستشار 2026-11-16 11:12): حفظ وبحث وفتح وحذف — محلية على الجهاز */
  if (p === '/api/admin/opinion-library') {
    if (!need('docs')) return;
    if (M === 'GET') { const id = u.searchParams.get('id'); if (id) { const r = opinionLib.get(id); return r ? json(res, 200, { item: r }) : json(res, 404, { error: 'غير موجود' }) }
      return json(res, 200, { items: opinionLib.list(u.searchParams.get('q') || '') }) }
    if (M === 'POST') { const r = opinionLib.save(await jbody(req, 1024 * 1024), me); if (r.error) return json(res, r.status, { error: r.error });
      audit({ ...who, action: 'opinion_library.save', entity: 'opinion_library', entity_id: r.id }); return json(res, 200, { ok: true, id: r.id }) }
    if (M === 'DELETE') { const id = u.searchParams.get('id'); const ok = opinionLib.remove(id); if (ok) audit({ ...who, action: 'opinion_library.delete', entity: 'opinion_library', entity_id: id }); return json(res, ok ? 200 : 404, ok ? { ok: true } : { error: 'غير موجود' }) }
  }
  if(p==='/api/admin/hujja_archive' && (M==='GET'||M==='POST')){
    if(!need('ai')||!need('docs'))return;
    let archive;
    try{
      const ctx={me,state:cur(),canAll:auth.can(me,'all')};
      archive=require('./lib/hujja-archive').create(path.join(ROOT,'data','hujja-archive.db'));
      let r,action='read';
      if(M==='GET'){const id=u.searchParams.get('id');r=id?archive.read(id,ctx):archive.list(ctx)}
      else{const b=await jbody(req,13*1024*1024);action=String(b.action||'');if(!['save','identity','note'].includes(action))return json(res,400,{error:'إجراء غير معروف'});
        r=archive[action](b,ctx);if(!r.error&&!r.duplicate)audit({...who,action:'hujja_archive.'+action,entity:'hujja_archive',entity_id:String(r.item?.id||b.id||'')});
      }
      return json(res,r.error?r.status:200,r);
    }catch(e){return json(res,400,{error:'تعذر الوصول إلى أرشيف التحليلات: '+String(e.message||e).slice(0,200)})}finally{if(archive)archive.close()}
  }
  if (p === '/api/admin/legal-opinion-050/verify' && M === 'POST') {
    if(!need('docs'))return;
    if(!isLocal(req))return json(res,403,{error:'Local editor only.'});
    try{const b=await jbody(req,1024*1024);return json(res,200,require('./lib/edited-opinion-050.cjs').verify(b.references));}
    catch(e){return json(res,e.status||400,{error:'تعذر التحقق من قائمة الأسانيد.'});}
  }
  if (p === '/api/admin/legal-opinion-050/save' && M === 'POST') {
    if(!need('docs'))return;
    if(!isLocal(req))return json(res,403,{error:'Local editor only.'});
    try{
      const b=await jbody(req,1024*1024);ensureState();
      const prepared=require('./lib/edited-opinion-050.cjs').prepare(b);
      const r=caseDocs.save(prepared,{me,state,canAll:auth.can(me,'all'),stamp:stampS(),editedOpinionVerified:true});
      if(r.error)return json(res,r.status,{error:r.error});
      if(r.rec){store.putRecord('docs',r.rec,me.username,stampS());state.docs=state.docs||[];state.docs.push(r.rec);broadcastRecords([{kind:'docs',rec:r.rec}],null);audit({...who,action:'document.save',entity:'docs',entity_id:r.rec.id,detail:{case:r.rec.k,doc_type:r.rec.kind,chars:r.rec.text.length}});}
      return json(res,200,{ok:true,id:r.id,duplicate:!!r.duplicate,rec:r.rec||null,verification:prepared.verification});
    }catch(e){return json(res,e.status||400,{error:e.status?e.message:'تعذر حفظ مسودة الرأي.'});}
  }
  if (p === '/api/admin/save_document_to_case' && M === 'POST') {
    if (!need('docs')) return;
    ensureState();
    const r = caseDocs.save(await jbody(req, 1024 * 1024), { me, state, canAll: auth.can(me, 'all'), stamp: stampS() });
    if (r.error) return json(res, r.status, { error: r.error });
    if (r.rec) {
      store.putRecord('docs', r.rec, me.username, stampS()); state.docs = state.docs || []; state.docs.push(r.rec);
      broadcastRecords([{ kind: 'docs', rec: r.rec }], null);
      audit({ ...who, action: 'document.save', entity: 'docs', entity_id: r.rec.id, detail: { case: r.rec.k, doc_type: r.rec.kind, chars: r.rec.text.length } });
    }
    return json(res, 200, { ok: true, id: r.id, duplicate: !!r.duplicate, rec: r.rec || null });
  }
  if (p === '/api/admin/case_document_payload' && M === 'GET') {
    if (!need('docs')) return;
    const r = caseDocs.payloadOf({ id: u.searchParams.get('id') }, { me, state: cur(), canAll: auth.can(me, 'all') });
    return json(res, r.error ? r.status : 200, r.error ? { error: r.error } : r);
  }
  if (p === '/api/admin/case_documents' && M === 'GET') {
    if (!need('docs')) return;
    const r = caseDocs.list({ case_id: u.searchParams.get('case_id') }, { me, state: cur(), canAll: auth.can(me, 'all') });
    return json(res, r.error ? r.status : 200, r.error ? { error: r.error } : r);
  }
  if (p === '/api/admin/misbar/legislative-watch') {
    if (!need('manage')) return;
    const LW = require('./lib/legislative-watch'), OUT = path.join(DATA, 'legislative_watch.json'), who2 = me.name || me.username;
    try {
      if (M === 'GET') { const r = LW.runIfChanged({ dbFile: MISBAR_DB, outFile: OUT, force: u.searchParams.get('run') === '1' }); return json(res, 200, { ok: true, changed: r.changed, new_gaps: r.new_gaps, report: r.report }) }
      if (M === 'POST') { const b = (await jbody(req, 64 * 1024)) || {}, n = LW.review(OUT, Array.isArray(b.keys) ? b.keys.slice(0, 300) : [], String(b.status || ''), who2);
        audit({ ...who, action: 'misbar.legislative_watch_review', entity: 'misbar', entity_id: '0', detail: { status: b.status, n } }); return json(res, 200, { ok: true, n }) }
    } catch (e) { return json(res, 400, { error: e.message }) }
  }
  if (p.startsWith('/api/admin/misbar/merged/')) {
    if (!need('manage')) return;
    const MR = require('./lib/merged-review'), a = p.slice(25), who2 = me.name || me.username;
    try {
      if (a === 'overview' && M === 'GET') return json(res, 200, { ok: true, laws: MR.overview(), pending: MR.pendingCount() });
      if (a === 'pending' && M === 'GET') return json(res, 200, { ok: true, items: MR.pending().map(({ old_text, new_text, ...x }) => x) });
      if (a === 'dismiss' && M === 'POST') { const b = (await jbody(req, 64 * 1024)) || {}, n = MR.dismiss(Array.isArray(b.ids) ? b.ids.slice(0, 200) : [], who2); audit({ ...who, action: 'misbar.merged_dismiss', entity: 'misbar', entity_id: '0', detail: { dismissed: n } }); return json(res, 200, { ok: true, dismissed: n }) }
      if (a === 'compare' && M === 'POST') {
        const b = (await jbody(req, 6 * 1024 * 1024)) || {}, id = Number(b.lawId), d = id ? await misbar.docRaw(id) : null;
        if (!d || !d.body) return json(res, 404, { error: 'القانون غير موجود في القاعدة.' });
        const r = MR.compare({ lawId: id, text: b.text, source: b.source }, { rawBody: d.body, by: who2 });
        audit({ ...who, action: 'misbar.merged_compare', entity: 'misbar', entity_id: String(id), detail: { merged: r.merged_articles, attention: r.attention.length } });
        return json(res, 200, r);
      }
      if (a === 'approve' && M === 'POST') {
        const b = (await jbody(req, 6 * 1024 * 1024)) || {}, dr = b.lawId ? await misbar.docRaw(Number(b.lawId)) : null, r = MR.approve({ lawId: b.lawId, text: b.text, ns: b.ns, in_force: b.in_force, source: b.source }, { by: who2, rawBody: (dr && dr.body) || '' });
        try { require('./lib/verified-read').reset() } catch (e) {}
        audit({ ...who, action: 'misbar.merged_approve', entity: 'misbar', entity_id: String(r.law), detail: { applied: r.applied, skipped: r.skipped.length } });
        return json(res, 200, r);
      }
    } catch (e) { return json(res, e.status || 500, { error: e.status ? e.message : 'تعذّر تنفيذ الطلب.' }) }
    return json(res, 404, { error: 'غير موجود' });
  }
  if (p.startsWith('/api/admin/misbar/')) {
    const a = p.slice(18);


    /* Hujja laboratory only — independent from Qanoon HTTP routes. */
    if ((a === 'hujja-lab-local' || a === 'hujja-lab-classify') && M === 'POST') {
      if (!need('ai')) return;
      if (!isLocal(req)) return json(res,403,{error:'متاح من جهاز المكتب فقط.'});
      const b=await jbody(req,128*1024), started=Date.now();
      try {
        const H=require('./lib/hujjah/hydra-lab-v25.cjs');
        if (typeof b.facts!=='string'||b.facts.trim().length<30||b.facts.length>16000) return json(res,400,{error:'أدخل الوقائع بين 30 و16000 حرف.'});
        if(a==='hujja-lab-classify')return json(res,200,{...H.classify(b),branches:Object.fromEntries(Object.entries(SUP_BRANCHES).map(([k,v])=>[k,v[0]]))});
        if(b.region!=='wb'||b.jur!=='ps')return json(res,400,{error:'حدّد فرع القانون ونطاق الضفة الغربية.'});
        const r=H.report(await H.build({...b,branch_confirmed:undefined},DATA),b);
        console.log('[HUJJA-LAB-LOCAL] complete',Date.now()-started,'ms');
        return json(res,200,{result:r,runId:r.runId,ms:Date.now()-started});
      } catch(e) {console.error('[HUJJA-LAB-LOCAL]',e.code||e.message);return json(res,503,{error:'تعذّر التحليل المحلي أو استرجاع المصادر؛ لم يُستخدم اتصال خارجي.',legalApproval:false});}
    }

    if(a==='hujja-strategy'&&M==='POST'){
      if(!need('ai'))return;
      if(!isLocal(req)||(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin)))return json(res,403,{error:'الأداة متاحة من جلسة المكتب المحلية.'});
      const b=await jbody(req,128*1024),ctl=new AbortController(),stop=()=>ctl.abort(),timer=setTimeout(stop,105000);res.once('close',stop);
      try{hujjaStrategy ||= require('./lib/hujjah/strategy-bridge.cjs').create({data:DATA,policy:()=>hybridFactsOn()&&!!hybridProvider(),agent:hybridAgent,audit});const x=await hujjaStrategy(b,me,ctl.signal);if(!res.destroyed&&!res.writableEnded)return json(res,x.status,x.body)}catch(e){if(!res.destroyed&&!res.writableEnded)return json(res,503,{error:'تعذر إعداد السياق المحلي للأداة؛ لم تعتمد نتيجة.',legalApproval:false})}finally{clearTimeout(timer);res.removeListener('close',stop)}
      return;
    }
    /* Question-only Hujja consultation: local corpus, configured office provider. */
    if (a === 'hujja-lab-ask' && M === 'POST') {
      if (!need('ai')) return;
      if(!isLocal(req)||(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin))) return json(res,403,{error:'الاستشارة متاحة من جلسة إدارة المكتب المحلية.'});
      const b=await jbody(req,48*1024),q=typeof b.question==='string'?b.question.trim():'';
      if(q.length<15||q.length>4000)return json(res,400,{error:'أدخل سؤالاً قانونياً من 15 إلى 4000 حرف.'});
      if(OpinionX.nonLegal(q))return json(res,200,{result:{kind:'notice',question:q,text:OpinionX.NOT_LEGAL}});
      const started=Date.now(),ctl=new AbortController();
      const stop=()=>ctl.abort();res.once('close',stop);const timer=setTimeout(stop,100000);
      try{
        const H=require('./lib/hujjah/hydra-lab-v25.cjs'),C=require('./lib/hujjah/hujja-consultation.cjs');
        const analysis=await H.build({facts:q,consultation:true,region:'wb',scope:{statutes:true,cases:false}},DATA);
        const chosen=b.local_only!==true&&hybridOn()?hybridProvider():null,masked=require('./lib/misbar-pii').prepare({question:q}).input.question;
        const call=chosen?async params=>{if(!hybridOn()||ctl.signal.aborted)throw Error('HYBRID_DISABLED');return hybridAgent(params,ctl.signal)}:null;
        const result=await C.answer(masked,analysis,call,chosen?.provider,'مؤشرات محلية؛ لم يُستخدم مزود خارجي.',entry=>{try{audit({action:'misbar.consultation.validation',detail:entry})}catch{}});result.question=q;
        if(!res.destroyed&&!res.writableEnded)return json(res,200,{result,ms:Date.now()-started});
      }catch(e){if(!res.destroyed&&!res.writableEnded)return json(res,503,{error:'تعذر استرجاع الأسانيد المحلية أو إعداد الاستشارة. لم تُعتمد نتيجة.',legalApproval:false});}
      finally{clearTimeout(timer);res.removeListener('close',stop);}
    }
    if(a==='hujja-v1'&&M==='POST'){
      if(!need('ai'))return;
      if(!isLocal(req)||(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin)))return json(res,403,{error:'التحليل متاح من جلسة المكتب المحلية.'});
      const b=await jbody(req,128*1024);if(typeof b.facts!=='string'||b.facts.trim().length<30||b.facts.length>16000||b.region&&b.region!=='wb'||b.jur&&b.jur!=='ps')return json(res,400,{error:'مدخلات الواقعة أو النطاق غير صالحة.'});
      const ctl=new AbortController(),stop=()=>ctl.abort(),timer=setTimeout(stop,110000),started=Date.now();res.once('close',stop);
      try{const selected=b.local_only!==true&&hybridFactsOn()?hybridProvider():null;const call=selected?async p=>{if(!hybridFactsOn()||ctl.signal.aborted)throw Error('HYBRID_DISABLED');return hybridAgent(p,ctl.signal)}:null;
       const r=await require('./lib/hujjah/case-expanded.cjs').prepare({facts:b.facts,region:'wb',side:['claimant','respondent'].includes(b.side)?b.side:null,factDate:b.factDate||null,scope:{statutes:b.scope?.statutes!==false,cases:b.scope?.cases!==false}},DATA,{call,provider:selected?.provider,signal:ctl.signal,audit:entry=>{try{audit({action:'hujja.expanded.validation',detail:entry})}catch{}},persist:report=>store.audit({at:stampS(),action:'hujja.expanded.value_added',entity:'hujja',entity_id:report.runId,detail:report})});
       if(r.schema!=='hujja.analysis.v1'||r.legalApproval!==false||r.sections?.length!==7)throw Error('REPORT_CONTRACT_FAILED');if(!res.destroyed&&!res.writableEnded)return json(res,200,{result:r,runId:r.runId,ms:Date.now()-started});
      }catch(e){if(!res.destroyed&&!res.writableEnded)return json(res,503,{error:'تعذر إعداد التحليل؛ لم تعتمد نتيجة.',legalApproval:false})}finally{clearTimeout(timer);res.removeListener('close',stop)}return;
    }
    if (a === 'article-index' && M === 'GET') { if (!need('ai')) return; return json(res, 200, { index: artIndex ? artIndex.status() : { ready: false, error: 'لا قاعدة تشريعات' }, rulings: rulIndex ? rulIndex.status() : { ready: false }, semantic: semIndex ? semIndex.status() : { ready: false, error: 'لا نموذج تضمين' } }) }
    if (a === 'ask' && M === 'POST') { if (!need('ai')) return;
      if (me.role !== 'admin') return json(res, 403, { error: 'أداة داخلية لإدارة المكتب.' });
      const b = (await jbody(req, 48 * 1024)) || {};
      { const q0 = String(b.question || '').trim(); /* الرأي القانوني (مختاراً أو محوَّلاً إليه تلقائياً) يعمل دون إنترنت بمسودة الإطار القانوني */
        if (ED.offline && b.method !== 'opinion' && !(!b.method && b.amend !== true && OpinionX.autoOpinion(q0))) return json(res, 403, OFFLINE_ERR) }
      /* قرار المستشار 2026-11-11 18:48 (4): الآليتان الجديدتان في «اسأل مسبار» أيضاً. يختارها المحامي؛ وسؤال «الفرق بين…/قارن…» القصير يُقترح له «مقارنة مفاهيم». */
      /* التحويل التلقائي إلى «رأي قانوني» (اعتماد المستشار 16/11 11:07): نص طويل، أو بيان أو قرار أو تعميم، أو طلب رأي صريح. «plain» يمنعه */
      const rawQ = String(b.question || '').trim(), autoOp = !b.method && b.amend !== true && OpinionX.autoOpinion(rawQ);
      const askM = ['multi', 'compare', 'opinion'].includes(b.method) ? b.method : autoOp ? 'opinion' : (!b.method && b.amend !== true && ASK_CMP_RX.test(String(b.question || '')) && String(b.question || '').trim().length < 300 ? 'compare' : '');
      const q = String(b.question || '').trim().slice(0, askM ? 6000 : require('./lib/decision-core.js').inputLimit());
      if (q.length < 4) return json(res, 400, { error: 'اكتب السؤال.' });
      /* 1.1.10: طلب محتوى غير قانوني (فيديو، منشور، إعلان…) بلا طلب رأي صريح يُردّ بتنبيه قبل أي استرجاع أو استدعاء */
      if ((!b.method || b.method === 'opinion') && OpinionX.nonLegal(q)) { try { audit({ action: 'misbar.ask.not_legal', detail: { len: q.length } }) } catch (e) {}
        return sendAskLedger(res, 200, { result: { kind: 'notice', question: q, text: OpinionX.NOT_LEGAL } }) }
      if (askM) { try {
          if (typeof misbarMakanz.verdict !== 'function') return json(res, 503, { error: 'الأداة غير متاحة.' });
          let arts = [], refs0 = null, ox = null, rulingsX = [];
          if (askM === 'opinion') { /* الرأي القانوني العام: استرجاع واسع — السؤال ومفاهيمه، كل استعلام في القاعدة كلها، والمواد الحاكمة مثبَّتة أولاً */
            ox = OpinionX.expand(q);
            const lists = artIndex?.ready() ? [] : await Promise.all(ox.queries.map(qq => localBridge('/api/internal/makanz-qbank', { question: qq.slice(0, 600), ground: true }, 45000)
              .then(x => (x.articles || []).map(a => ({ source_id: a.law, article: a.article, law: a.law_name }))).catch(() => [])));
            if (!artIndex?.ready() && !(lists[0] || []).length) { const L2 = await Promise.all(OpinionX.sentences(q, 3).map(s => localBridge('/api/internal/makanz-qbank', { question: s, ground: true }, 45000)
              .then(x => (x.articles || []).map(a => ({ source_id: a.law, article: a.article, law: a.law_name }))).catch(() => []))); lists.push(...L2) }
            { const gen = await lawRetrieve(q, ox, 36, false, false); rulingsX = gen.rulings || [];
              const genRefs = gen.arts.map(a => ({ source_id: a.law, article: a.article, law: a.law_name }));
              /* قاعدة المبادئ (1.1.16، اعتماد المستشار 13:38): القواعد الكلية من مجلة الأحكام العدلية وحدها — المواد 2 إلى 100 والمادة 356 — بنصها الحرفي من القاعدة؛ حتى ثلاث، الأقرب إلى المسألة */
              const maxims = majallaMaxims(q, gen.plan, 3);
              /* المحرك العام أولاً متى كان جاهزاً؛ المفاهيم المثبَّتة طبقة تقوية (أربع مواد) لا بديل */
              refs0 = gen.ready && genRefs.length ? OpinionX.merge(ox.pins.slice(0, 4).concat(genRefs.slice(0, 7), maxims), [genRefs.slice(7), pinRefs(q, '')].concat(lists, [ox.pins.slice(4)]), 36)
                : OpinionX.merge(ox.pins.concat(pinRefs(q, '')), lists, 36) }
            const AS = require('./lib/ask-opinion-scope.js');
            let scoped = {refs:refs0,topics:AS.topics(q).map(({id,issue})=>({id,issue})),rejected:[]};
            if (artIndex && artIndex.ready()) scoped = AS.choose(q,artIndex,refs0,36);
            refs0=scoped.refs;
            if (!refs0.length) { try { audit({ action: 'misbar.ask.no_text', detail: { method: 'opinion' } }) } catch (e) {} return sendAskLedger(res, 200, { result: { kind: 'notice', question: q, text: OpinionX.NO_TEXT } }) }
            arts = lists.flat().map(r => ({ law_name: r.law, article: r.article }));
            const draft = async why => { const card = await misbarMakanz.opinionDraft(q, refs0, ox.concepts); try { audit({ action: 'misbar.ask.opinion_draft', detail: { why, items: card.opinion.framework.length } }) } catch (e) {}
              return sendAskLedger(res, 200, { result: { kind: 'verdict', method: 'opinion', auto: false, label: 'مسودة الإطار القانوني (محلي)', question: q, card, grounding: [], cites: [], badge: 'yellow' } }) };
            if (ED.offline || b.local_only) return draft('offline');
            const opinionStarted = Date.now();
            const opinionBudget = 36000;
            async function requestOpinion(input, user) {
              const remaining = Math.max(0, opinionBudget - (Date.now() - opinionStarted));
              if (!remaining) return { status: 504 };
              let timer;
              try {
                return await Promise.race([
                  misbarMakanz.verdict(input, user),
                  new Promise(resolve => { timer = setTimeout(() => resolve({ status: 504 }), remaining); })
                ]);
              } finally { clearTimeout(timer); }
            }
            const r1 = await requestOpinion({ consent: true, method: 'opinion', facts: q.length < 20 ? q + ' — سؤال قانوني.' : q, concepts: ox.concepts, refs: refs0, ask_scope: scoped }, me);
            if (r1.status !== 200 || !r1.body || !r1.body.card) { if (r1.status >= 500 || /الاتصال|ENOTFOUND|ECONN|fetch failed|timeout/i.test(String(r1.body && r1.body.error || ''))) return draft(r1.status === 504 ? 'deadline' : 'net'); return json(res, r1.status === 200 ? 502 : r1.status, r1.body && r1.body.error ? r1.body : { error: 'تعذّر الجواب الآن، حاول بعد قليل.' }) }
            if (r1.body.card.opinion && r1.body.card.opinion.no_issue) { try { audit({ action: 'misbar.ask.not_legal', detail: { by: 'model' } }) } catch (e) {}
              return sendAskLedger(res, 200, { result: { kind: 'notice', question: q, text: OpinionX.NOT_LEGAL } }) }
            /* الجولة الثانية (1.1.15): النموذج طلب نصوصاً تنقصه بألفاظ بحث → تُسترجع من الفهرس (غير ما أُرفق) ويُعاد الرأي مرة واحدة بها */
            let card1 = r1.body.card; const need = (card1.opinion && card1.opinion.need) || [];
            if (need.length && artIndex && artIndex.ready() && Date.now() - opinionStarted <= opinionBudget - 12000) { try { const key = r => String(r.source_id).replace(/\D/g, '') + ':' + String(r.article).replace(/\D/g, '');
              const extra = artIndex.searchGroups(need.map(t => ({ queries: [{ q: t, w: 1 }], hintLaws: [], take: 3 })), { cap: 12, exclude: new Set(refs0.map(key)) }).filter(a=>AS.scope(q,a).status!=='OUT_OF_SCOPE');
              if (extra.length) { const used = new Set((card1.basis || []).map(x => String(x.source_id).replace(/\D/g, '') + ':' + x.no));
                const refs2 = OpinionX.merge(refs0.filter(r => used.has(key(r))).concat(extra.map(a => ({ source_id: a.law, article: a.article, law: a.law_name }))), [refs0], 48);
                const r2 = await requestOpinion({ consent: true, method: 'opinion', facts: q.length < 20 ? q + ' — سؤال قانوني.' : q, concepts: ox.concepts, refs: refs2, ask_scope: scoped }, me);
                if (r2.status === 200 && r2.body && r2.body.card && r2.body.card.opinion && !r2.body.card.opinion.no_issue) { card1 = r2.body.card; refs0 = refs2;
                  card1.opinion.round2 = { asked: need, added: extra.map(a => ({ law: a.law_name, article: a.article })) } } }
              try { audit({ action: 'misbar.ask.round2', detail: { asked: need.length, found: extra.length, applied: !!(card1.opinion && card1.opinion.round2) } }) } catch (e) {} } catch (e) { } }
            try { audit({ action: 'misbar.ask.method', detail: { method: 'opinion', articles: (card1.basis || []).length, concepts: ox.concepts.map(c => c.id) } }) } catch (e) {}
      /* MQ_OPINION_GATE_WIRED — ربط «الرأي القانوني» بنواة القرار القائمة قبل الإخراج (2026-11-18 09:52، بيئة الاختبار): لا محرك موازٍ */
      const _og = require('./lib/opinion-gate.js'), _opRes = { kind: 'verdict', method: 'opinion', auto: !b.method, question: q, card: card1, ...(require('./lib/opinion-gate.js').on() ? { gate_required: true } : {}) };
      if (_og.on() && require('./lib/citation-gate.js').mode() !== 'off') { try { const _raw = _og.toRaw(card1);
        if (_raw) { const SAo = require('./lib/misbar-makanz').splitArticles; _opRes.direct = await require('./lib/decision-core.js').decide({ text: q, raw: _raw, sources: refs0.map(r => ({ source_id: 'M' + String(r.source_id).replace(/\D/g, ''), article: String(r.article) })), path: 'ask', mode: require('./lib/citation-gate.js').mode(),
          dates: require('./lib/legal-review.js').datesFrom(b), read: async (l, n) => { const d = await misbar.doc(Number(String(l).replace(/\D/g, ''))); return d && d.body ? String(SAo(d.body).get(Number(n)) || '') : '' }, lawBlock: async () => '', negativeRules: [] }) } } catch (e) { _opRes.engine_error = String(e.message || e).slice(0, 160) }
        _og.annotate(_opRes, _opRes.direct || null) } else _opRes.engine_check = { status: 'not_checked' };
            return sendAskLedger(res, 200, { result: { ..._opRes, kind: 'verdict', method: 'opinion', auto: !b.method, label: 'عقل مسبار يجيب — رأي قانوني', question: q, card: _opRes.card, rulings: rulingsX, grounding: refs0.map(r => ({ law_name: r.law, article: r.article })), cites: [], badge: 'yellow', ...askGateNote() } });
          } else { try { arts = ((await localBridge('/api/internal/makanz-qbank', { question: q.slice(0, 600), ground: true }, 45000)).articles || []).slice(0, askM === 'multi' ? 12 : 8) } catch (e) { arts = [] }
            if (!arts.length) { const L2 = await Promise.all(OpinionX.sentences(q, 3).map(s => localBridge('/api/internal/makanz-qbank', { question: s, ground: true }, 45000).then(x => (x.articles || []).slice(0, 4)).catch(() => []))); arts = L2.flat() }
            ox = OpinionX.expand(q);
            { const capM = askM === 'multi' ? 12 : 8, gen = await lawRetrieve(q, ox, capM, true), old = arts.map(a => ({ source_id: a.law, article: a.article, law: a.law_name }));
              const genRefs = gen.arts.map(a => ({ source_id: a.law, article: a.article, law: a.law_name }));
              refs0 = gen.ready && genRefs.length ? OpinionX.merge(ox.pins.slice(0, 4).concat(genRefs.slice(0, capM - 5)), [genRefs.slice(capM - 5), pinRefs(q, ''), old, ox.pins.slice(4)], capM)
                : OpinionX.merge(ox.pins.concat(pinRefs(q, '')), [old], capM) }
            if (!refs0.length) { try { audit({ action: 'misbar.ask.no_text', detail: { method: askM } }) } catch (e) {} return sendAskLedger(res, 200, { result: { kind: 'notice', question: q, text: OpinionX.NO_TEXT } }) } }
          const r = await misbarMakanz.verdict({ consent: true, method: askM, facts: q.length < 20 ? q + ' — سؤال قانوني.' : q, concepts: ox ? ox.concepts : undefined,
            refs: refs0 || arts.map(a => ({ source_id: a.law, article: a.article, law: a.law_name })).concat(pinRefs(q, '')) }, me);
          if (r.status !== 200 || !r.body || !r.body.card) return json(res, r.status === 200 ? 502 : r.status, r.body && r.body.error ? r.body : { error: 'تعذّر الجواب الآن، حاول بعد قليل.' });
          try { audit({ action: 'misbar.ask.method', detail: { method: askM, articles: (r.body.card.basis || []).length } }) } catch (e) {}
          return sendAskLedger(res, 200, { result: { kind: 'verdict', method: askM, auto: !b.method, label: 'عقل مسبار يجيب', question: q, card: r.body.card, grounding: arts.map(a => ({ law_name: a.law_name, article: a.article })), cites: [], badge: 'yellow', ...askGateNote() } }) }
        catch (e) { return json(res, e.status && e.status < 600 ? e.status : 503, { error: [502, 503, 404].includes(e.status) ? e.message : 'تعذّر الجواب الآن، حاول بعد قليل.' }) } }
      try { const cq = b.amend === true ? null : citedQuery(q); if (cq) { const out = await askCited(cq); try { audit({ action: 'misbar.ask.cited', detail: { law: out.law.id, art: out.art, n: out.items.length } }) } catch (e) {} return sendAskLedger(res, 200, { result: out }) }
        const out = b.amend === true ? await explainAmendment(q) : await askMisbar(q, { dates: require('./lib/legal-review.js').datesFrom(b), evidence: require('./lib/evidence-register.js').fromBody(b, q), elementConfirmations: require('./lib/evidence-register.js').confirmationsFromBody(b) });
        if (reportsOn() && b.case_id && out && out.direct) { try { out.report_ledger_saved = require('./lib/report-routes.js').recordAsk({ caseId: String(b.case_id), me, question: q, direct: out.direct }, reportDeps()) } catch (e) { out.report_ledger_saved = false } } try { audit({ action: b.amend === true ? 'misbar.ask.amend' : 'misbar.ask', detail: { badge: out.badge, cites: out.cites.length } }) } catch (e) {} return sendAskLedger(res, 200, { result: out }) }
      catch (e) { /* البند 4: فشل التوليد يُسجَّل بنوعه ومرحلته ومحاولاته (المفتاح يعمل)؛ ولا يُعرض جواب */
        if (e.failure) { try { audit({ action: 'misbar.ask.gen_failure', detail: { type: e.failure.type, stage: e.failure.stage, attempts: (e.generation || {}).attempts ? e.generation.attempts.length : 0 } }) } catch (x) {}
          return json(res, 502, { error: e.message, failure: e.failure, generation: e.generation || null }) }
        return json(res, e.status && e.status < 600 ? e.status : 503, { error: [502, 503, 404].includes(e.status) ? e.message : 'تعذّر الجواب الآن، حاول بعد قليل.' }) } }
    if (a === 'qbank' && M === 'POST') { if (!need('ai')) return;
      try { return json(res, 200, { result: await localQbank(await jbody(req, 32 * 1024)) }) }
      catch (e) { return json(res, e.status === 404 ? 404 : 503, { error: e.status === 404 ? 'سؤال غير موجود في البنك' : 'محرك البنك المحلي غير متاح حالياً' }) } }
    if (a === 'local/check' && M === 'POST') { const b0 = (await jbody(req, 2 * 1024 * 1024)) || {}; const al0 = LocalBrain.detectContradictions(String(b0.text || '').slice(0, 200000)); try { LocalStats.recordCheck('draft', al0) } catch (e) {} return json(res, 200, { alerts: al0 }) }
    if (a === 'local/stats' && M === 'GET') return json(res, 200, { stats: LocalStats.snapshot(), tools: LocalBrain.analyzeCase('', {}).tools });
    if (a === 'local/periods' && M === 'GET') return json(res, 200, { periods: LocalBrain.listPeriods() });
    if (a === 'local/deadline' && M === 'POST') { const b1 = (await jbody(req, 65536)) || {}; const dr1 = LocalBrain.periodDeadline(String(b1.period || ''), String(b1.mode || ''), String(b1.date || '')); if (dr1 && dr1.ok) { try { LocalStats.recordDeadline() } catch (e) {} } return json(res, 200, dr1) }
    if (a === 'case/local' && M === 'GET') { const r0 = await caseBrain.handle('plain', 'GET', Object.fromEntries(u.searchParams), null, me, w => auth.can(me, w === 'write' ? 'ai' : w), who); if (r0.status !== 200) return json(res, r0.status, r0.body); const q0 = Object.fromEntries(u.searchParams), S0 = cur() || {}, k0 = (S0.cases || []).find(c => String(c.id) === String(q0.k || '')); const ac0 = LocalBrain.analyzeCase(r0.body, { S: S0, k: k0 }); try { if (k0) LocalStats.recordCheck(String(k0.id), ac0.alerts) } catch (e) {} try { ac0.similar = await LocalSimilar.find(String((r0.body && r0.body.text) || '')); if (k0 && ac0.similar && ac0.similar.items) LocalStats.recordSimilar(String(k0.id), ac0.similar.items) } catch (e) { ac0.similar = { ready: false, error: true } } return json(res, 200, ac0) }
    if (a === 'lab-templates' && M === 'POST') { if (!need('ai')) return; const b=await jbody(req, 2 * 1024 * 1024); if (b.action==='run' && ED.offline && !hybridOn()) return json(res,403,OFFLINE_ERR); const r=await labTemplates.handle(b,me,who); return json(res,r.status,r.body) }
    if (a.startsWith('case/')) { if (ED.offline && !hybridOn() && a === 'case/run') return json(res, 403, OFFLINE_ERR); const r = await caseBrain.handle(a.slice(5), M, Object.fromEntries(u.searchParams), () => jbody(req, 2 * 1024 * 1024), me, w => auth.can(me, w === 'write' ? 'ai' : w), who); return json(res, r.status, r.body) }
    /* المسبار المحلي: يعمل دون إنترنت حتى في وضع عدم الاتصال، من القاعدة المحلية وحدها */
    if (a.startsWith('local/') && M === 'POST') {
      /* تعليم المسبار (تقييم النتائج وقاموس المكتب) لمن يعمل على القضايا */
      if (['local/feedback', 'local/dict-save', 'local/learned-del'].includes(a) && !need('cases')) return;
      if (a === 'local/learned-reset' && !need('manage')) return;
      const b = await jbody(req, 4 * 1024 * 1024); let inp = b;
      if (b.k) { const c = await caseBrain.handle('plain', 'GET', { k: String(b.k) }, null, me, w => auth.can(me, w === 'write' ? 'ai' : w), who); if (c.status !== 200) return json(res, c.status, c.body); inp = { text: c.body.text, title: c.body.title, caseInfo: c.body, region: b.region, eventDate: b.eventDate } }
      const r = await misbarLocal.handle(a.slice(6), inp, me, audit); if (r.status === 200 && inp.caseInfo) r.body.caseInfo = { docs: inp.caseInfo.docs, read: inp.caseInfo.read, unread: inp.caseInfo.unread, titles: inp.caseInfo.titles }; return json(res, r.status, r.body);
    }
    if (a === 'contract' && M === 'POST') { if (!need('ai')) return; const r = await misbarContract.contract(await jbody(req, 1024 * 1024), me); return json(res, r.status, r.body) }
    if (a === 'stt' && M === 'POST') { if (!need('ai')) return; const r = await misbarStt.transcribe(await jbody(req, 3 * 1024 * 1024), me); return json(res, r.status, r.body) }
    if (a === 'analyze' && M === 'POST') { if (!need('ai')) return; const bA = await jbody(req, 2 * 1024 * 1024), r = await misbarAi.analyze(bA, me);
      /* فجوات الرواية (2026-11-19): إشارات القصد والعلم ونطاق النفي من الوقائع المكتوبة، تُعرض قبل النتيجة — lib/fact-signals.js */
      try { const ft = String((bA && (bA.facts || (bA.task === 'search' ? bA.question : ''))) || '').trim(); if (process.env.MQ_FACT_SIGNALS === 'on' && ft.length >= 12 && r.status === 200 && r.body && typeof r.body === 'object' && !['translate', 'contract', 'document'].includes(bA.task)) { const sg = require('./lib/fact-signals.js').analyze(ft); r.body.fact_notes = sg.notes; r.body.fact_state = { intent: sg.intent, knowledge: sg.knowledge, fault: sg.fault } }
        if (process.env.MQ_FACT_TRACKS === 'on' && ft.length >= 12 && r.status === 200 && r.body && typeof r.body === 'object' && !['translate', 'contract', 'document'].includes(bA.task)) { const tk = require('./lib/fact-tracks.js').analyze(ft); if (tk.tracks.length > 1) r.body.fact_tracks = tk } } catch (e) { }
      return json(res, r.status, r.body) }
    /* مكنز عدالة القانون: تحليل IRAC موسّع، وإعادة صياغة، وبنود بديلة، ومذكرة دفاع — من نصوص القاعدة فقط */
    /* استخراج بيانات من نص (وقائع القضية / العقود): كان المعالج موجوداً في مكنز عدالة بلا مسار يستدعيه فيرجع 404 */
    if (a === 'extract' && M === 'POST') { if (!need('ai')) return; if (typeof misbarMakanz.extract !== 'function') return json(res, 503, { error: 'خدمة الاستخراج غير متاحة حالياً.' }); const r = await misbarMakanz.extract(await jbody(req, 2 * 1024 * 1024), me); return json(res, r.status, r.body) }
    if (['judge','judgememo','principle','conflict'].includes(a) && M==='POST') {
      if(!need('ai'))return;
      if(!isLocal(req)||(req.headers.origin&&!['http://localhost:8183','http://127.0.0.1:8183'].includes(req.headers.origin)))return json(res,403,{error:'الأداة متاحة من جلسة المكتب المحلية.',legalApproval:false});
      const b=await jbody(req,2*1024*1024),ctl=new AbortController(),stop=()=>ctl.abort(),timer=setTimeout(stop,75000);res.once('close',stop);
      try{const service=require('./lib/hujjah/unified-judicial-tools.cjs').create({data:DATA,policy:()=>hybridFactsOn()&&!!hybridProvider(),agent:async(p,signal)=>{if(!hybridFactsOn()||signal?.aborted)throw Error('HYBRID_DISABLED');return hybridAgent(p,signal)}});
       const r=await service(a,b,ctl.signal);if(!res.destroyed&&!res.writableEnded)return json(res,r.status,r.body);
      }catch(e){if(!res.destroyed&&!res.writableEnded)return json(res,503,{error:'تعذر إعداد الأداة؛ لم تُعتمد نتيجة.',legalApproval:false});}finally{clearTimeout(timer);res.removeListener('close',stop)}return;
    }
    if (a === 'lawbundle' && M === 'POST') { if (!need('ai')) return; if (!misbarLB) return json(res, 503, { error: 'الأداة غير متاحة.' }); const r = await misbarLB.review(await jbody(req, 256 * 1024), me, audit); return json(res, r.status, r.body) } if (a === 'cassation' && M === 'POST') { if (!need('ai')) return; if (!misbarCass) return json(res, 503, { error: 'الأداة غير متاحة.' }); const cb = await jbody(req, 2 * 1024 * 1024); if (cb && cb.deep && ED.offline) return json(res, 403, OFFLINE_ERR); const r = await misbarCass.review(cb, me); return json(res, r.status, r.body) }
    /* العقل القضائي المستقل (المرحلة الأولى، موافقة المستشار 2026-11-12 09:42): بطاقة القاضي وحدها دون تحليل المحامي الطويل.
       المواد: القاموس، والمحرك المحلي (قراءة فقط)، وسجل التشريعات. لا يعمل دون وقائع، ولا الاستئناف والنقض دون الحكم المطعون فيه */
    /* محاكي الجلسة (طلب المستشار 2026-11-12 11:46): start / answer / report */
    if (a === 'simulate' && M === 'POST') { if (!need('ai')) return;
      const SM = misbarMakanz.simulator; if (!SM) return json(res, 503, { error: 'محاكي الجلسة غير متاح.' });
      const b = (await jbody(req, 64 * 1024)) || {}, step = String(b.step || 'start');
      if (step === 'start' && b.consent && ED.offline) b.consent = false;
      const r = step === 'answer' ? SM.answer(b, me) : step === 'help' ? await SM.help(b, me) : step === 'report' ? SM.report(b, me) : await SM.start(b, me);
      return json(res, r.status, r.body) }
    /* اعتماد «المبدأ المستقر» لمرجع ثابت: للمسؤول فقط، ومن مقتطف حرفي في حكم مرتبط */
    if (a === 'citeprinciple' && M === 'POST') { if (!need('ai')) return; if (me.role !== 'admin') return json(res, 403, { error: 'اعتماد المبدأ للمستشار (المسؤول) فقط.' }); if (!masterCites) return json(res, 503, { error: 'دليل الاستشهادات غير متاح.' });
      const b = (await jbody(req, 8 * 1024)) || {}; const r = masterCites.setPrinciple({ cit_id: b.cit_id, rcit: b.rcit, clear: b.clear === true }, me.username);
      if (!r.error) audit({ ...who, action: b.clear ? 'misbar.cite_principle_clear' : 'misbar.cite_principle', entity: 'misbar', entity_id: String(b.cit_id || ''), detail: { rcit: b.rcit || '' } });
      return json(res, r.error ? 400 : 200, r) }
    if (a === 'reverify-ai' && M === 'POST') { if (!need('ai')) return; if (typeof misbarMakanz.aiVerify !== 'function') return json(res, 503, { error: 'الفحص المتقدم غير متاح حالياً.' }); const r = await misbarMakanz.aiVerify(await jbody(req, 2 * 1024 * 1024), me); return json(res, r.status, r.body) }
    if (a === 'caselaw' && M === 'POST') { if (!need('ai')) return; if (!misbarCaseLaw) return json(res, 503, { error: 'فهرس الاستشهاد غير متاح على هذا الجهاز.' });
      try { const b = await jbody(req, 16 * 1024), r = await misbarCaseLaw.map(b); if (!r.error) audit({ ...who, action: 'misbar.caselaw', entity: 'misbar', detail: { law: r.law && r.law.id, article: r.article, total: r.total, shown: r.shown, red: r.counts && r.counts.red, amber: r.counts && r.counts.amber, principles: (r.principles || []).length } }); return json(res, r.error && !r.building ? 400 : 200, r) } catch (e) { return json(res, 400, { error: 'تعذّر رسم الخريطة: ' + String(e.message || e).slice(0, 200) }) } }
    if (a === 'impact' && M === 'POST') { if (!need('ai')) return; if (!misbarImpact) return json(res, 503, { error: 'الأداة غير متاحة.' });
      try { const r = await misbarImpact.analyze(await jbody(req, 256 * 1024)); audit({ ...who, action: 'misbar.impact', entity: 'misbar', detail: { fact_date: r && r.fact_date || '', laws: (r && r.laws || []).length, alerts: (r && r.alerts || []).length } }); return json(res, 200, r) } catch (e) { return json(res, 400, { error: 'تعذّر تحليل أثر التشريع: ' + String(e.message || e).slice(0, 200) }) } }
    /* سطر التصنيف قبل أي تحليل (قرار المستشار 2026-11-10 12:07): عقل المسبار يصنّف في المسار السحابي، والمحرك المحلي في
       المسار المحلي أو دون إنترنت؛ اختيار المحامي الصريح يُعرض كما هو. لا تحليل قبل أن يوافق المحامي على الفرع. */
    if (a === 'classify' && M === 'POST') { if (!need('ai')) return;
      const b = await jbody(req, 256 * 1024);
      const facts = String(b.facts || '').trim().slice(0, 4000);
      const out = { branches: Object.fromEntries(Object.entries(SUP_BRANCHES).map(([k, v]) => [k, v[0]])) };
      if (facts.length < 8) return json(res, 200, { ...out, branch: '', source: 'none', reason: 'يلزم نص الوقائع للتصنيف.' });
      try {
        const sp = await superviseBranch(facts);
        if (sp) return json(res, 200, { ...out, ...sp, source: 'local' });
      } catch (e) {}
      return json(res, 200, { ...out, branch: '', source: 'none', reason: 'تعذّر التصنيف الخارجي. اختر الفرع يدوياً أو أعد المحاولة.' });
    }
    /* «رأي مسبار القاطع» (قرارات المستشار 2026-11-10 12:12 و12:14 و12:26؛ السحابي فقط): المحرك المحلي يملأ البطاقة في فرع
       يعرف قواعده؛ وإلا فعقل المسبار من الوقائع والنصوص (رؤوس المحرك المحلي ثم التشريعات المسترجعة)، ومعه «العقل الثاني»
       حين لا قواعد محلية للفرع. النصوص تُقرأ من القاعدة في lib/misbar-makanz.js، لا من المتصفح. */
    if (a === 'verdict' && M === 'POST') { if (!need('ai')) return;
      if (ED.offline && !hybridOn()) return json(res, 403, OFFLINE_ERR);
      const b = await jbody(req, 512 * 1024);
      if (b.local_only) return json(res, 400, { error: 'رأي مسبار القاطع يعمل في التحليل السحابي فقط.' });
      const CF=require('./lib/central-facts-060.cjs');const bound=b.runId?CF.get(me.id||me.username,b.runId):null;if(b.runId&&!bound)return json(res,409,{error:'سجل القضية غير متاح لهذه الجلسة؛ أعد التحليل.'});const br=bound?.branch||(SUP_BRANCHES[String(b.branch||'')]?String(b.branch):'');const central=bound||CF.create(b,br);if(bound){try{CF.apply(b,bound)}catch(e){return json(res,409,{error:'تغيرت الوقائع عن السجل المركزي؛ أعد التحليل.'})}}
      const heads = []; let la = null;
      try { la = await localPythonAnalyticsRetry({ facts: b.facts, evidence: b.evidence, opponent_defenses: b.opponent_defenses, side: b.side, _case_type: br ? SUP_BRANCHES[br][1] : '' });
        for (const art of ((la && la.elements) || {}).articles || []) {
          const sid = String(art.ref || '').replace(/\D/g, ''); if (!sid) continue;
          for (const n of [String(art.article || '').match(/\d+/), ...String(art.note || '').matchAll(/المادة\s*\(?(\d+)/g)].filter(Boolean).map(m => m[1] || m[0]))
            heads.push({ source_id: sid, article: n, law: '' });
          if (heads.length >= 6) break;
        } } catch (e) { la = null }
      const supported = !!(la && la.elements && Array.isArray(la.elements.articles) && la.elements.articles.length);
      /* موافقة المستشار 2026-11-12 08:24: مواد القاموس المثبَّتة تُرفق بعد مواد المحرك المحلي وقبل مواد التحليل؛ مجموعة إصابة العمل أولاً، ثم البقية بالتناوب */
      const thPins = pinRefs([b.facts, b.document].filter(Boolean).join('\n'), br === 'criminal' ? 'criminal' : '');
      const stat = (Array.isArray(b.statutes) ? b.statutes : []).slice(0, b.method === 'multi' ? 14 : 10).map(s => ({ source_id: s && s.source_id, article: s && s.article, law: s && s.law, from_analysis: true }));
      /* 1.1.17 (اعتماد المستشار 2026-11-16 14:59: «يجب أن يكون التعديل يشمل الاثنين»): مختبر الحجة يأخذ من المحرك العام نفسه الذي يأخذ منه الرأي القانوني —
         المواد المثبتة بالمفاهيم، والاسترجاع على كل التشريع (خطة البحث + BM25 + الدلالي)، والقواعد الكلية من المجلة، وأحكام فهرس الأحكام للقياس.
         ترتيب المستشار (2026-11-12 08:24) وسقوفه (07:49) باقية: المحرك المحلي ثم القاموس (وإصابة العمل أولاً)، ثم الطبقة العامة بالتناوب مع مواد التحليل فيما بقي من السقف */
      const gq = [b.facts, b.document].filter(Boolean).join('\n').slice(0, 4000); let labGen = { arts: [], plan: [], rulings: [] }, labOx = { pins: [] }, labMax = [];
      try { labOx = OpinionX.expand(gq); labGen = await lawRetrieve(gq, labOx, 10, !ED.offline && !b.local_only); labMax = majallaMaxims(gq, labGen.plan, 2) } catch (e) { }
      const labRefs = labGen.arts.map(a => ({ source_id: a.law, article: a.article, law: a.law_name }));
      /* 1.1.18 (اعتماد المستشار 2026-11-16 15:29، الخيار أ): ثلاثة مقاعد محجوزة للمحرك العام ضمن السقف (8، و12 لمتعدد الأطراف) — المحرك المحلي ثم القاموس فيما قبلها، ثم البقية */
      const capL = b.method === 'multi' ? 12 : 8, keyR = r => String(r.source_id).replace(/\D/g, '') + ':' + String(r.article).replace(/\D/g, '');
      const pri = OpinionX.merge(heads.concat(thPins), [], capL - 3), inPri = new Set(pri.map(keyR));
      const genL = OpinionX.merge(labOx.pins.slice(0, 2).concat(labRefs.slice(0, 2), labMax.slice(0, 1)), [labRefs.slice(2), labOx.pins.slice(2), labMax.slice(1)], 24).filter(r => !inPri.has(keyR(r)));
      const refs = OpinionX.merge(pri.concat(genL.slice(0, 3)), [heads.concat(thPins), stat, genL.slice(3)], 30);
      if (typeof misbarMakanz.verdict !== 'function') return json(res, 503, { error: 'الأداة غير متاحة.' });
      const r = await misbarMakanz.verdict({ consent: b.consent, facts: b.facts, document: b.document, opponent_defenses: b.opponent_defenses, parties: b.parties, redact: b.redact, refs,
        local: supported ? la : null, need_mind: !supported, branch: br, branch_label: br ? SUP_BRANCHES[br][0] : '', _central_record:central,
        method: ['elements', 'irac', 'analogy', 'reverse', 'multi', 'compare', 'judge_trial', 'judge_appeal', 'judge_cass'].includes(b.method) ? b.method : 'elements', judgment: b.judgment, appeal_grounds: b.appeal_grounds, /* إصلاح 2026-11-12: الآليتان الجديدتان (قرار 18:48) كانتا تُحوَّلان هنا إلى «الأركان» */
        rulings: (Array.isArray(b.rulings) ? b.rulings : []).slice(0, 10).map(x => ({ source_id: x && x.source_id, court: x && x.court, case_number: x && x.case_number, country: x && x.country })).concat((labGen.rulings || []).map(x => ({ source_id: x.id, country: 'فلسطين' }))).slice(0, 12) }, me);
      if(r.status===200&&r.body?.card){const card=r.body.card;card.central_guard=CF.audit(card,central);CF.quarantine(card,card.central_guard);card.central_record_sha256=central.record_sha256;}
      return json(res, r.status, r.body);
    }
    if (a === 'hujja_makanz' && M === 'POST') { if (!need('ai')) return;
      /* مختبر الحُجّة (PIXEL): محرك معزول في hujja-pixel/lib — لا يمس محرك مختبر الحُجّة الأصلي */
      const HX = global.__hujjaPx || (global.__hujjaPx = (() => { try { return require('./hujja-pixel/lib/misbar-makanz').createMakanz({ misbar, connect: (u2, o) => misbarAi.connect(u2, o), arts: require('./hujja-pixel/lib/misbar-articles.js').createArticles({ misbar }), audit, sem: () => misbarSem, citelinks, hybrid: { local: () => (typeof localIntelligence !== 'undefined' ? localIntelligence : null), caseOf: cid => ({ rec: (cur().cases || []).find(k => String(k.id) === String(cid)) || null, docs: cur().docs || [] }), dsConfigured: () => !!dsKey(), dsCall: args => MisbarAi.callDeepSeek(dsKey(), args, fetch, process.env.MQ_DEEPSEEK_MODEL), canCase: (u2, cid) => !!u2 && !!cid && cur().cases.some(k => String(k.id) === String(cid)) && (auth.can(u2, 'all') || (u2.cases || []).map(String).includes(String(cid))) } }) } catch (e) { console.error('hujja-pixel', e.message); return { handle: async () => ({ status: 503, body: { error: 'مختبر الحُجّة (PIXEL) غير متاح: ' + e.message } }) } } })());
      const r = await HX.handle(await jbody(req, 2 * 1024 * 1024), me); return json(res, r.status, r.body);
    }
    if (a === 'dstest' && M === 'POST') {
      if (!need('manage')) return; const k = dsKey();
      if (!k) return json(res, 200, { ok: false, message: 'Error', error: 'لا يوجد مفتاح محفوظ.' });
      const t0 = Date.now();
      try { await MisbarAi.callDeepSeek(k, { system: 'أجب بكلمة واحدة فقط.', user: 'قل: تم', maxTokens: 16 }, fetch, process.env.MQ_DEEPSEEK_MODEL); return json(res, 200, { ok: true, message: 'Connection: OK', ms: Date.now() - t0 }) }
      catch (e) { return json(res, 200, { ok: false, message: 'Error', error: String(e.message || e).split(k).join('***').slice(0, 160) }) }
    }
    if (a === 'makanz' && M === 'POST') { if (!need('ai')) return;
      const input = await jbody(req, 2 * 1024 * 1024);
      if (ED.offline && !hybridOn() && !input.local_only) return json(res, 403, OFFLINE_ERR);
      if(input.feature==='tool_session'){if(!isLocal(req))return json(res,403,{error:'جلسة الأدوات المحلية متاحة على جهاز المكتب فقط.'});const t=await misbarMakanz.openToolSession(input,me);return json(res,t.status,t.body);}
      const CF=require('./lib/central-facts-060.cjs');let central=null;delete input._central_record;delete input._case_type;delete input.branch_hint;delete input._la_cache;delete input.branch_guard;
      if((input.feature||'analysis')==='analysis'&&input.issue!=='consult'){
        const guard=await superviseBranch([input.facts,input.document].filter(Boolean).join('\n'));
        input.branch_confirmed=guard?.branch||'';input.branch_guard=guard||{automatic:true,primaryBranch:null,secondaryBranches:[],classificationStatus:'unresolved',legalApproval:false};
        central=CF.create(input,input.branch_confirmed);CF.apply(input,central);
      }
      // Consolidated local analysis: explicit ordinary-case request; legacy features remain unchanged.
      if(input.analysis_engine==='unified-local-027'){
        if(!isLocal(req)||input.local_only!==true||input.feature!=='analysis'||input.issue==='consult')return json(res,400,{error:'مسار التحليل الموحد المحلي مخصص للوقائع العادية على الجهاز نفسه.'});
        const result=await require('./lib/unified-local-analysis.cjs').run(input);
        if(result.status===200){const a=result.body?.result?.v4_unified;if(a)a.tool_execution_review=require('./lib/grounded-preview-045.cjs').toolCoverage(a);try{require('./lib/legislative-update-055.cjs').attach(result,store,DATA)}catch(e){require('./lib/legislative-reference-045.cjs').attach(result,store,DATA);if(a)a.force_reference_review={...a.force_reference_review,central_status:'CHECK_FAILED',force:'UNRESOLVED',legal_approval:false}}}
        if(central&&result.status===200&&result.body?.result){CF.attach(result.body.result,central);result.body.result.branchGuard=input.branch_guard;CF.remember(me.id||me.username,result.body.runId,central);}
        if(result.status===200&&result.body?.result){result.body.local_followup=await misbarMakanz.registerLocalRun(input,result.body,me);result.body.result.local_followup=result.body.local_followup;}
        return json(res,result.status,result.body);
      }
      /* مؤشر القوة (قرار المستشار 2026-11-09): يُحسب من المحرك المحلي على الجهاز حتى في التحليل السحابي، بالتوازي ودون إرسال شيء للسحابة */
      /* المصنِّف: فقط حين لم يحدد المحامي الفرع بنفسه (تلقائي/عام) */
      let sup = null; const _bc = SUP_BRANCHES[String(input.branch_confirmed || '')] ? String(input.branch_confirmed) : '';
      if (_bc) { sup = { branch: _bc, label: SUP_BRANCHES[_bc][0], case_type: SUP_BRANCHES[_bc][1], confirmed: true }; if (sup.case_type) input._case_type = sup.case_type; input.branch_hint = _bc }
      const autoIssue = ['auto', '', 'general'].includes(String(input.issue || '')) && !/عمل|شيك|إيجار|مأجور|إرث|جزا/.test(String(input.issue_sub || ''));
      if (!input.branch_guard && !_bc && !input.local_only && (input.feature || 'analysis') === 'analysis' && input.issue !== 'consult' && autoIssue) {
        try { sup = await superviseBranch([input.facts, input.document].filter(Boolean).join('\n')); } catch (e) { sup = { error: true } }
        if (sup && sup.case_type) input._case_type = sup.case_type;
        if (sup && sup.branch) input.branch_hint = sup.branch;
      }
      if (!input.branch_guard && !_bc && input.local_only && (input.feature || 'analysis') === 'analysis' && autoIssue) {   /* المسار المحلي: المحرك المحلي يصنّف، والاسترجاع يتبعه */
        try { const la0 = await localPythonAnalyticsRetry(input); if (la0 && la0.case_type) { input._la_cache = la0; input.branch_hint = la0.case_type === 'labor' ? 'labor' : la0.case_type === 'cheque' ? 'cheque' : la0.case_type === 'lease' ? 'lease' : 'civil' } } catch (e) { }
    if (!input.branch_hint || input.branch_hint === 'civil') { const _tb = require('./lib/branch-text').textBranch([input.facts, input.document].filter(Boolean).join('\n')); if (_tb) input.branch_hint = _tb }
      }
      const strengthP = !input.local_only && (input.feature || 'analysis') === 'analysis' && input.issue !== 'consult'
        ? localPythonAnalyticsRetry(input).then(la => la && { strength: la.strength, second_mind: la.second_mind, case_type: la.case_type }, () => null) : null;
      /* 1.1.18 (اعتماد المستشار 2026-11-16 15:29): التقرير الطويل في المختبر يأخذ من المحرك العام نفسه — المثبتة بالمفاهيم والمسترجعة، حتى ثلاثة تشريعات بموادها؛ لا يُقبل من المتصفح */
      delete input._general;
      if ((input.feature || 'analysis') === 'analysis') { try { const gq = [input.facts, input.document].filter(Boolean).join('\n').slice(0, 4000);
        if (gq.length >= 30) { const gox = OpinionX.expand(gq), gg = await lawRetrieve(gq, gox, 10, !ED.offline && !input.local_only, false); input._general = generalAnchors(gox.pins, gg.arts, 3) } } catch (e) { } }
      const r = await misbarMakanz.handle(input, me);
      /* RuleEvalV2 — وضع المقارنة (نسخة الاختبار فقط، خلف MQ_RULE_EVAL_V2_COMPARE، مغلق افتراضياً):
         إلحاق مستقل في result.rule_eval_v2 فقط؛ لا لمس لـ result.engine (advisor-gate)، ولا تغيير للنتيجة الأساسية،
         ولا تشغيل إلا عند feature==='analysis'. أي خطأ هنا يُعزل تماماً ولا يُسقط التحليل الأساسي. */
      if ((input.feature || 'analysis') === 'analysis' && r.status === 200 && r.body && r.body.result) {
        try {
          const RV2 = require('./lib/rule-eval-v2-compare.js');
          if (RV2.on()) {
            /* 2026-11-21: ربط حقيقي بمسار التحليل — نسخة الاختبار فقط. لا تقييم إلا بوجود قاعدة REVIEWED فعلية.
               حالياً لا توجد أي قاعدة معتمدة (getReviewedFrames ترجع []) فتُعرض rules:[] مع سبب واضح، لا اختلاق تقييم. */
            const FrameStore = require('./lib/claude-ruleeval-test-framestore.js');
            const reviewedFrames = FrameStore.getReviewedFrames();
            if (reviewedFrames.length === 0) {
              r.body.result.rule_eval_v2 = { enabled: true, display_only: true, default_engine: false, rules: [],
                skipped_reason: 'لا توجد قاعدة RuleFrame معتمدة (review_status=REVIEWED) متاحة بعد — لا يوجد تقييم حقيقي. الاسترجاع من قاعدة التشريعات لا يُعتبر اعتماداً.' };
            } else {
              const { buildFactGraph } = require('./lib/rule-eval-v2-factgraph.js');
              const testFactGraph = buildFactGraph([]); /* لا وقائع قضية حقيقية تُمرَّر آلياً من الطلب — تجنباً لأي استدلال تلقائي غير مُتحقَّق منه */
              r.body.result.rule_eval_v2 = RV2.compareMany(reviewedFrames, testFactGraph);
            }
          }
        } catch (e) { try { console.error('[rule-eval-v2-compare] معزول عن المحرك الأساسي: ' + (e && e.message)); } catch (_) {} }
      }
      /* «العقل الثاني» (قرار المستشار 2026-11-10 10:42): المحركات 1 و3 و2 من المحرك المحلي نفسه، بجانب مؤشر القوة */
      if (strengthP && r.status === 200 && r.body && r.body.result) { const la = await strengthP;
        if (la && la.strength) r.body.result.local_strength = la.strength;
        if (la && la.second_mind) r.body.result.local_second_mind = la.second_mind;
        if (sup && sup.branch) r.body.result.supervisor = { ...sup, local_case_type: la && la.case_type || '' } }
      if (input.local_only && input.feature === 'analysis' && r.status === 200 && r.body && r.body.result) {
        try {
          r.body.result.local_analytics = input._la_cache || await localPythonAnalyticsRetry(input);
          if (sup && sup.branch) r.body.result.supervisor = { ...sup, local_case_type: (r.body.result.local_analytics || {}).case_type || '' };
          r.body.result.local_bridge = { active: true, offline: true, transport: '127.0.0.1:8184' };
        } catch (err) {
          r.body.result.local_bridge = { active: false, offline: true, error: 'المحرك التحليلي الإضافي غير متاح حالياً' };
        }
      }
      if(central&&r.status===200&&r.body?.result){const result=r.body.result;CF.attach(result,central,result.central_guard);CF.remember(me.id||me.username,r.body.runId,central);result.supervisor={...(result.supervisor||{}),branch:central.branch,label:SUP_BRANCHES[central.branch]?.[0]||'',confirmed:!!central.branch};result.branchGuard=input.branch_guard;}
      /* لا تخزن الوقائع المحلية في ملف التشخيص. مسار السحابة السابق دون تغيير. */
      try { if (!input.local_only && r.status === 200 && r.body && r.body.result)
        fs.writeFileSync(path.join(DATA, 'diag-last-makanz.json'), safeStringify({ at: new Date().toISOString(), body: r.body })) } catch (e) { }
      return json(res, r.status, r.body) }
    if (a === 'client-error' && M === 'POST') { const b = await jbody(req, 64 * 1024).catch(() => ({})); const line = JSON.stringify({ at: new Date().toISOString(), user: me.username, kind: String(b.kind || '').slice(0, 30), view: String(b.view || '').slice(0, 40), msg: String(b.msg || '').slice(0, 300), stack: String(b.stack || '').slice(0, 6000), extra: String(b.extra || '').slice(0, 2000) });
      try { const f = path.join(DATA, 'client-errors.log'); if (fs.existsSync(f) && fs.statSync(f).size > 2e6) fs.renameSync(f, f + '.old'); fs.appendFileSync(f, line + '\n'); console.error('[client-error] ' + line.slice(0, 600)) } catch (e) { } return json(res, 200, { ok: true }) }
    if (a === 'ai' && M === 'GET') { const d = dsKey(), c = aiKey(), g = gmKey(), adm = me.role === 'admin', l4 = k => adm && k ? k.slice(-4) : ''; return json(res, 200, { deepseek: { configured: !!d, last4: l4(d) }, claude: { configured: !!c, last4: l4(c) }, gemini: { configured: !!g, last4: l4(g) }, hujjaOpenAI: { configured: !!hujjaKey(), last4: l4(hujjaKey()) }, hujja: hujjaStatus(), provider: store.kv.get('ai_provider') || '', privacy: store.kv.get('ai_privacy') === '1', local: (() => { try { return misbarAi.llm.status() } catch (e) { return { available: false, why: String(e.message).slice(0, 80) } } })(), tasks: Object.fromEntries(Object.entries(MisbarAi.TASKS).map(([k, v]) => [k, { label: v.label, doc: !!v.doc, refs: !!v.refs }])), canManage: me.role === 'admin', isAdmin: me.role === 'admin' }) }
    if (a.startsWith('ctrl-')) {
      if (me.role !== 'admin') return json(res, 403, { error: 'هذه الصفحة لمسؤول النظام فقط.' });
      const k3 = (name, env, fn) => { const v = fn(); return { configured: !!v, last4: v && !String(v).startsWith('mqgw:') ? v.slice(-4) : '', source: keySrc(name, env) } };
      if (a === 'ctrl-config' && M === 'GET') return json(res, 200, { model: dsModelNow(), saved_model: store.kv.get('ai_ds_model') || '', models: MisbarAi.DS_MODELS, max_tokens: Number(store.kv.get('ai_max_tokens')) || 0, max_tokens_default: 16000, split: store.kv.get('ai_split') !== '0', provider: store.kv.get('ai_provider') || '', privacy: store.kv.get('ai_privacy') === '1',
        keys: { deepseek: k3('deepseek_key', 'DEEPSEEK_API_KEY', dsKey), claude: k3('ai_key', 'ANTHROPIC_API_KEY', aiKey), gemini: k3('gemini_key', 'GEMINI_API_KEY', gmKey) }, status: MisbarAi.DS_STATUS, last_error: MisbarAi.LAST_ERR, encrypted: ['ai_key', 'deepseek_key', 'gemini_key'].every(n => !store.kv.get(n) || String(store.kv.get(n)).startsWith('enc1:')) });
      if (a === 'ctrl-save' && M === 'POST') {
        const b = await jbody(req), ch = {};
        if (b.model !== undefined) { const v = String(b.model || '').trim(); if (v && !/^[a-z0-9][a-z0-9._-]{2,60}$/i.test(v)) return json(res, 400, { error: 'اسم نموذج غير صالح.' }); store.kv.set('ai_ds_model', v || null); MisbarAi.DS_STATUS.fallback = ''; ch.model = v || 'default' }
        if (b.max_tokens !== undefined) { const n = Math.round(Number(b.max_tokens) || 0); if (n && (n < 1000 || n > 384000)) return json(res, 400, { error: 'max_tokens بين 1000 و384000 (أو فارغ للافتراضي).' }); store.kv.set('ai_max_tokens', n ? String(n) : null); ch.max_tokens = n || 'default' }
        if (b.split !== undefined) { store.kv.set('ai_split', b.split ? null : '0'); ch.split = !!b.split }
        if (b.provider !== undefined) { const v = ['deepseek', 'claude', 'gemini', 'local'].includes(b.provider) ? b.provider : ''; store.kv.set('ai_provider', v || null); ch.provider = v || 'auto' }
        audit({ ...who, action: 'settings.update', entity: 'settings', detail: { ctrl: ch } }); return json(res, 200, { ok: true });
      }
      if (a === 'ctrl-key' && M === 'POST') {
        const b = await jbody(req), which = { deepseek: 'deepseek_key', claude: 'ai_key', gemini: 'gemini_key' }[b.which]; if (!which) return json(res, 400, { error: 'مزوّد غير معروف.' });
        const k = String(b.key || '').trim(); if (k && (k.length < 20 || /\s/.test(k))) return json(res, 400, { error: 'المفتاح غير صالح؛ الصقه كاملاً بلا مسافات.' });
        secPut(which, k); audit({ ...who, action: 'settings.update', entity: 'settings', detail: { ctrl_key: b.which, set: !!k, last4: k ? k.slice(-4) : '' } }); return json(res, 200, { ok: true });
      }
      if (a === 'ctrl-test' && M === 'POST') {
        const b = await jbody(req), which = b.which, t0=Date.now();
        if(!['deepseek','claude','gemini','openai'].includes(which))return json(res,400,{ok:false,code:'INVALID_PROVIDER'});
        const key=({deepseek:dsKey,claude:aiKey,gemini:gmKey,openai:hujjaKey}[which])();
        if(!key)return json(res,200,{ok:false,code:'KEY_NOT_CONFIGURED',provider:which});
        const signal=AbortSignal.timeout(45000);
        const scopedFetch=(url,opts={})=>HybridNet.runResearch([new URL(url).hostname],hybridOn,()=>fetch(url,{...opts,signal:opts.signal?AbortSignal.any([signal,opts.signal]):signal}));
        const args={system:'Return only JSON.',user:'Reply with {"ok":true}',maxTokens:128,json:true};
        try{
          const r=which==='claude'?await MisbarAi.callClaude(key,args,scopedFetch):which==='gemini'?await MisbarAi.callGemini(key,args,scopedFetch,process.env.MQ_GEMINI_MODEL||undefined,{light:true}):which==='openai'?await require('./lib/hujja-provider').callOpenAI(key,args,scopedFetch,process.env.MQ_HUJJA_OPENAI_MODEL||'gpt-4.1'):await MisbarAi.callDeepSeek(key,args,scopedFetch,dsModelNow());
          return json(res,200,{ok:!!String(r.text||'').trim(),code:String(r.text||'').trim()?'OK':'EMPTY_RESPONSE',provider:which,ms:Date.now()-t0});
        }catch(e){const code=e.kind==='auth'?'AUTH_FAILED':e.kind==='balance'?'BALANCE':e.kind==='busy'?'RATE_LIMIT':signal.aborted?'TIMEOUT':e.code==='MQ_OFFLINE'?'EGRESS_BLOCKED':e.message==='HYBRID_DISABLED'?'HYBRID_DISABLED':'PROVIDER_FAILED';return json(res,200,{ok:false,provider:which,code,upstreamStatus:e.upstreamStatus||null,ms:Date.now()-t0});}
      }
      return json(res, 404, { error: 'غير موجود' });
    }
    if (a === 'dsmodel' && M === 'POST') { if (me.role !== 'admin') return json(res, 403, { error: 'هذا الإعداد لمسؤول النظام فقط.' }); const b = await jbody(req); if (b.seen) { store.kv.set('ai_ds_notice', '1'); return json(res, 200, { ok: true }) } const v = String(b.model || '').trim(); if (v && !/^[a-z0-9][a-z0-9._-]{2,60}$/i.test(v)) return json(res, 400, { error: 'اسم نموذج غير صالح.' }); store.kv.set('ai_ds_model', v || null); MisbarAi.DS_STATUS.fallback = ''; audit({ ...who, action: 'misbar.ds_model', entity: 'settings', detail: { model: v || 'default' } }); return json(res, 200, { ok: true, model: dsModelNow() }) }
    if (a === 'provider' && M === 'POST') { if (me.role !== 'admin') return json(res, 403, { error: 'هذا الإعداد لمسؤول النظام فقط.' }); const b = await jbody(req); const v = ['deepseek', 'claude', 'gemini', 'local'].includes(b.provider) ? b.provider : ''; store.kv.set('ai_provider', v || null); if (typeof b.privacy === 'boolean') store.kv.set('ai_privacy', b.privacy ? '1' : null); audit({ ...who, action: 'misbar.provider', entity: 'settings', detail: { provider: v || 'auto', privacy: store.kv.get('ai_privacy') === '1' } }); return json(res, 200, { ok: true, provider: v, privacy: store.kv.get('ai_privacy') === '1' }) }
    if (a === 'hujjakey' && M === 'POST') {
      if (me.role !== 'admin') return json(res,403,{error:'هذا الإعداد لمسؤول النظام فقط.'});
      const b=await jbody(req),k=String(b.key||'').trim();
      if(k&&!/^sk-[A-Za-z0-9_-]{16,512}$/.test(k))return json(res,400,{error:'أدخل مفتاح API صالحاً يبدأ بـ sk- بلا مسافات.'});
      secPut('hujja_openai_key',k);
      if(!k)store.kv.set('hujja_settings',{...hujjaSettings(),two:false});
      audit({...who,action:'settings.update',entity:'settings',detail:{hujja_key_set:!!k}});
      return json(res,200,{ok:true,configured:!!k});
    }
    if (a === 'hujjaconfig' && M === 'POST') {
      if(me.role!=='admin')return json(res,403,{error:'هذا الإعداد لمسؤول النظام فقط.'});
      const b=await jbody(req),s=hujjaSettings();
      if(typeof b.one==='boolean')s.one=b.one;
      if(typeof b.two==='boolean')s.two=b.two;
      if(['primary','secondary','dual','manual'].includes(b.mode))s.mode=b.mode;
      if(s.two&&!hujjaKey())return json(res,400,{error:'احفظ مفتاح رقم 2 أولاً.'});
      store.kv.set('hujja_settings',s);audit({...who,action:'settings.update',entity:'settings',detail:{hujja:s}});
      return json(res,200,{ok:true,hujja:hujjaStatus()});
    }
    if (a === 'geminikey' && M === 'POST') {
      if (me.role !== 'admin') return json(res, 403, { error: 'هذا الإعداد لمسؤول النظام فقط.' }); const b = await jbody(req); const k = String(b.key || '').trim();
      if (k && (k.length < 20 || /\s/.test(k))) return json(res, 400, { error: 'المفتاح غير صالح؛ الصقه كاملاً بلا مسافات.' });
      secPut('gemini_key', k); audit({ ...who, action: k ? 'misbar.gmkey_set' : 'misbar.gmkey_removed', entity: 'settings', detail: k ? { last4: k.slice(-4) } : {} });
      return json(res, 200, { ok: true, configured: !!k, last4: k ? k.slice(-4) : '' });
    }
    if (a === 'guard' && M === 'GET') { if (!need('manage')) return; try { return json(res, 200, require('./lib/legal-guard').getStats()) } catch (e) { return json(res, 500, { error: 'تعذّر قراءة إحصاءات الدرع' }) } }
    if (a === 'dskey' && M === 'POST') {
      if (!need('manage')) return; const b = await jbody(req); const k = String(b.key || '').trim();
      if (k && !/^sk-[\w-]{16,200}$/.test(k)) return json(res, 400, { error: 'صيغة المفتاح غير صحيحة (يبدأ بـ sk-).' });
      secPut('deepseek_key', k); audit({ ...who, action: k ? 'misbar.dskey_set' : 'misbar.dskey_removed', entity: 'settings', detail: k ? { last4: k.slice(-4) } : {} });
      return json(res, 200, { ok: true, configured: !!k, last4: k ? k.slice(-4) : '' });
    }
    if (a === 'nftext') {
      /* اقتراحات «النص الناقص» من المحامين: تُحفظ في بيانات المكتب لمراجعة مدير القاعدة قبل الإدخال */
      const list = store.kv.get('misbar_nf_suggestions') || [];
      if (M === 'GET') { if (!need('manage')) return; return json(res, 200, { items: list.slice(-200).reverse(), pending: list.filter(x => x.status === 'pending').length }) }
      if (M !== 'POST') return json(res, 405, { error: 'غير مسموح' });
      const b = await jbody(req, 256 * 1024), c = (s, n) => String(s == null ? '' : s).trim().slice(0, n);
      const it = { id: crypto.randomBytes(6).toString('hex'), gap: c(b.gap, 600), law: c(b.law, 200), article: c(b.article, 20).replace(/[^\d\/-]/g, ''), text: c(b.text, 20000), ref: c(b.ref, 300), runId: c(b.runId, 40), tab: c(b.tab, 40), by: me.username, at: new Date().toISOString(), status: 'pending' };
      if (it.text.length < 15 || !it.law) return json(res, 400, { error: 'اكتب اسم القانون ونص المادة كاملاً.' });
      list.push(it); if (list.length > 1000) list.splice(0, list.length - 1000); store.kv.set('misbar_nf_suggestions', list);
      audit({ ...who, action: 'misbar.nf_suggest', entity: 'misbar', entity_id: it.id, detail: { law: it.law, article: it.article, chars: it.text.length } });
      return json(res, 200, { ok: true, id: it.id, pending: list.filter(x => x.status === 'pending').length });
    }
    if (a === 'pubreview' && M === 'POST') {
      if (!(auth.can(me, 'manage') || me.role === 'lawyer')) return json(res, 403, { error: 'التأكيد للمحامي فقط.' });
      const b = await jbody(req); const id = Number(b.id); if (!id) return json(res, 400, { error: 'رقم التشريع مطلوب.' });
      const d = await misbar.doc(id); if (!d || !d.meta || !d.meta.pub_pending) return json(res, 404, { error: 'لا توجد بيانات مقترحة لهذا التشريع.' });
      const all = { ...(store.kv.get('misbar_pub_review') || {}) };
      if (b.undo) delete all[id]; else all[id] = { ok: !!b.ok, note: String(b.note || '').slice(0, 300), by: me.username, at: new Date().toISOString() };
      store.kv.set('misbar_pub_review', all); audit({ ...who, action: b.undo ? 'misbar.pub_review_undo' : b.ok ? 'misbar.pub_confirm' : 'misbar.pub_reject', entity: 'misbar', entity_id: String(id) });
      return json(res, 200, { ok: true, decision: all[id] || null });
    }
    if (M !== 'GET') return json(res, 404, { error: 'غير موجود' });
    if (a === 'citeunresolved') { if (!need('ai')) return; if (!masterCites) return json(res, 503, { error: 'دليل الاستشهادات غير متاح.' }); return json(res, 200, masterCites.unresolved(Number(u.searchParams.get('limit')) || 400)) }
    /* دليل الاستشهادات: «المادة 45 من قانون العمل» أو id وn */
    if (a === 'citeindex') { if (!need('ai')) return; if (!masterCites) return json(res, 503, { error: 'دليل الاستشهادات غير متاح على هذا الجهاز.' });
      const q = Object.fromEntries(u.searchParams); let id = Number(q.id) || 0, n = Number(String(q.n || '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660)) || 0;
      try {
        if (!id || !n) { const cq = citedQuery(String(q.q || '').trim()); if (!cq) return json(res, 400, { error: 'اكتب المادة واسم القانون، مثل: المادة 45 من قانون العمل.' });
          const law = await resolveLaw(cq.name); if (!law) return json(res, 404, { error: 'لم أجد قانوناً بهذا الاسم في القاعدة: «' + cq.name.slice(0, 80) + '». جرّب الاسم الرسمي أو الرقم والسنة (مثل 7/2000).' }); id = law.id; n = cq.n }
        const r = await masterCites.lookup({ id, n, compare: q.compare !== '0' });
        audit({ ...who, action: 'misbar.citeindex', entity: 'misbar', entity_id: r.cit_id || String(id), detail: { n } });
        return json(res, r.error ? (r.building ? 503 : 400) : 200, r);
      } catch (e) { return json(res, 500, { error: String(e && e.message || e) }) } }
    if ((a === 'cited' || a === 'study' || a === 'citestatus') && citelinks) {
      const q = Object.fromEntries(u.searchParams);
      try {
        if (a === 'citestatus') return json(res, 200, citelinks.status());
        const r = a === 'cited' ? await citelinks.rulingsFor({ id: q.id, n: q.n, limit: Number(q.limit) || 8, offset: Number(q.offset) || 0, compare: q.compare === '1' }) : await citelinks.study({ id: q.id, n: q.n });
        audit({ ...who, action: 'misbar.' + a, entity: 'misbar', entity_id: String(q.id || ''), detail: { n: q.n } });
        return json(res, r && r.error ? 400 : 200, r);
      } catch (e) { return json(res, 500, { error: String(e && e.message || e) }) }
    }
    const r = await misbar.handle(a, Object.fromEntries(u.searchParams), me);
    { const dec = store.kv.get('misbar_pub_review') || {};
      if (a === 'doc' && r.status === 200 && r.body && r.body.meta && r.body.meta.pub_pending) { const m = r.body.meta, x = dec[r.body.id];
        if (x && x.ok) { const pp = m.pub_pending; Object.assign(m, { gazette_name: pp.gazette_name, gazette_number: pp.gazette_number, gazette_page: pp.gazette_page, gazette_date: pp.gazette_date, gazette_era: pp.gazette_era, pub_verified: x.at.slice(0, 10), pub_verified_by: x.by }); delete m.pub_pending; delete m.pub_review }
        else if (x) { m.pub_rejected = { by: x.by, at: x.at, note: x.note }; delete m.pub_pending; delete m.pub_review }
        else m.pub_review = 1 }
      if (a === 'search' && u.searchParams.get('review') === 'pub' && r.body && Array.isArray(r.body.results)) { const n0 = r.body.results.length; r.body.results = r.body.results.filter(x => !dec[x.id]); r.body.total = Math.max(0, (r.body.total || 0) - (n0 - r.body.results.length)); r.body.decided = Object.keys(dec).length } }
    return json(res, r.status, r.body);
  }
  if (p.startsWith('/api/admin/laws/')) {
    const r = await laws.handle(p.slice(16), M, Object.fromEntries(u.searchParams), () => jbody(req, 25 * 1024 * 1024), me, w => auth.can(me, w), who, audit);
    if (r.file) { res.writeHead(200, { 'Content-Type': r.file.contentType, 'Content-Disposition': `attachment; filename="${r.file.filename}"`, 'Cache-Control': 'no-store', ...CORS, ...SEC }); return res.end(r.file.body) }
    return json(res, r.status, r.body);
  }
  if (p === '/api/admin/ruling-file' && M === 'POST') { if (!need('docs')) return; return rulingFile(req, res, u, who) }
  if (p === '/api/admin/case-file' && M === 'POST') { if (!need('docs')) return; return rulingFile(req, res, u, who, 'case') }
  if (p === '/api/admin/read' && M === 'POST') {
    const { client } = await jbody(req);
    if (!canSeeClient(me, client)) return json(res, 403, { error: 'لا تملك صلاحية لهذا الموكل.' });
    const changed = []; msgs.forEach(m => { if (m.client === client && m.from === 'client' && !m.read) { m.read = true; changed.push(m) } });
    if (changed.length) { store.putMessages(changed); broadcast('read', { client }) }
    return json(res, 200, { ok: true, n: changed.length });
  }
  /* حذف القضية التجريبية وحدها (السجلات الموسومة demo)، وما أدخله المحامي باقٍ */
  if (p === '/api/admin/demo-remove' && M === 'POST') {
    if (!need('delete')) return;
    const n = TrialDemo.remove(store, state); state = store.loadState() || EMPTY();
    audit({ ...who, action: 'state.demo_remove', detail: { records: n } });
    return json(res, 200, { ok: true, records: n });
  }
  /* «البدء من مكتب فارغ»: نسخة احتياطية أولاً، ثم حذف كل السجلات والرسائل (للمدير، بتأكيد مكتوب) */
  if (p === '/api/admin/fresh-start' && M === 'POST') {
    if (!need('manage')) return;
    const b = await jbody(req); if (String(b.confirm || '').trim() !== 'حذف') return json(res, 400, { error: 'اكتب كلمة «حذف» للتأكيد' });
    const bk = backup.run('fresh-start:' + me.username); if (!bk.ok) return json(res, 500, { error: 'تعذّرت النسخة الاحتياطية قبل الحذف؛ لم يُحذف شيء' });
    const n = state ? Store.COLL.reduce((a, c) => a + ((state[c] || []).length), 0) : 0, nm = msgs.length;
    store.wipeAll(); state = EMPTY(); msgs.splice(0, msgs.length);
    audit({ ...who, action: 'state.fresh_start', detail: { records: n, messages: nm, backup: bk.dir } });
    return json(res, 200, { ok: true, records: n, messages: nm, backup: bk.dir });
  }
  /* حذف رسائل موكل حُذف نهائياً (السجلات نفسها تُحذف بالحفظ الآمن) */
  if (p === '/api/admin/client-purge' && M === 'POST') {
    if (!need('delete')) return;
    const { client } = await jbody(req); const id = String(client || ''); if (!id) return json(res, 400, { error: 'موكل غير محدد' });
    if (state && (state.clients || []).some(c => c.id === id)) return json(res, 409, { error: 'احذف سجل الموكل أولاً' });
    let n = 0; for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].client === id) { msgs.splice(i, 1); n++ }
    store.deleteClientMessages(id); audit({ ...who, action: 'client.purge', entity: 'clients', entity_id: id, detail: { messages: n } });
    return json(res, 200, { ok: true, messages: n });
  }
  if (p === '/api/admin/reset' && M === 'POST') {
    if (!need('manage')) return;
    state = null; store.resetState(); audit({ ...who, action: 'state.reset' });
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: 'not found' });
}

async function voice(req, res, u, client, from, who) {
  if (!client) return json(res, 400, { error: 'missing client' });
  const type = String(req.headers['content-type'] || 'audio/webm').split(';')[0].trim().toLowerCase();
  const ext = AUDIO_EXT[type]; if (!ext) return json(res, 415, { error: 'صيغة الصوت غير مدعومة: ' + type });
  let buf; try { buf = await body(req) } catch (e) { return json(res, 413, { error: 'الرسالة الصوتية أكبر من المسموح (15 ميغابايت).' }) }
  if (buf.length < 200) return json(res, 400, { error: 'التسجيل قصير جداً.' });
  const id = rid(), file = `${id}.${ext}`; fs.writeFileSync(path.join(MEDIA, file), buf);
  const dur = Math.max(1, Math.round(+u.searchParams.get('dur') || 0));
  const m = addMsg({ id, client, from, type: 'voice', file, dur, ch: 'البوابة', text: '', k: u.searchParams.get('k') || undefined, ...(from === 'lawyer' ? { by: who.username } : {}) });
  audit({ ...who, action: from === 'lawyer' ? 'message.send' : 'message.receive', entity: 'messages', entity_id: id, detail: { client, type: 'voice', dur, sha256: crypto.createHash('sha256').update(buf).digest('hex') } });
  return json(res, 201, from === 'lawyer' ? pubAdmin(m) : pub(m));
}

// المرفقات: صور الكاميرا والمعرض والوثائق (PDF وWord وغيرها)
async function attach(req, res, u, client, from, who) {
  if (!client) return json(res, 400, { error: 'missing client' });
  const name = String(u.searchParams.get('name') || 'مرفق').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120);
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  let ext = (path.extname(name).slice(1) || FILE_EXT[type] || '').toLowerCase(); if (ext === 'jpeg') ext = 'jpg';
  if (!EXT_OK.has(ext)) return json(res, 415, { error: 'نوع الملف غير مدعوم. المسموح: الصور وPDF وWord وExcel والنصوص.' });
  let buf; try { buf = await body(req, 25 * 1024 * 1024) } catch (e) { return json(res, 413, { error: 'الملف أكبر من المسموح (25 ميغابايت).' }) }
  if (!buf.length) return json(res, 400, { error: 'الملف فارغ.' });
  const id = rid(), file = `${id}.${ext}`; fs.writeFileSync(path.join(MEDIA, file), buf);
  const isImg = ['jpg', 'png', 'webp', 'gif', 'heic'].includes(ext);
  const caption = String(u.searchParams.get('caption') || '').trim().slice(0, 500);
  const m = addMsg({ id, client, from, type: isImg ? 'image' : 'file', file, name, size: buf.length, ext, text: caption, ch: 'البوابة', k: u.searchParams.get('k') || undefined, ...(from === 'lawyer' ? { by: who.username } : {}) });
  audit({ ...who, action: from === 'lawyer' ? 'message.send' : 'message.receive', entity: 'messages', entity_id: id, detail: { client, type: m.type, name, size: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') } });
  return json(res, 201, from === 'lawyer' ? pubAdmin(m) : pub(m));
}


// نص حكم قضائي (PDF أو Word أو صورة) لمكتبة الاجتهادات: يُحفظ كملف فقط دون رسالة لأي موكل
async function rulingFile(req, res, u, who, kind = 'ruling') {
  const name = String(u.searchParams.get('name') || 'حكم').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120);
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  let ext = (path.extname(name).slice(1) || FILE_EXT[type] || '').toLowerCase(); if (ext === 'jpeg') ext = 'jpg';
  if (!EXT_OK.has(ext)) return json(res, 415, { error: 'نوع الملف غير مدعوم. المسموح: PDF وWord والصور والنصوص.' });
  let buf; try { buf = await body(req, 25 * 1024 * 1024) } catch (e) { return json(res, 413, { error: 'الملف أكبر من المسموح (25 ميغابايت).' }) }
  if (!buf.length) return json(res, 400, { error: 'الملف فارغ.' });
  const id = rid(), file = `${id}.${ext}`; fs.writeFileSync(path.join(MEDIA, file), buf);
  audit({ ...who, action: kind + '.file', entity: kind === 'case' ? 'docs' : 'rulings', entity_id: id, detail: { name, size: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') } });
  return json(res, 201, { file: '/api/media/' + file, name, size: buf.length, ext });
}

/* ملفات شاشة المكتب: قائمة محددة فقط، وكلها تتطلب تسجيل الدخول عدا صفحة الدخول */
const reportsOn = () => String(process.env.MQ_REPORTS || '').trim().toLowerCase() === 'on';
let _reportStore = null;
const reportDeps = () => ({ store: _reportStore || (_reportStore = require('./lib/report-store.js').open(path.join(DATA, 'reports'))), state: cur, can: (x, w) => auth.can(x, w), pdf: require('./lib/report-pdf.js'),
  audit: (me, action, cid, type, detail) => { try { audit({ user_id: me.id, username: me.username, action, entity: 'cases', entity_id: cid, detail: { type, ...(detail || {}) } }) } catch (e) {} } });
const ADMIN_FILES = new Set(['legal-review-050.js','ui-arabic.js','index.html', 'case-guide.js', 'engine-panel.js', 'engine-inputs.js', 'law-link.js', 'ontology.js', 'hydra-ontology-ui.js', 'workspace.js', 'diag.js', 'fee-calc.js', 'binder.js', 'app.js', 'phone.js', 'drafting.js', 'voice.js', 'ready-templates-palestine.js', 'legal-rules.js', 'legal-forms.js', 'client-delete.js', 'legal-calendar.js', 'currency.js', 'hearing-roll.js', 'makanz.js', 'lab-art.webp', 'misbar-aqsa.webp', 'misbar-party.webp', 'matrix-rain.js', 'draft-center.js', 'contract-audit.js', 'strategy-calc.js', 'mk-logo.png', 'case-edit.js', 'case-bar.js', 'case-ease.js', 'case-next.js', 'case-cmd.js', 'mq-bg.js', 'form-layout.js', 'rail-style.js', 'case-tools.js', 'mq-theme.js', 'intake-ui.js','case-dash.js','smart-search.js', 'legal-shelf.js', 'print.js', 'intake.js', 'id-card.js', 'lawyer-contact.js', 'genie.js', 'office-tools.js', 'case-refs.js', 'client-workspace.js', 'genie-face.webp', 'rulings.js', 'guide.js', 'workflow.js', 'casework.js', 'stations.js', 'hearing-report.js', 'case-layout.js', 'case-steps.js', 'case-misbar.js', 'misbar-mizan.js', 'expenses.js', 'glass-scroll.js', 'announce.js', 'reader.js', 'case-hub.js', 'case-wizard.js', 'consistency.js', 'local-intel.js', 'searchsel.js', 'wa-chat.js', 'fulltext.js', 'ai-mark.js', 'night.css', 'qrcode.js', 'app-invite.js', 'avatar.js', 'wa-skin.js', 'case360.js', 'hearing-prep.js', 'draft-versions.js', 'reference-check.js', 'legal-qa.js', 'reference-ui.js', 'lawlib-data.js', 'lawlib.js', 'legislation.js', 'misbar.js', 'misbar-emblem.webp', 'misbar-hero.webp', 'aidraft.js', 'calc-engine.js', 'calc.js', 'formula-engine.js', 'universal-calc.js', 'inheritance-engine.js', 'inheritance-calc.js', 'legal-formulas.json', 'dash.js', 'briefcase.js', 'settlements.js', 'sync.js', 'mizan-ui.js', 'data.js', 'admin.js', 'thesaurus-ui.js', 'phase2.js', 'phase2.css', 'bar.js', 'bar.css', 'responsive.js', 'responsive.css', 'style.css', 'dash.css', 'briefcase.css', 'mizan.css', 'admin.css', 'prestige.css', 'hdr-banner.jpg', 'hdr-side.jpg', 'hdr-side.webp', 'hdr-emblem.jpg', 'hdr-logo.jpg', 'analysis-voice.mp3', 'analysis-voice-m1.mp3', 'analysis-voice-m2.mp3', 'analysis-voice-1.mp3', 'analysis-voice-2.mp3', 'analysis-bell.mp3', 'analysis-music.mp3', 'merged-review.js', 'lab-v2.js', 'lab-v2-catalog.js', 'lab-v3.js', 'lab-v3-phase2.js', 'lab-v3.css']);
/* التفعيل: النسخة الموزّعة لا تعمل إطلاقاً قبل إدخال كود صادر لبصمة هذا الجهاز (فحص في الخادم لكل طلب) */
const license = License.createLicense({ dataDir: DATA, enforce: !!ED.license });
/* الباقة من الترخيص المفعّل؛ النسخ غير الموزّعة (بلا ترخيص مفروض) = دائم */
const planInfo = () => Plan.pub(ED.license ? (license.status() || {}).payload || null : null);
/* التفعيل باسم المكتب وكلمة المرور، والتجديد التلقائي كل 12 ساعة (يصل التمديد، ويُطبَّق الإبطال) */
/* نفق بوابة الموكلين: يصل مع التفعيل ويُحفظ في مجلد البيانات (ملف الاعتماد سرّي)، ويشغّله تطبيق سطح المكتب */
const TUNNEL_DIR = path.join(DATA, 'portal-tunnel');
const portalTunnel = {
  get() { try { return JSON.parse(fs.readFileSync(path.join(TUNNEL_DIR, 'meta.json'), 'utf8')).id || '' } catch (e) { return '' } },
  set(t) { if (!/^[0-9a-f-]{36}$/.test(String(t.id)) || !/^[a-z0-9.-]+$/.test(String(t.host)) || !t.cred) return; fs.mkdirSync(TUNNEL_DIR, { recursive: true });
    fs.writeFileSync(path.join(TUNNEL_DIR, 'cred.json'), JSON.stringify(t.cred), { mode: 0o600 }); fs.writeFileSync(path.join(TUNNEL_DIR, 'meta.json'), JSON.stringify({ id: t.id, host: t.host, at: new Date().toISOString() })); process.emit('mq:tunnel', { id: t.id, host: t.host }) },
};
const activation = require('./lib/activation').create({ license, tunnel: portalTunnel, version: (() => { try { return require('./package.json').version } catch (e) { return '' } })() });
if (ED.license && !ED.offline) {
  const tick = () => activation.refresh().then(r => { if (r.renewed) audit({ action: 'license.renewed', entity: 'settings', detail: { exp: (license.status() || {}).exp } }); if (r.status === 'revoked') audit({ action: 'license.revoked', entity: 'settings', detail: { message: r.message || '' } }) }).catch(e => console.log('[license] refresh:', e.message));
  setTimeout(tick, 30e3).unref(); setInterval(tick, 12 * 3600e3).unref();
}
const ACTIVATE_HTML = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تفعيل المِسْبار</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,#1B3654,#0B1B2B 70%);font-family:Tahoma,Arial;color:#F2E6C4}
main{width:min(620px,92vw);background:#10263a;border:1px solid #C9A24A;border-radius:18px;padding:28px;box-shadow:0 0 40px rgb(201 162 74 / .25)}
h1{margin:0 0 6px;color:#F3D58A}p{line-height:1.8;color:#C9D4DB}.fp{direction:ltr;text-align:center;font:700 24px/1.4 monospace;letter-spacing:2px;color:#F3D58A;background:#0B1B2B;border:1px dashed #C9A24A;border-radius:12px;padding:14px;margin:10px 0;user-select:all}
textarea{width:100%;box-sizing:border-box;min-height:110px;direction:ltr;font-family:monospace;background:#0B1B2B;color:#fff;border:1px solid #C9A24A;border-radius:10px;padding:10px}
button{margin-top:12px;padding:12px 22px;border:0;border-radius:10px;background:linear-gradient(180deg,#F3D58A,#C9A24A);color:#0B1B2B;font-weight:700;font-size:15px;cursor:pointer}.err{color:#ff9b9b}.ok{color:#9be3b5}.cp{background:transparent;border:1px solid #C9A24A;color:#F3D58A;margin-inline-start:8px}
.shine{position:relative;display:block;margin:-6px 0 14px}.shine img{display:block;width:100%;height:auto;animation:gl 3.2s ease-in-out infinite}
.shine::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 44%,rgb(255 244 205 / .38) 48.5%,rgb(255 238 180 / .55) 50%,rgb(255 244 205 / .38) 51.5%,transparent 56%);background-size:260% 100%;-webkit-mask:url(/misbar-banner.webp) center/100% 100% no-repeat;mask:url(/misbar-banner.webp) center/100% 100% no-repeat;mix-blend-mode:screen;animation:sw 4.2s cubic-bezier(.45,.05,.3,1) infinite}
@keyframes sw{0%{background-position:130% 0}55%,100%{background-position:-30% 0}}@keyframes gl{0%,100%{filter:drop-shadow(0 8px 18px rgb(0 0 0 / .5)) drop-shadow(0 0 8px rgb(201 162 74 / .25))}50%{filter:drop-shadow(0 8px 18px rgb(0 0 0 / .5)) drop-shadow(0 0 24px rgb(243 213 138 / .7))}}
@media (prefers-reduced-motion:reduce){.shine img,.shine::after{animation:none}}
.tabs{display:flex;gap:6px;margin:6px 0 4px}.tabs button{margin:0;flex:1;background:transparent;border:1px solid #C9A24A;color:#F3D58A;font-weight:600}.tabs button.on{background:linear-gradient(180deg,#F3D58A,#C9A24A);color:#0B1B2B}
label{display:block;margin:10px 0;color:#F2E6C4;font-size:14px}label input{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:11px 12px;background:#0B1B2B;color:#fff;border:1px solid #C9A24A;border-radius:10px;font-size:15px}button:disabled{opacity:.6;cursor:wait}</style></head>
<body><main><span class="shine"><img src="/misbar-banner.webp" alt="المِسْبار — عقل القانون"></span><h1>تفعيل المِسْبار</h1><p id="why" class="err"></p>
<nav class="tabs"><button type="button" class="on" data-t="on">باسم المكتب وكلمة المرور</button><button type="button" data-t="man">تفعيل يدوي بلا إنترنت</button></nav>
<section id="t-on"><p>أدخل <b>معرّف المكتب</b> و<b>كلمة مرور التفعيل</b> كما وصلتك من المورّد. يلزم الإنترنت هذه المرة فقط، ثم يعمل المسبار بلا إنترنت ويتجدد ترخيصه تلقائياً.</p>
<label>معرّف المكتب<input id="slug" dir="ltr" autocomplete="username" placeholder="najah-law" autocapitalize="off" spellcheck="false"></label>
<label>كلمة مرور التفعيل<input id="pw" type="password" dir="ltr" autocomplete="current-password" placeholder="XXXX-XXXX-XXXX"></label>
<label>اسم هذا الجهاز<input id="dev" placeholder="الجهاز الرئيسي في المكتب"></label>
<button id="goOn">تفعيل</button></section>
<section id="t-man" hidden><p>أرسل <b>بصمة هذا الجهاز</b> إلى المورّد للحصول على كود التفعيل، ثم الصقه أدناه.</p>
<div class="fp" id="fp">…</div><button class="cp" id="cp" type="button">نسخ البصمة</button>
<p style="margin-top:18px">كود التفعيل</p><textarea id="code" placeholder="MQ1.…"></textarea><button id="go">تفعيل</button></section><p id="msg"></p></main>
<script>const $=i=>document.getElementById(i);
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('t-on').hidden=b.dataset.t!=='on';$('t-man').hidden=b.dataset.t!=='man'};
fetch('/api/license/status').then(r=>r.json()).then(j=>{$('fp').textContent=j.fp;$('why').textContent=j.note||(j.expired?j.error:'');if(j.device)$('dev').value=j.device;if(j.slug)$('slug').value=j.slug;if(j.offline){document.querySelector('.tabs').hidden=true;$('t-on').hidden=true;$('t-man').hidden=false}if(j.ok)location.replace('/');
 if(j.trial_ended&&!$('rc')){const b=document.createElement('button');b.id='rc';b.type='button';b.textContent='تحقق من اشتراكي';$('why').after(b);b.onclick=async()=>{b.disabled=true;$('msg').textContent='';try{const r=await fetch('/api/license/recheck',{method:'POST'});const k=await r.json();if(k.ok){$('msg').className='ok';$('msg').textContent='تم تفعيل الاشتراك — بياناتك كما تركتها';setTimeout(()=>location.replace('/'),1000)}else fail(k.error||'لم يُسجَّل الاشتراك بعد')}catch(e){fail('تعذّر الاتصال')}finally{b.disabled=false}}}});
$('cp').onclick=()=>navigator.clipboard.writeText($('fp').textContent).then(()=>{$('msg').className='ok';$('msg').textContent='نُسخت البصمة'});
const done=j=>{$('msg').className='ok';$('msg').textContent='تم التفعيل: '+(j.office||'')+(j.exp?' · حتى '+j.exp:'');setTimeout(()=>location.replace('/'),1200)};
const fail=t=>{$('msg').className='err';$('msg').textContent=t};
const send=async(url,body,btn)=>{$('msg').textContent='';btn.disabled=true;try{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)return fail(j.error||'تعذّر التفعيل');done(j)}catch(e){fail('تعذّر الاتصال')}finally{btn.disabled=false}};
$('goOn').onclick=()=>send('/api/license/online',{slug:$('slug').value,password:$('pw').value,device:$('dev').value},$('goOn'));
$('pw').onkeydown=e=>{if(e.key==='Enter')$('goOn').click()};
$('go').onclick=()=>send('/api/license/activate',{code:$('code').value},$('go'))</script></body></html>`;
/* قبل التفعيل: لا شيء سوى شاشة التفعيل وحالتها */
async function gateLicense(req, res, u) {
  const p = u.pathname, st = license.status(), sec = { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' };
  /* تطبيق سطح المكتب يتأكد أن الخادم يعمل (health) وأنه خادمه هو (edition) قبل فتح النافذة؛ بدونهما تتعذّر شاشة التفعيل نفسها
     فيظهر «تعذّر تشغيل خادم المكتب». لا يكشفان بيانات: حالة التشغيل وهوية النسخة وبصمة مجلد البيانات فقط */
  if (p === '/api/health') { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', ...sec }); return res.end(JSON.stringify({ ok: true, license: false, at: stamp() })) }
  if (p === '/api/edition') { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', ...sec }); return res.end(JSON.stringify({ ...ED.pub(), dataId: DATA_ID, license: false })) }
  if (p === '/misbar-banner.webp' && req.method === 'GET') return sendFile(req, res, path.join(ROOT, 'misbar-banner.webp'));
  if (p === '/api/license/status' && req.method === 'GET') { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', ...sec }); const pl = (License.verify(license.code() || (() => { try { return fs.readFileSync(path.join(DATA, 'license.revoked'), 'utf8') } catch (e) { return '' } })(), { fp: st.fp, now: new Date(0) }).payload) || {}; return res.end(JSON.stringify({ ok: st.ok, fp: st.fp, error: st.error || '', expired: !!st.expired, trial_ended: !!st.trial_ended, note: license.note(), slug: pl.slug || '', device: require('os').hostname(), offline: !!ED.offline })) }
  if (p === '/api/license/online' && req.method === 'POST') {
    let b = ''; for await (const c of req) { b += c; if (b.length > 8192) break }
    let j = {}; try { j = JSON.parse(b || '{}') } catch (e) {}
    let out; try { const r = await activation.activate({ slug: j.slug, password: j.password, device: j.device }); out = [200, { ok: true, office: r.office, exp: r.exp }]; audit({ action: 'license.activated', entity: 'settings', detail: { office: r.office, edition: r.edition, exp: r.exp, slug: String(j.slug || ''), online: true } }) }
    catch (e) { out = [400, { ok: false, error: e.message }]; audit({ action: 'license.failed', entity: 'settings', detail: { error: e.message, slug: String(j.slug || '').slice(0, 40), online: true } }) }
    res.writeHead(out[0], { 'content-type': 'application/json; charset=utf-8', ...sec }); return res.end(JSON.stringify(out[1]));
  }
  /* بعد الاشتراك (تجربة منتهية): «تحقق من اشتراكي» يجلب الترخيص الجديد من خادم التفعيل فوراً، والبيانات في مكانها */
  if (p === '/api/license/recheck' && req.method === 'POST') {
    let out; try { const r = await activation.refresh(); license.reset(); const s = license.status(); out = { ok: !!s.ok, error: s.ok ? '' : (r && r.message) || s.error || 'لم يُسجَّل الاشتراك بعد.' }; if (r && r.renewed) audit({ action: 'license.renewed', entity: 'settings', detail: { exp: s.exp, via: 'recheck' } }) } catch (e) { out = { ok: false, error: 'تعذّر الاتصال بخادم التفعيل: ' + String(e.message || '').slice(0, 120) } }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', ...sec }); return res.end(JSON.stringify(out));
  }
  if (p === '/api/license/activate' && req.method === 'POST') {
    let b = ''; for await (const c of req) { b += c; if (b.length > 8192) break }
    let code = ''; try { code = JSON.parse(b || '{}').code } catch (e) {}
    const r = license.activate(code); audit({ action: r.ok ? 'license.activated' : 'license.failed', entity: 'settings', detail: r.ok ? { office: r.office, edition: r.edition, exp: r.exp } : { error: r.error } });
    res.writeHead(r.ok ? 200 : 400, { 'content-type': 'application/json; charset=utf-8', ...sec }); return res.end(JSON.stringify(r.ok ? { ok: true, office: r.office, exp: r.exp } : { ok: false, error: r.error }));
  }
  if (p === '/' || p === '/activate' || (req.method === 'GET' && !p.startsWith('/api/'))) { res.writeHead(p === '/activate' ? 200 : 302, p === '/activate' ? { 'content-type': 'text/html; charset=utf-8', ...sec } : { Location: '/activate' }); return res.end(p === '/activate' ? ACTIVATE_HTML : '') }
  res.writeHead(403, { 'content-type': 'application/json; charset=utf-8', ...sec }); res.end(JSON.stringify({ error: 'النسخة غير مفعّلة', license: false }));
}
const PUBLIC_FILES = new Set(['login.html', 'login.js', 'login.css', 'scales.js', 'prestige.css', 'edition.js', 'misbar-banner.webp']);

let hujjahIntegration=null;
function initializeHujjah(){
  try {
    const cfg={HUJJAH_ENABLED:'true',HUJJAH_ASSETS_DIR:path.join(ROOT,'data','hujjah-assets'),HUJJAH_WORKSPACE_DIR:path.join(DATA,'hujja-workspace'),HUJJAH_INDEX_DIR:path.join(ROOT,'data'),HUJJAH_KNOWLEDGE_DB:path.join(ROOT,'data','knowledge','knowledge.db'),HUJJAH_LAWINDEX_DB:path.join(ROOT,'data','mithaq-lawindex.db'),HUJJAH_JUDICIAL_FULL_DB:path.join(ROOT,'data','hujjah-knowledge','judicial','full.db')};
    if(cfg.HUJJAH_ENABLED!=='true')return;
    const resolve=v=>path.resolve(ROOT,v);
    const assetsDir=resolve(cfg.HUJJAH_ASSETS_DIR),workspaceDir=resolve(cfg.HUJJAH_WORKSPACE_DIR),indexDir=resolve(cfg.HUJJAH_INDEX_DIR);
    fs.mkdirSync(workspaceDir,{recursive:true});
    const knowledgeDb=resolve(cfg.HUJJAH_KNOWLEDGE_DB),lawIndexDb=resolve(cfg.HUJJAH_LAWINDEX_DB);
    const full=resolve(cfg.HUJJAH_JUDICIAL_FULL_DB);
    const scan=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?scan(path.join(dir,x.name)):x.isFile()&&/\.(db|sqlite)$/i.test(x.name)?[path.join(dir,x.name)]:[]);
    hujjahIntegration=require('./lib/hujjah/integration.cjs').createHujjahIntegration({
      assetsDir,workspaceDir,indexDir,knowledgeDb,lawIndexDb,embeddingDir:path.join(ROOT,'local-models'),
      judicial:{full,batch:'',pilot:''},optionalStatus:{batch:'MISSING',pilot:'MISSING'},
      referenceFiles:[...scan(indexDir),...scan(assetsDir),full],
      checkLicense:()=>license.status().ok,authenticate:req=>auth.fromReq(req),
      authorize:me=>auth.can(me,'ai')
    });
    hujjahIntegration.initialize().then(h=>console.log('[hujjah] state',JSON.stringify(h))).catch(e=>console.error('[hujjah] init failed',e.message));
  }catch(e){console.error('[hujjah] config failed',e.message);}
}
let hujjahStopping=false;
async function shutdownHujjah(){
  if(hujjahStopping)return;hujjahStopping=true;
  try{await hujjahIntegration?.shutdown();}catch(e){console.error('[hujjah] shutdown',e.message);}
  server.close(()=>process.exit(0));
  server.closeIdleConnections?.();
  setTimeout(()=>process.exit(0),5000).unref();
}
process.once('SIGINT',shutdownHujjah);
process.once('SIGTERM',shutdownHujjah);
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (!license.status().ok) return gateLicense(req, res, u);
  /* وضع النشر العام: الزيارات القادمة عبر نفق Cloudflare ترى بوابة الموكل فقط */
  if (viaTunnel(req) && officeHost(req)) {
    if (!req.headers['cf-access-jwt-assertion']) { res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('شاشة المكتب مغلقة: لم تُفعَّل حماية Cloudflare Access لهذا النطاق بعد.') }
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
  } else if (viaTunnel(req)) {
    const q = u.pathname;
    const ok = q === '/portal' || q.startsWith('/portal/') || q.startsWith('/p/') || q.startsWith('/api/portal/') || q.startsWith('/api/media/') || q === '/api/health';
    if (!ok) {
      if (req.method === 'GET' && !q.startsWith('/api/')) { res.writeHead(302, { location: '/portal/' }); return res.end() }
      res.writeHead(404); return res.end()
    }
  }
  /* MQ_KNOWLEDGE_API (2026-11-28): خدمة المعرفة المركزية — قراءة فقط، علاقات مرشحة بلا ترقية */
  if (req.url.startsWith('/api/knowledge/')) {
    if (!auth.fromReq(req)) { res.writeHead(401, {'content-type':'application/json'}); return res.end('{"error":"login"}') }
    const J = (c, o) => { res.writeHead(c, {'content-type':'application/json; charset=utf-8'}); res.end(JSON.stringify(o)) };
    try { const KS = require('./lib/knowledge-service.js'); KS.open(DATA); const U = new URL(req.url, 'http://x'), P = U.pathname, q = k => U.searchParams.get(k);
      if (P === '/api/knowledge/status') { KS.openLayers(DATA); return J(200, { ...KS.status(), layers: KS.layers(), reference: KS.referenceCounts() }) }
      /* حزمة المعرفة للواقعة: الاسترجاع بالمحرك القائم (lawRetrieve) ثم إغناء كل مادة بالطبقات الموحدة */
      if (P === '/api/knowledge/case-pack' && req.method === 'POST') { let raw = ''; req.on('data', c => { if (raw.length < 64000) raw += c }); req.on('end', async () => { try { const b = JSON.parse(raw || '{}'); const facts = String(b.facts || '').slice(0, 15000); KS.openLayers(DATA);
          const t0 = Date.now(); const lr = await lawRetrieve(facts, null, 12, false); const pack = KS.casePack({ facts, arts: lr.arts || [], rulings: lr.rulings || [], jurisdiction: b.jurisdiction });
          pack.retrieval_ms = Date.now() - t0 - pack.ms; J(200, pack) } catch (e) { J(500, { error: String(e.message || e).slice(0, 200) }) } }); return }
      if (P === '/api/knowledge/citations') { KS.openLayers(DATA); return J(200, KS.citationsForArticle(q('law'), q('no'), q('limit'))) }
      if (P === '/api/knowledge/amendments') { KS.openLayers(DATA); return J(200, { rows: KS.amendmentsFor(q('law'), q('no') || null) }) }
      if (!KS.ready()) return J(503, KS.status());
      if (P === '/api/knowledge/article') return J(200, KS.article(q('law'), q('no'), q('limit')));
      let m; if ((m = P.match(/^\/api\/knowledge\/ruling\/(\d+)$/))) return J(200, KS.ruling(m[1], q('limit')));
      if ((m = P.match(/^\/api\/knowledge\/law\/(\d+)$/))) return J(200, KS.law(m[1], q('limit')));
      if ((m = P.match(/^\/api\/knowledge\/doc\/(\d+)$/))) { const G = global.__mqMis; const d = G && G.db ? G.db.prepare('SELECT kind FROM docs WHERE id=?').get(Number(m[1])) : null; return J(200, d && d.kind !== 'law' ? { kind: 'ruling', ...KS.ruling(m[1], q('limit')) } : { kind: 'law', ...KS.law(m[1], q('limit')) }) }
      if (P === '/api/knowledge/term') return J(200, KS.term(q('q'), q('limit')));
      return J(404, { error: 'unknown' });
    } catch (e) { return J(500, { error: String(e.message || e).slice(0, 200) }) }
  }
  if (req.url.startsWith('/api/misbar/')) {
    /* ربط شاشة «مسبار – التشريعات والأحكام» بقاعدة SQLite (قراءة فقط) — نفس نقاط V2.01 */
    if (!auth.fromReq(req)) { res.writeHead(401, {'content-type':'application/json'}); return res.end('{"error":"login"}') }
    const J = (c, o) => { res.writeHead(c, {'content-type':'application/json; charset=utf-8'}); res.end(JSON.stringify(o)) };
    try {
      const G = global.__mqMis || (global.__mqMis = {});
      if (!G.db) { const { DatabaseSync } = require('node:sqlite'); G.db = new DatabaseSync(process.env.MQ_LAWINDEX, { readOnly: true }); G.db.exec('PRAGMA query_only=ON'); G.counts = G.db.prepare('SELECT country,kind,count(*) AS total FROM docs GROUP BY country,kind').all(); }
      const db = G.db, U = new URL(req.url, 'http://x'), P = U.pathname;
      if (P === '/api/misbar/counts') return J(200, G.counts);
      if (P === '/api/misbar/documents') {
        const country = String(U.searchParams.get('country') || 'PS'), kind = String(U.searchParams.get('kind') || 'all');
        const page = Math.min(10000, Math.max(1, parseInt(U.searchParams.get('page') || '1') || 1));
        const tokens = (String(U.searchParams.get('q') || '').slice(0, 200).match(/[\p{L}\p{N}]+/gu) || []).slice(0, 12);
        if (!['PS','JO','EG','all'].includes(country) || !['law','ruling','all'].includes(kind)) return J(400, { error: 'Invalid filter' });
        const cl = ['1=1'], args = [];
        if (country !== 'all') { cl.push('d.country=?'); args.push(country) }
        if (kind === 'law') cl.push("d.kind='law'"); else if (kind === 'ruling') cl.push("d.kind<>'law'");
        for (const t of tokens) { cl.push('(d.title LIKE ? OR d.body LIKE ?)'); args.push('%' + t + '%', '%' + t + '%') }
        const w = cl.join(' AND ');
        const total = db.prepare('SELECT count(*) AS n FROM docs d WHERE ' + w).get(...args).n;
        const rows = db.prepare('SELECT d.id,d.title,d.country,d.kind,d.year,d.number,d.court,d.status,d.url FROM docs d WHERE ' + w + ' ORDER BY d.id LIMIT 20 OFFSET ?').all(...args, (page - 1) * 20);
        return J(200, { total, page, rows });
      }
      const mm = P.match(/^\/api\/misbar\/documents\/(\d+)$/);
      if (mm) { const row = db.prepare('SELECT id,title,country,kind,year,number,court,status,url,body FROM docs WHERE id=?').get(+mm[1]); return row ? J(200, row) : J(404, { error: 'not found' }) }
      if (P === '/api/misbar/retrieve' && req.method === 'POST') {
        let raw = ''; req.on('data', ch => { if (raw.length < 64000) raw += ch }); req.on('end', async () => { try {
        let b = {}; try { b = JSON.parse(raw || '{}') } catch (e) {}
        const facts = String(b.facts || '').slice(0, 15000);
        const norm = facts.normalize('NFKC').replace(/[ً-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
        const groups = [['criminal',/قتل|ضرب|اعتداء|وفاه|ايذاء|جرح|سرقه|احتيال|تهديد/,['عقوبات','إجراءات جزائية']],['labor',/عامل|راتب|اجور|فصل تعسفي|صاحب عمل/,['قانون العمل']],['commercial',/شيك|كمبياله|تاجر|تجاري|افلاس/,['قانون التجارة','شيك']],['real_estate',/ايجار|مستاجر|مؤجر|ماجور|تخليه/,['المالكين والمستأجرين','إيجار']],['administrative',/قرار اداري|بلديه|وزاره/,['إدارية','هيئات محلية']],['personal_status',/طلاق|نفقه|حضانه|زواج|ميراث/,['الأحوال الشخصية']],['civil',/عقد|تعويض|فسخ|التزام|مقاول/,['مجلة الأحكام','مدني','بينات']]];
        const hit = groups.find(g => g[1].test(norm)), branch = hit ? hit[0] : 'auto';
        const terms = Array.from(new Set((facts.match(/[\p{L}]{4,}/gu) || []).filter(t => !['بسبب','بتاريخ','الواقعة','المذكور','المحكمة'].includes(t)))).slice(0, 8);
        const laws = hit ? db.prepare("SELECT id,title,kind,number,year,status,url,substr(body,1,900) AS excerpt FROM docs WHERE country='PS' AND kind='law' AND (" + hit[2].map(() => 'title LIKE ?').join(' OR ') + ') ORDER BY length(title),id LIMIT 8').all(...hit[2].map(t => '%' + t + '%')) : [];
        const rulings = terms.length ? db.prepare("SELECT id,title,kind,number,year,status,url,substr(body,1,900) AS excerpt FROM docs WHERE country='PS' AND kind<>'law' AND (" + terms.slice(0, 3).map(() => 'body LIKE ?').join(' AND ') + ') LIMIT 5').all(...terms.slice(0, 3).map(t => '%' + t + '%')) : [];
        /* MQ_RETRIEVE_ARTINDEX: مواد مرتبة من فهرس المواد (artIndex + الدلالي) قبل مطابقة العناوين */
        let artLaws = [], artRul = [];
        try { if (typeof lawRetrieve === 'function') { const lr = await lawRetrieve(facts, null, 10, false);
          try { const KS = require('./lib/knowledge-service.js'); KS.open(DATA); lr.arts = KS.enrichArticles(lr.arts || [], 3) } catch (e) { }
          artLaws = (lr.arts || []).slice(0, 10).map(x => ({ id: x.law, title: (x.law_name || '') + ' — المادة ' + x.article, kind: 'law', number: '', year: '', status: '', url: '', excerpt: String(x.text || '').slice(0, 900) + (x.kb && x.kb.rulings_citing_count ? '\n\n[معرفة مرشحة] تستشهد بها ' + x.kb.rulings_citing_count + ' أحكام، منها: ' + x.kb.rulings.map(k => k.title).join(' · ') : '') }));
          artRul = (lr.rulings || []).slice(0, 5).map(x => ({ id: x.id, title: x.title, kind: 'ruling', number: '', year: '', status: '', url: '', excerpt: x.excerpt })) } } catch (e) { }
        const seenR = new Set(artRul.map(x => x.id));
        J(200, { branch, verification: 'UNVERIFIED_SCOPE_AND_APPLICABILITY', laws: artLaws.concat(laws).slice(0, 14), rulings: artRul.concat(rulings.filter(x => !seenR.has(x.id))).slice(0, 8) });
        } catch (e) { J(500, { error: String(e.message || e).slice(0, 200) }) } }); return;
      }
      return J(404, { error: 'unknown' });
    } catch (e) { return J(500, { error: String(e.message || e).slice(0, 200) }) }
  }
  
if (u.pathname.startsWith('/legis/')) {
    /* شاشة «مسبار – التشريعات والأحكام» — ملفات ثابتة تتطلب تسجيل الدخول */
    if (!auth.fromReq(req)) { res.writeHead(401); return res.end() }
    const _lr = path.join(ROOT, 'legis'); let _rel = '';
    try { _rel = decodeURIComponent(u.pathname.slice('/legis/'.length)) } catch (e) { res.writeHead(400); return res.end() }
    let _lf = path.normalize(path.join(_lr, _rel || 'index.html'));
    if (!_lf.startsWith(_lr)) { res.writeHead(403); return res.end() }
    if (!require('fs').existsSync(_lf) || require('fs').statSync(_lf).isDirectory()) _lf = path.join(_lr, 'index.html');
    const _ct = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' }[path.extname(_lf)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': _ct }); return require('fs').createReadStream(_lf).pipe(res);
  }
  /* MQ_LITIGATION_BALANCE_V3: independent local-first analysis, authenticated, no separate listener. */
  if (u.pathname.startsWith('/litigation-balance-v3/')) {
    const me=auth.fromReq(req);
    if(!isLocal(req)){res.writeHead(403);return res.end();}
    const fail=e=>{console.error('[litigation-balance-v3]',e.message);if(!res.headersSent){res.writeHead(503,{'content-type':'application/json; charset=utf-8'});res.end(JSON.stringify({error:'تعذر تشغيل ميزان التقاضي المحلي',legalApproval:false}));}else if(!res.writableEnded)res.end();};
    try{const mount=globalThis.__mqLitigationBalanceV3||(globalThis.__mqLitigationBalanceV3=require('./lib/mizan-live-v3-mount.cjs').create({autonomous:hybridAutoOptions,transport:mizanQuestionTransport,hostStatus:mizanQuestionStatus,sharedRetrieval:facts=>{const x=require("./lib/hujjah/consultation-retrieval.cjs").retrieve(facts,DATA);return {sources:x.sources.map(({recordId,lawName,articleNumbers,topic})=>({recordId,lawName,articleNumbers,topic})),diagnostics:x.diagnostics,legalApproval:false};}}));return mount(req,res,u,me,auth.can(me,'ai')).catch(fail);}catch(e){return fail(e);}
  }
  if (u.pathname.startsWith('/hujja-lab/')) {
    /* شاشة مختبر الحُجّة (PIXEL) — ملفات ثابتة تتطلب تسجيل الدخول */
    if (!auth.fromReq(req)) { res.writeHead(401); return res.end() }
    const _hr = path.join(ROOT, 'hujja-lab'); let _hf = '';
    try { _hf = path.normalize(path.join(_hr, decodeURIComponent(u.pathname.slice('/hujja-lab/'.length)) || 'index.html')) } catch (e) { res.writeHead(400); return res.end() }
    if (!_hf.startsWith(_hr) || !require('fs').existsSync(_hf) || require('fs').statSync(_hf).isDirectory()) { res.writeHead(404); return res.end() }
    const _ct = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(_hf)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': _ct, 'Cache-Control': 'no-store' }); return require('fs').createReadStream(_hf).pipe(res);
  }
  if (u.pathname.startsWith('/api/')) return api(req, res, u).catch(e => { console.error(e); json(res, 500, { error: 'خطأ في الخادم' }) });
  let p; try { p = decodeURIComponent(u.pathname) } catch (e) { res.writeHead(400); return res.end() }
  if (ED.offline && (p === '/portal' || p.startsWith('/portal/') || p.startsWith('/p/'))) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('بوابة الموكل غير متاحة في «المِسْبار الخاص».') }
  /* صفحات عامة لتطبيق الموكل في متجر Apple: الخصوصية والدعم وملف ربط الروابط */
  if (p === '/privacy' || p === '/support') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=600', ...SEC }); return res.end((p === '/privacy' ? Legal.privacyPage : Legal.supportPage)(officeInfo())) }
  if (p === '/.well-known/apple-app-site-association' || p === '/apple-app-site-association') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }); return res.end(Legal.aasa(Legal.appIdsFrom(apnsCfg(), process.env.MQ_APPLE_APPID))) }
  { const m = /^\/p\/(MQ-[A-Za-z0-9]{3,12})$/i.exec(p); if (m) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }); return res.end(PLINK(m[1].toUpperCase())) } }
  /* تطبيق المحامي للجوال (PWA للآيفون وللأندرويد من المتصفح): نسخة Flutter للويب مبنية في lawyer/ */
  if (p === '/m') { res.writeHead(302, { Location: '/m/' }); return res.end() }
  if (p.startsWith('/m/')) {
    const LAWYER = path.join(ROOT, 'lawyer');
    let f = path.join(LAWYER, path.normalize(p.slice(2)));
    if (!f.startsWith(LAWYER)) { res.writeHead(403); return res.end() }
    if (p.endsWith('/') || !fs.existsSync(f)) f = path.join(LAWYER, 'index.html');
    return sendFile(req, res, f);
  }
  if (p === '/portal') { res.writeHead(302, { Location: '/portal/' }); return res.end() }
  if (p.startsWith('/portal/')) {
    let f = path.join(PORTAL, path.normalize(p.slice(7)));
    if (!f.startsWith(PORTAL)) { res.writeHead(403); return res.end() }
    if (p.endsWith('/') || !fs.existsSync(f)) f = path.join(PORTAL, 'index.html');
    return sendFile(req, res, f);
  }
  const name = p === '/' ? 'index.html' : p.slice(1);
  if (/^fonts\/[a-z0-9-]+\.(woff2|css|txt)$/.test(name)) return sendFile(req, res, path.join(ROOT, name));
  if (PORT === 8183 && name === 'assets/aistudio/emblem.png_d1c8941a.png') return sendFile(req, res, path.join(ROOT, name));
  if (PUBLIC_FILES.has(name)) {
    if (name === 'login.html' && auth.fromReq(req)) { res.writeHead(302, { Location: '/' }); return res.end() }
    return sendFile(req, res, path.join(ROOT, name));
  }
  /* محركات القراءة المحلية (التعرف على النص العربي وقارئ PDF): تعمل دون إنترنت، للمستخدمين المسجلين فقط */
  if (/^vendor\/(?:ocr|pdf)\/[\w.-]+$/.test(name)) { if (!auth.fromReq(req)) { res.writeHead(401); return res.end() } return sendFile(req, res, path.join(ROOT, name), 'private, max-age=604800') }
  if (name === 'reports.html' || name === 'reports-center.js') { if (!reportsOn()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found') } ADMIN_FILES.add(name) }
  if (!ADMIN_FILES.has(name)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found') }
  if (!auth.fromReq(req)) {
    if (name.endsWith('.html')) { res.writeHead(302, { Location: '/login.html' }); return res.end() }
    res.writeHead(401); return res.end();
  }
  /* كسر ذاكرة المتصفح: روابط ملفات الواجهة في الصفحة تحمل رقم نسخة (وقت تشغيل الخادم) فتصل التعديلات فور النشر */
  if (name === 'index.html') { let h = fs.readFileSync(path.join(ROOT, name), 'utf8').replace(/(<script src="|<link rel="stylesheet" href=")([\w.-]+\.(?:js|css))(")/g, `$1$2?v=${BOOT}$3`); if(process.env.MQ_LAB_V3 !== 'off') h=h.replace('<html lang="ar" dir="rtl" data-theme="prestige">','<html lang="ar" dir="rtl" data-theme="prestige" data-mq-lab-v3="on">'); res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SEC }); return res.end(h) }
  sendFile(req, res, path.join(ROOT, name));
});
/* بعد إعادة التشغيل الذاتية قد يبقى المنفذ مشغولاً لحظات: إعادة المحاولة بدل التوقف */
{ let tries = 0; server.on('error', e => { if (e.code === 'EADDRINUSE' && process.env.MQ_RESTART_WAIT && tries++ < 40) return setTimeout(() => server.listen(PORT, process.env.MQ_BIND || (ED.offline ? '127.0.0.1' : '0.0.0.0')), 500); throw e }) }
/* المحرك المحلي المشحون مع البرنامج (resources/engine): يُشغَّل هنا إن وُجد ولم يكن محرك آخر يعمل على 8000 */
if (!process.env.MQ_NO_ENGINE && ((process.versions.electron && process.resourcesPath) || (fs.existsSync(path.join(ROOT, "engine", "python", "python.exe")) && fs.existsSync(path.join(ROOT, "engine-py", "app.py"))))) {
  try {
    const engine = require('./lib/local-engine').create({ resources: process.versions.electron && process.resourcesPath ? process.resourcesPath : ROOT, dataDir: path.join(DATA, 'engine'),port:8184,
      docsDb: process.env.MQ_LAWINDEX || '', amendmentLinks: process.versions.electron && process.resourcesPath ? path.join(process.resourcesPath, 'lawindex', 'amendment_links.json') : path.join(ROOT, 'engine-py', 'amendment_links.json'),
      log: (a, d) => console.log('[engine]', a, d || '') });
    engine.start().then(s => console.log('[engine] state', s)).catch(e => console.error('[engine]', e.message));
    process.on('exit', () => engine.stop());
    globalThis.MQ_ENGINE = engine;
  } catch (e) { console.error('[engine]', e.message) }
}
server.listen(PORT, process.env.MQ_BIND || (ED.offline ? '127.0.0.1' : '0.0.0.0'), () => {
  initializeHujjah();
  audit({ action: 'system.start', detail: { pid: process.pid, electron: process.versions.electron || null, edition: ED.id } });
  /* الرقيب التشريعي: بعد الإقلاع، ولا يعيد الفحص إلا إذا تغيّرت بصمة ملف القاعدة (أي تحديث للقاعدة) */
  setTimeout(() => { try { const r = require('./lib/legislative-watch').runIfChanged({ dbFile: MISBAR_DB, outFile: path.join(DATA, 'legislative_watch.json') });
    if (r.changed) audit({ action: 'misbar.legislative_watch', entity: 'misbar', entity_id: '0', detail: { gaps: r.report.total_gaps, new_gaps: r.new_gaps.length } }) } catch (e) { console.error('[legislative-watch]', e.message) } }, 8000);
  console.log('Mithaq is running — ' + ED.name + (ED.offline ? ' (بلا إنترنت، للجهاز نفسه فقط)' : ''));
  console.log('  شاشة المكتب:    http://localhost:' + PORT + (auth.hasUsers() ? '' : '  (أول مرة: أنشئ حساب مدير النظام)'));
  if (ED.features.portal) console.log('  بوابة الموكل:   http://localhost:' + PORT + '/portal/');
});
