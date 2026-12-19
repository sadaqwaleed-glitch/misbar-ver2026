'use strict';
/* رصد التغييرات في نص موحّد ينسخه المستشار (أو ملف يرفعه) — يعمل على ملف TXT، بلا أي اتصال بموقع.
   node sync-ogb.js <رقم القانون في القاعدة> <ملف النص .txt> [--source mjr|muqtafi] [--art 62] [--dry] [--out مجلد]
   --dry   لا يكتب في ogb_cache.json ولا pending_ogb_updates.json ولا سجل آخر مطابقة (نسخ مؤقتة)
   --art N يكتب بصمة المادة ونصها في ملف التقرير (طباعة الأحرف العربية في الطرفية تتشوّه، فالنص يُكتب في ملف UTF-8)
   لا يمسّ verified_statutes.json ولا ملف النصوص المعتمدة أبداً؛ الاعتماد من شاشة المطابقة بموافقة المشرف. */
const fs = require('fs'), path = require('path'), os = require('os');
const { DatabaseSync } = require('node:sqlite');
const MR = require('./lib/merged-review'), MC = require('./lib/merged-compare'), OGB = require('./lib/ogb-sync');
const args = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < args.length; i++) { if (args[i] === '--dry') opt.dry = true; else if (/^--(source|art|out)$/.test(args[i])) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]) }
const [id, file] = pos;
if (!id || !file) { console.log('usage: node sync-ogb.js <lawId> <merged.txt> [--source mjr|muqtafi] [--art N] [--dry] [--out dir]'); process.exit(2) }
const out = opt.out || 'E:/misbar-reel/reports';
if (/التشريعات الفلسطينية/.test(path.resolve(out))) { console.log('REFUSED: reports must not be written into the read-only legislation folder'); process.exit(3) }
const DB = process.env.MISBAR_LAWDB || 'C:/Users/siham/AppData/Local/Programs/Misbar/resources/lawindex/mithaq-lawindex.db';
const db = new DatabaseSync(DB, { readOnly: true }), row = db.prepare('select title, body from docs where id=?').get(Number(id));
if (!row) { console.log('NO-SUCH-LAW'); process.exit(4) }
const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const o = { rawBody: row.body, by: 'sync-ogb-cli' };
if (opt.dry) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ogb-dry-')); o.cacheFile = path.join(d, 'cache.json'); o.pendingFile = path.join(d, 'pending.json'); o.checksFile = path.join(d, 'checks.json');
  if (fs.existsSync(OGB.CACHE)) fs.copyFileSync(OGB.CACHE, o.cacheFile); if (fs.existsSync(OGB.PENDING)) fs.copyFileSync(OGB.PENDING, o.pendingFile) }
let r; try { r = MR.compare({ lawId: Number(id), text, source: opt.source || 'mjr' }, o) } catch (e) { console.log('ERROR: ' + e.message); process.exit(5) }
const c = r.changes, d = new Date().toISOString().slice(0, 10); fs.mkdirSync(out, { recursive: true });
const md = ['# رصد التغييرات — ' + row.title + ' — ' + d, '', 'المصدر: ' + r.source + (c.first_run ? ' (أول لصق: قورن بالنصوص المعتمدة والقاعدة)' : ' (مقارنة بآخر لصق)'), '',
  'مضافة ' + c.counts.added + ' · معدّلة ' + c.counts.amended + ' · ملغاة ' + c.counts.repealed + ' · بلا تغيير ' + c.counts.unchanged + ' · بانتظار المراجعة ' + c.pending_total, ''];
for (const it of c.items) md.push('## المادة (' + it.n + ') — ' + ({ added: 'مضافة', amended: 'معدّلة', repealed: 'ملغاة' }[it.kind]) + ' — ' + it.reason, '- بصمة جديدة: ' + (it.new_sha || '-'), it.old_sha ? '- بصمة قديمة: ' + it.old_sha : '', '- ذهبت: ' + (it.diff.removed.join(' ') || '-'), '- أُضيفت: ' + (it.diff.added.join(' ') || '-'), '');
if (opt.art) { const a = MC.parseMerged(text).find(x => x.n === String(opt.art)); md.push('## بصمة المادة (' + opt.art + ')', a ? '- SHA-256 (بعد التطبيع): ' + OGB.sha(a.text) : '- المادة غير موجودة في النص', '', a ? a.text : ''); if (a) console.log('ART ' + opt.art + ' SHA256 ' + OGB.sha(a.text)) }
fs.writeFileSync(path.join(out, 'ogb-changes-' + id + '-' + d + '.md'), md.join('\n'), 'utf8');
console.log(JSON.stringify({ dry: !!opt.dry, source: r.source, first_run: c.first_run, counts: c.counts, pending_total: c.pending_total, report: path.join(out, 'ogb-changes-' + id + '-' + d + '.md') }));
