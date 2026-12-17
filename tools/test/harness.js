// Máy giả lập Apps Script tối giản để kiểm thử apps-script/Code.gs và giao diện docs/ trên trình duyệt thật.
// Dùng: SEED=seed.json node harness.js [port]   → mở http://localhost:<port>
const fs = require('fs'), vm = require('vm'), http = require('http'), crypto = require('crypto'), path = require('path');
const seed = JSON.parse(fs.readFileSync(process.env.SEED, 'utf8'));
const root = path.resolve(__dirname, '../..');

function colToNum(a) { let n = 0; for (const ch of a) n = n * 26 + ch.charCodeAt(0) - 64; return n; }
class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
  getValues() { const o = []; for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) { const v = (this.sh.d[this.r - 1 + i] || [])[this.c - 1 + j]; row.push(v === undefined || v === null ? '' : v); } o.push(row); } return o; }
  setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { const R = this.r - 1 + i; while (this.sh.d.length <= R) this.sh.d.push([]); this.sh.d[R][this.c - 1 + j] = x; })); return this; }
  setValue(x) { return this.setValues([[x]]); }
  getValue() { return this.getValues()[0][0]; }
  getRow() { return this.r; }
  createTextFinder(t) { const sh = this.sh, c = this.c; return { matchEntireCell() { return this; }, findNext() { const i = sh.d.findIndex(r => String(r[c - 1]) === t); return i >= 0 ? new Range(sh, i + 1, c, 1, 1) : null; } }; }
}
['setFontWeight', 'setBackground', 'setFontColor', 'setWrap', 'setNumberFormat', 'setFontSize', 'setFontStyle', 'setVerticalAlignment', 'setHorizontalAlignment', 'setBorder', 'setBackgrounds'].forEach(m => Range.prototype[m] = function () { return this; });
class Sheet {
  constructor(name, d) { this.name = name; this.d = d || []; }
  setName(n) { this.name = n; return this; }
  getLastRow() { let n = this.d.length; while (n > 0 && !(this.d[n - 1] || []).some(x => x !== '' && x !== undefined && x !== null)) n--; return n; }
  getLastColumn() { return Math.max(0, ...this.d.map(r => r.length)); }
  getRange(a, b, c, d) {
    if (typeof a === 'string') { const m = a.match(/^([A-Z]+)(\d*)/); return new Range(this, Number(m[2] || 1), colToNum(m[1]), m[2] ? 1 : this.d.length, 1); }
    return new Range(this, a, b, c || 1, d || 1);
  }
  appendRow(r) { this.d.length = this.getLastRow(); this.d.push(r.slice()); return this; }
  deleteRow(i) { this.d.splice(i - 1, 1); }
  setFrozenRows() { } setColumnWidth() { } setRowHeight() { }
}
class SS {
  constructor(id) { this.id = id; this.sheets = []; }
  getSheetByName(n) { return this.sheets.find(s => s.name === n) || null; }
  insertSheet(n) { const s = new Sheet(n); this.sheets.push(s); return s; }
  getSheets() { return this.sheets; } getId() { return this.id; } getUrl() { return 'https://docs.google.com/spreadsheets/d/' + this.id; }
}
const main = new SS('MAIN'); Object.entries(seed).forEach(([n, rows]) => main.sheets.push(new Sheet(n, rows)));
const created = [], cache = new Map();
const C = { get: k => cache.get(k) || null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k), getAll: ks => { const o = {}; ks.forEach(k => { if (cache.has(k)) o[k] = cache.get(k); }); return o; }, putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)), removeAll: ks => ks.forEach(k => cache.delete(k)) };
const ctx = {
  console, JSON,
  SpreadsheetApp: { getActiveSpreadsheet: () => main, create: n => { const s = new SS('OUT' + created.length); s.sheets.push(new Sheet('Sheet1')); created.push(s); return s; }, flush() { } },
  DriveApp: { getFileById() { throw new Error('no drive'); } },
  UrlFetchApp: { fetch: () => ({ getResponseCode: () => 500 }) },
  ScriptApp: { getOAuthToken: () => 'x' },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType() { return this; }, text: t }) },
  Utilities: {
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()).map(b => b > 127 ? b - 256 : b),
    base64Encode: b => Buffer.from(b.map(x => x & 255)).toString('base64'),
    getUuid: () => crypto.randomUUID(),
    formatDate: d => new Date(d).toISOString().slice(0, 16).replace('T', ' ')
  },
  CacheService: { getScriptCache: () => C },
  LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) }
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'apps-script/Code.gs'), 'utf8'), ctx);
if (process.env.FAKE_NOW) vm.runInContext('Date.now = function () { return ' + Date.parse(process.env.FAKE_NOW) + '; };', ctx); // thử ngày giả
// Mỗi yêu cầu Apps Script chạy trong một tiến trình mới: xóa biến đệm theo yêu cầu.
function api(a, t, p) { vm.runInContext('_nen = null; _dg = null;', ctx); return JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ a, t, p }) } }).text); }
module.exports = { ctx, main, created, api, cache };

if (require.main === module) {
  const PORT = Number(process.argv[2] || 8787), web = path.join(root, 'docs');
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u === '/api') { let b = ''; req.on('data', c => b += c); req.on('end', () => { const { a, t, p } = JSON.parse(b); res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(api(a, t, p))); }); return; }
    if (u === '/config.js') { res.setHeader('content-type', types['.js']); return res.end("window.APP_CONFIG={API_URL:'/api'};"); }
    const f = path.join(web, u === '/' ? 'index.html' : u);
    if (!f.startsWith(web) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
    res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); res.end(fs.readFileSync(f));
  }).listen(PORT, () => console.log('listening ' + PORT));
}
