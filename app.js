(function () {
'use strict';
/* ====================== TIỆN ÍCH ====================== */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
var MUC = [], LVC = {}, LVCOL = {}, MA_TRAN = {}, SECTIONS = [], FM = {};
function napNen(d) {
  MUC = d.muc || []; MA_TRAN = d.maTran || {}; SECTIONS = d.sections || [];
  var code = ['RT', 'T', 'TB', 'C', 'RC']; LVC = {}; MUC.forEach(function (m, i) { LVC[m] = code[i] || 'TB'; });
  LVCOL = {}; (d.thang || []).forEach(function (t) { LVCOL[t.muc] = t.mau; });
  FM = {}; SECTIONS.forEach(function (x) { x.fields.forEach(function (f) { FM[f.col] = f; }); });
}
function mt(d, c) { var r = MA_TRAN[d], i = MUC.indexOf(c); return r && i >= 0 ? r[i] : ''; }
function lv(x, ph) { return x ? '<span class="lv lv-' + (LVC[x] || 'TB') + '"' + (LVCOL[x] ? ' style="background:' + LVCOL[x] + '"' : '') + '>' + esc(x) + '</span>' : '<span class="lv lv-0">' + esc(ph || 'Chưa có') + '</span>'; }
var ICON = {
  logo: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.2 2.5 3.8 5.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-7 0-11-7-11-7a19.6 19.6 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c7 0 11 7 11 7a19.8 19.8 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M1 1l22 22"/>',
  prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>'
};
function ic(n, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + '</svg>'; }

function call(action, payload) {
  var url = (window.APP_CONFIG || {}).API_URL;
  if (!url) return Promise.reject(new Error('Chưa cấu hình địa chỉ máy chủ (API_URL trong config.js).'));
  return fetch(url, { method: 'POST', body: JSON.stringify({ a: action, t: S.token, p: payload || {} }), redirect: 'follow' })
    .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); })
    .catch(function (e) { throw new Error(/fetch|network|Load failed/i.test(e.message) ? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' : e.message); })
    .then(function (r) {
      if (r && r.ok) return r.data;
      if (r && r.hetHan) { hienHetHan(r.loi); }
      if (r && r.hetPhien) { dangXuatLocal(); toast(r.loi, true); }
      if (r && r.doiMK && S.user) { S.user.doiMK = true; go('taiKhoan'); }
      throw new Error((r && r.loi) || 'Lỗi không xác định');
    });
}
function busy(on) { $('#loading').classList.toggle('hidden', !on); }
var toastT;
function toast(m, err) {
  var t = $('.toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast' }));
  t.textContent = m; t.className = 'toast' + (err ? ' err' : ''); t.style.display = 'block';
  clearTimeout(toastT); toastT = setTimeout(function () { t.style.display = 'none'; }, 3800);
}
function modal(html, wide) {
  var m = document.createElement('div'); m.className = 'modal' + (wide ? ' wide' : '');
  m.innerHTML = '<div class="card">' + html + '</div>';
  m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  $('#modalRoot').appendChild(m); return m;
}
function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('dgrr_' + k)); if (v === null) localStorage.removeItem('dgrr_' + k); else localStorage.setItem('dgrr_' + k, JSON.stringify(v)); } catch (e) { return null; } }

/* ====================== TRẠNG THÁI ====================== */
var S = { token: store('token'), user: null, kb: [], cuaToi: {}, hd: [], ch: {}, view: '', dirty: false, filter: 'all', q: '' };

function nhanCot(c) { var f = FM[c]; return 'Cột ' + c + ' (' + (f ? f.ngan : c) + ')'; }

/* ====================== KHỞI ĐỘNG ====================== */
$('#logoA').innerHTML = ICON.logo; $('#logoB').innerHTML = ICON.logo;
window.addEventListener('scroll', function () { $('#toTop').classList.toggle('show', window.scrollY > 400); }, { passive: true });
$('#toTop').onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
$('#menuBtn').onclick = function () { document.body.classList.toggle('nav-open'); };
$('#scrim').onclick = function () { document.body.classList.remove('nav-open'); };
window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

$('#fLogin').addEventListener('submit', function (e) {
  e.preventDefault();
  var b = $('#btnLogin'); b.disabled = true; b.textContent = 'Đang đăng nhập…'; $('#loginErr').classList.add('hidden');
  call('dangNhap', { u: $('#lu').value, p: $('#lp').value }).then(function (d) {
    S.token = d.token; store('token', d.token); $('#lp').value = ''; batDau();
  }).catch(function (er) { $('#loginErr').textContent = er.message; $('#loginErr').classList.remove('hidden'); })
    .then(function () { b.disabled = false; b.textContent = 'Đăng nhập'; });
});

function hienLogin() {
  $('#vApp').classList.add('hidden'); $('#vLogin').classList.remove('hidden');
  if (!(window.APP_CONFIG || {}).API_URL) { var w0 = $('#loginWarn'); w0.innerHTML = 'Chưa cấu hình địa chỉ máy chủ: sửa <b>API_URL</b> trong file <b>config.js</b> (URL ứng dụng web Apps Script, đuôi /exec).'; w0.classList.remove('hidden'); return; }
  call('trangThai').then(function (d) {
    $('#loginDonVi').textContent = d.cauHinh.tenDonVi + ' · ' + d.cauHinh.kyDanhGia + (d.ngayKetThuc ? ' · Sử dụng đến hết ngày ' + d.ngayKetThuc : '');
    if (d.hetHan) return hienHetHan('Ứng dụng đã hết thời gian sử dụng (đến hết ngày ' + d.ngayKetThuc + '). Kết quả đánh giá vẫn được lưu trong Google Sheet.');
    if (d.soKichBan) $('#chipKB').textContent = d.soKichBan + ' kịch bản · ' + d.soNhom + ' nhóm';
    if (!d.coAdmin) { var w = $('#loginWarn'); w.innerHTML = 'Chưa có tài khoản quản trị. Mở Google Sheet dữ liệu, vào menu <b>⚙ Ứng dụng ĐGRR → Đặt / đổi mật khẩu quản trị (admin)</b>.'; w.classList.remove('hidden'); }
  }).catch(function () { });
}
/* Hết thời gian sử dụng: máy chủ đã chặn mọi thao tác; ở đây chỉ khóa giao diện. */
function mocNgat(d) { var m = String(d || '').split('/'); return m.length === 3 ? Date.UTC(+m[2], +m[1] - 1, +m[0] + 1) - 7 * 3600000 : 0; }
function hienHetHan(msg) {
  S.token = null; store('token', null); S.user = null; clearInterval(S.hhT);
  $('#vApp').classList.add('hidden'); $('#vLogin').classList.remove('hidden');
  var f = $('#fLogin');
  f.innerHTML = '<h2>Ứng dụng đã đóng</h2><div class="alert alert-warn">' + esc(msg || ('Ứng dụng đã hết thời gian sử dụng' + (S.ch && S.ch.ngayKetThuc ? ' (đến hết ngày ' + S.ch.ngayKetThuc + ')' : '') + '. Kết quả đánh giá vẫn được lưu trong Google Sheet.')) +
    '</div><p class="muted small">Cảm ơn các thành viên Hội đồng đã tham gia. Mọi thắc mắc xin liên hệ thư ký Hội đồng.</p>';
  f.onsubmit = function (e) { e.preventDefault(); };
}
function dangXuatLocal() { S.token = null; store('token', null); S.user = null; hienLogin(); }

function batDau() {
  if (!S.token) return hienLogin();
  busy(true);
  call('khoiDong').then(function (d) {
    S.user = d.user; S.kb = d.kichBan; S.cuaToi = d.cuaToi; S.hd = null; S.ch = d.cauHinh; S.thang = d.thang; S.pc = d.phanCong; napNen(d);
    S.cm = (S.pc.filter(function (x) { return x.donVi === S.user.chuyenMon; })[0] || { cot: [] }).cot;
    $('#vLogin').classList.add('hidden'); $('#vApp').classList.remove('hidden');
    $('#uName').textContent = S.user.hoTen; $('#uRole').textContent = S.user.role === 'admin' ? 'Quản trị viên' : (S.user.donVi || 'Thành viên Hội đồng');
    $('#uAva').textContent = S.user.role === 'admin' ? 'QT' : (S.user.hoTen || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase();
    $('#topDonVi').textContent = S.ch.tenDonVi;
    veNav(); go(S.user.doiMK ? 'taiKhoan' : (S.user.role === 'admin' ? 'adTongQuan' : 'tongQuan'));
    var mn = mocNgat(S.ch.ngayKetThuc); clearInterval(S.hhT);
    if (mn) S.hhT = setInterval(function () { if (Date.now() >= mn) hienHetHan(); }, 60000);
  }).catch(function (e) { if (S.token) { toast(e.message, true); dangXuatLocal(); } }).then(function () { busy(false); });
}

/* ====================== ĐIỀU HƯỚNG ====================== */
function menuItems() {
  var a = S.user.role === 'admin';
  var m = a ? [
    ['h', 'Quản trị Hội đồng'],
    ['adTongQuan', 'Tổng quan tiến độ', 'chart'],
    ['adThanhVien', 'Thành viên Hội đồng', 'users'],
    ['adTongHop', 'Tổng hợp & xuất file', 'file'],
    ['h', 'Tra cứu'],
    ['danhSach', 'Danh mục ' + S.kb.length + ' kịch bản', 'list'],
    ['maTran', 'Ma trận & thang đánh giá', 'grid'],
    ['huongDan', 'Hướng dẫn QLRR', 'book'],
    ['h', 'Hệ thống'],
    ['adCaiDat', 'Cài đặt đợt đánh giá', 'gear'],
    ['taiKhoan', 'Tài khoản', 'user'],
    ['caiUngDung', 'Cài lên màn hình chính', 'phone']
  ] : [
    ['h', 'Đánh giá'],
    ['tongQuan', 'Tổng quan', 'home'],
    ['danhSach', 'Phiếu đánh giá kịch bản', 'list'],
    ['h', 'Tra cứu'],
    ['maTran', 'Ma trận & thang đánh giá', 'grid'],
    ['huongDan', 'Hướng dẫn QLRR', 'book'],
    ['h', 'Cá nhân'],
    ['taiKhoan', 'Tài khoản', 'user'],
    ['caiUngDung', 'Cài lên màn hình chính', 'phone']
  ];
  return m;
}
function veNav() {
  $('#nav').innerHTML = menuItems().map(function (x) {
    if (x[0] === 'h') return '<div class="nav-h">' + x[1] + '</div>';
    return '<a data-go="' + x[0] + '">' + ic(x[2]) + '<span>' + x[1] + '</span></a>';
  }).join('') + '<div class="nav-h"></div><a data-act="logout">' + ic('out') + '<span>Đăng xuất</span></a>';
  var b = S.user.role === 'admin' ? [['adTongQuan', 'Tiến độ', 'chart'], ['adThanhVien', 'Thành viên', 'users'], ['adTongHop', 'Tổng hợp', 'file'], ['maTran', 'Ma trận', 'grid']]
    : [['tongQuan', 'Tổng quan', 'home'], ['danhSach', 'Phiếu', 'list'], ['maTran', 'Ma trận', 'grid'], ['huongDan', 'Hướng dẫn', 'book']];
  $('#bnav').innerHTML = b.map(function (x) { return '<a data-go="' + x[0] + '">' + ic(x[2], 22) + '<span>' + x[1] + '</span></a>'; }).join('');
  $('#sideFoot').innerHTML = '<b>' + esc(S.ch.kyDanhGia) + '</b>' + (S.ch.hanHoanThanh ? '<div style="margin-top:6px">Hạn hoàn thành: <b>' + esc(S.ch.hanHoanThanh) + '</b></div>' : '');
}
document.addEventListener('click', function (e) {
  var g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); go(g.getAttribute('data-go'), g.getAttribute('data-arg')); return; }
  var a = e.target.closest('[data-act="logout"]');
  if (a) { e.preventDefault(); if (S.dirty && !confirm('Phiếu chưa lưu. Vẫn đăng xuất?')) return; S.dirty = false; call('dangXuat').catch(function () { }); dangXuatLocal(); }
});
function go(v, arg) {
  if (S.user && S.user.doiMK && v !== 'taiKhoan') { toast('Vui lòng đổi mật khẩu lần đầu trước.', true); v = 'taiKhoan'; }
  if (S.dirty && !confirm('Phiếu có thay đổi chưa lưu. Rời trang?')) return;
  S.dirty = false;
  document.body.classList.remove('nav-open');
  S.view = v;
  $$('[data-go]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-go') === v || (v === 'phieu' && x.getAttribute('data-go') === 'danhSach')); });
  var sb = $('.savebar'); if (sb) sb.remove();
  var f = VIEWS[v]; if (f) f(arg);
  window.scrollTo(0, 0);
}

/* ====================== GIAO DIỆN THÀNH VIÊN ====================== */
function thongKe() {
  var t = { tong: S.kb.length, ht: 0, nhap: 0, chua: 0, ac: {} };
  MUC.forEach(function (m) { t.ac[m] = 0; });
  S.kb.forEach(function (k) {
    var d = S.cuaToi[k.id];
    if (!d) t.chua++; else if (d.trangThai === 'Hoàn thành') { t.ht++; if (d.AC) t.ac[d.AC]++; } else t.nhap++;
  });
  return t;
}
function nhomList() {
  var g = [], m = {};
  S.kb.forEach(function (k) { if (!m[k.nhom]) { m[k.nhom] = { ten: k.nhom, ds: [] }; g.push(m[k.nhom]); } m[k.nhom].ds.push(k); });
  return g;
}
function tiepTheo() {
  return S.kb.filter(function (k) { var d = S.cuaToi[k.id]; return !d || d.trangThai !== 'Hoàn thành'; })[0];
}
var VIEWS = {};
VIEWS.tongQuan = function () {
  var t = thongKe(), p = t.tong ? Math.round(t.ht * 100 / t.tong) : 0, nx = tiepTheo();
  var maxAc = Math.max.apply(null, MUC.map(function (m) { return t.ac[m]; }).concat([1]));
  $('#main').innerHTML =
    '<div class="page-h"><div><h1>Xin chào, ' + esc(S.user.hoTen) + '</h1><p>' + esc(S.ch.tenDonVi) + ' · ' + esc(S.ch.kyDanhGia) + '</p></div>' +
    (nx ? '<button class="btn btn-pri" data-go="phieu" data-arg="' + nx.id + '">' + ic('next') + 'Tiếp tục: ' + esc(nx.id) + '</button>' : '<span class="tag ok">' + ic('check', 14) + ' Đã hoàn thành tất cả phiếu</span>') + '</div>' +
    '<div class="grid g4">' +
    kpi('Tổng số kịch bản', t.tong, '#eaf1ff', '#1d4ed8', 'list') + kpi('Đã hoàn thành', t.ht, '#dcfce7', '#16a34a', 'check') +
    kpi('Đang lưu nháp', t.nhap, '#fef3c7', '#d97706', 'file') + kpi('Chưa đánh giá', t.chua, '#f1f5f9', '#475569', 'shield') + '</div>' +
    '<div class="grid g2" style="margin-top:16px">' +
    '<div class="card"><h3 style="margin:0 0 14px">Tiến độ của tôi</h3><div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div class="ring" style="--p:' + p + '"><b>' + p + '%</b></div><div style="flex:1;min-width:200px">' +
    nhomList().map(function (g) {
      var h = g.ds.filter(function (k) { var d = S.cuaToi[k.id]; return d && d.trangThai === 'Hoàn thành'; }).length;
      return '<div style="margin-bottom:8px"><div class="small" style="display:flex;justify-content:space-between"><span>' + esc(g.ten) + '</span><b>' + h + '/' + g.ds.length + '</b></div><div class="bar"><i style="width:' + (h * 100 / g.ds.length) + '%"></i></div></div>';
    }).join('') + '</div></div></div>' +
    '<div class="card"><h3 style="margin:0 0 4px">Phân bố ' + nhanCot('AC') + '</h3><p class="muted small" style="margin:0 0 14px">Theo các phiếu tôi đã hoàn thành</p>' +
    MUC.slice().reverse().map(function (m) {
      return '<div style="display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:8px 0">' + lv(m) + '<div class="bar"><i style="width:' + (t.ac[m] * 100 / maxAc) + '%;background:' + LVCOL[m] + '"></i></div><b style="text-align:right">' + t.ac[m] + '</b></div>';
    }).join('') +
    '<div class="alert alert-info" style="margin-top:16px">Ba quyết định của thành viên: <b>' + nhanCot('J') + '</b>, <b>' + nhanCot('O') + '</b>, <b>' + nhanCot('AA') + '</b>. Hệ thống tự tính ' + nhanCot('Q') + ' và ' + nhanCot('AC') + ' theo ma trận 5 mức.</div></div></div>';
};
function kpi(n, v, bg, fg, i) { return '<div class="card kpi"><div class="ic" style="background:' + bg + ';color:' + fg + '">' + ic(i, 22) + '</div><div><b>' + v + '</b><span>' + n + '</span></div></div>'; }

VIEWS.danhSach = function () {
  var admin = S.user.role === 'admin';
  $('#main').innerHTML =
    '<div class="page-h"><div><h1>' + (admin ? 'Danh mục ' + S.kb.length + ' kịch bản' : 'Phiếu đánh giá kịch bản') + '</h1><p>' + nhomList().length + ' nhóm theo trang tính của công cụ Cục A08 · ' + S.kb.length + ' kịch bản (tối thiểu + đề nghị bổ sung)</p></div></div>' +
    '<div class="toolbar"><div class="search" style="flex:1;min-width:220px">' + ic('search', 18) + '<input class="input" id="q" placeholder="Tìm theo mã, nội dung kịch bản, phương thức…" value="' + esc(S.q) + '"></div>' +
    (admin ? '' : '<div class="seg" id="seg">' + [['all', 'Tất cả'], ['chua', 'Chưa làm'], ['nhap', 'Nháp'], ['ht', 'Hoàn thành']].map(function (x) { return '<button data-f="' + x[0] + '" class="' + (S.filter === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>') +
    '</div><div id="grpList"></div>';
  $('#q').oninput = function () { S.q = this.value; veNhom(); };
  if (!admin) $$('#seg button').forEach(function (b) { b.onclick = function () { S.filter = b.getAttribute('data-f'); $$('#seg button').forEach(function (x) { x.classList.toggle('on', x === b); }); veNhom(); }; });
  veNhom();
};
function locKB(k) {
  var d = S.cuaToi[k.id], f = S.filter;
  if (f === 'chua' && d) return false;
  if (f === 'nhap' && !(d && d.trangThai !== 'Hoàn thành')) return false;
  if (f === 'ht' && !(d && d.trangThai === 'Hoàn thành')) return false;
  if (S.q) { var q = S.q.toLowerCase(); return (k.id + ' ' + k.C + ' ' + k.D + ' ' + k.nhom + ' ' + k.ghiChu).toLowerCase().indexOf(q) >= 0; }
  return true;
}
function veNhom() {
  var open = store('openGrp') || {}, admin = S.user.role === 'admin', html = '';
  nhomList().forEach(function (g, gi) {
    var ds = g.ds.filter(locKB); if (!ds.length) return;
    var h = g.ds.filter(function (k) { var d = S.cuaToi[k.id]; return d && d.trangThai === 'Hoàn thành'; }).length;
    var isOpen = S.q || S.filter !== 'all' || open[g.ten];
    html += '<div class="card grp' + (isOpen ? ' open' : '') + '" data-g="' + esc(g.ten) + '"><div class="grp-h"><div class="num">' + (gi + 1) + '</div><div><h3>' + esc(g.ten) + '</h3><div class="meta">' + g.ds.length + ' kịch bản' + (admin ? '' : ' · đã hoàn thành ' + h) + '</div></div>' +
      (admin ? '' : '<div class="prog"><div class="bar"><i style="width:' + (h * 100 / g.ds.length) + '%"></i></div></div>') + '<span class="chev" style="margin-left:' + (admin ? 'auto' : '0') + '">' + ic('down') + '</span></div><div class="grp-b">' +
      ds.map(function (k) {
        var d = S.cuaToi[k.id], st = '';
        if (k.apDung !== 'Có') st += '<span class="tag na">' + esc(k.apDung) + '</span>';
        if (k.viTri === 'BS') st += '<span class="tag bs">Đề nghị bổ sung</span>';
        if (!admin) {
          if (!d) st += '<span class="tag">Chưa đánh giá</span>';
          else if (d.trangThai === 'Hoàn thành') st += d.ttdb ? '<span class="tag ok">' + ic('check', 13) + ' ' + esc(d.ttdb) + '</span>' : '<span class="tag ok">' + ic('check', 13) + ' Hoàn thành</span>' + lv(d.AC);
          else st += '<span class="tag draft">Nháp</span>';
        }
        return '<div class="sc" data-go="phieu" data-arg="' + k.id + '"><div class="code">' + esc(k.id) + '<div class="muted small" style="font-weight:500">' + (k.viTri === 'BS' ? 'BS' : 'Dòng ' + esc(k.viTri)) + '</div></div><div class="txt">' + esc(k.C) + '<small>' + esc(k.D) + '</small></div><div class="res">' + st + '</div></div>';
      }).join('') + '</div></div>';
  });
  $('#grpList').innerHTML = html || '<div class="card empty">Không có kịch bản phù hợp bộ lọc.</div>';
  $$('.grp-h').forEach(function (h) {
    h.onclick = function () { var c = h.parentNode; c.classList.toggle('open'); var o = store('openGrp') || {}; o[c.getAttribute('data-g')] = c.classList.contains('open'); store('openGrp', o); };
  });
}

/* ---------- PHIẾU ĐÁNH GIÁ ---------- */
var P = { id: null, v: {}, ttdb: '', trangThai: '' };
var TTDB = [['', 'Đánh giá bình thường'], ['Không áp dụng', 'Không áp dụng / trùng trang'], ['Chưa đủ căn cứ', 'Chưa đủ căn cứ']];
VIEWS.phieu = function (id) {
  var k = S.kb.filter(function (x) { return x.id === id; })[0]; if (!k) return go('danhSach');
  var admin = S.user.role === 'admin';
  P = { id: id, v: {}, ttdb: '', trangThai: '', k: k };
  $('#main').innerHTML = '<div class="empty"><div class="spin" style="margin:0 auto"></div></div>';
  if (admin) { renderPhieu(k, null, true); return; }
  call('layPhieu', { id: id }).then(function (d) {
    var nhap = store('draft_' + S.user.u + '_' + id);
    if (nhap && JSON.stringify(nhap.v) !== JSON.stringify(d ? pick(d) : {})) {
      if (confirm('Có bản nháp chưa lưu trên thiết bị này cho ' + id + '. Khôi phục bản nháp?')) { d = Object.assign({}, d || {}, nhap.v); d.ttdb = nhap.ttdb; S.dirty = true; }
      else store('draft_' + S.user.u + '_' + id, null);
    }
    renderPhieu(k, d, false);
  }).catch(function (e) { toast(e.message, true); });
};
function pick(d) { var o = {}; Object.keys(FM).forEach(function (c) { if (d[c]) o[c] = d[c]; }); return o; }
function laCM(c) { return S.cm && S.cm.indexOf(c) >= 0; }

function renderPhieu(k, d, ro) {
  d = d || {}; P.ttdb = d.ttdb || ''; P.trangThai = d.trangThai || '';
  Object.keys(FM).forEach(function (c) { if (d[c] !== undefined && d[c] !== '') P.v[c] = String(d[c]); });
  var idx = S.kb.indexOf(k), prev = S.kb[idx - 1], next = S.kb[idx + 1];
  var nhomDs = S.kb.filter(function (x) { return x.nhom === k.nhom; });
  var h = '<div class="page-h"><div><div class="small muted"><a data-go="danhSach" style="cursor:pointer">Phiếu đánh giá</a> / ' + esc(k.nhom) + '</div><h1>Phiếu ' + esc(k.id) + ' <span class="muted" style="font-weight:600;font-size:16px">(' + (idx + 1) + '/' + S.kb.length + ')</span></h1></div>' +
    '<div style="display:flex;gap:8px">' + (prev ? '<button class="btn btn-ghost btn-sm" data-go="phieu" data-arg="' + prev.id + '">' + ic('prev', 16) + prev.id + '</button>' : '') + (next ? '<button class="btn btn-ghost btn-sm" data-go="phieu" data-arg="' + next.id + '">' + next.id + ic('next', 16) + '</button>' : '') + '</div></div>';
  h += '<div class="phieu"><div>';
  h += '<div class="card hero-sc"><div class="row"><span class="tag">Nhóm ' + esc(k.nhom) + '</span><span class="tag">Kịch bản ' + (nhomDs.indexOf(k) + 1) + '/' + nhomDs.length + ' của nhóm</span>' +
    (k.viTri === 'BS' ? '<span class="tag">Đề nghị bổ sung (BS)</span>' : '<span class="tag">Công cụ A08: trang "' + esc(k.nhom) + '", Cột A (Mã số) = ' + esc(k.viTri) + '</span>') +
    (P.trangThai ? '<span class="tag">' + (P.trangThai === 'Hoàn thành' ? '✓ ' : '') + esc(P.trangThai) + (d.capNhat ? ' · ' + esc(d.capNhat) : '') + '</span>' : '') + '</div>' +
    '<h2>' + esc(k.C) + '</h2><div style="opacity:.92"><b>Cột D (Phương thức):</b> ' + esc(k.D) + '</div>' +
    (k.ghiChu ? '<div style="margin-top:8px;opacity:.92"><b>Ghi chú áp dụng tại cảng:</b> ' + esc(k.ghiChu) + '</div>' : '') + '</div>';
  if (k.apDung !== 'Có') h += '<div class="alert alert-err" style="margin-top:14px"><b>Danh mục ghi: ' + esc(k.apDung) + '</b> – ' + esc(k.lyDo) + '. Nếu đồng ý, chọn "Không áp dụng / trùng trang" và ghi lý do ở ' + nhanCot('AH') + '.</div>';
  if (!ro) {
    h += '<div class="card" style="margin-top:14px;padding:14px 16px"><div class="small" style="font-weight:700;margin-bottom:8px">Tình trạng phiếu (Mục 8.1 (Năm nguyên tắc): không đoán – thiếu căn cứ thì để trống ba mức)</div><div class="seg" id="ttSeg" style="flex-wrap:wrap">' +
      TTDB.map(function (x) { return '<button data-t="' + x[0] + '" class="' + (P.ttdb === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="small muted" id="ttHelp" style="margin-top:8px"></div></div>';
    if (S.cm && S.cm.length) h += '<div class="card" style="margin-top:14px;padding:14px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="tag pri">' + esc(S.user.chuyenMon) + '</span><span class="small">Cột chuyên môn của bạn (Mục 7 (Phân công rà soát)): <b>' + S.cm.map(function (c) { return nhanCot(c); }).join(', ') + '</b></span>' +
      '<label class="small" style="margin-left:auto;display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="chiCM"' + (store('chiCM') ? ' checked' : '') + '> Chỉ hiện cột chuyên môn và 3 quyết định</label></div>';
  }
  SECTIONS.forEach(function (s, si) {
    h += '<div class="card sec" id="sec' + si + '"><div class="sec-h"><div class="rn">' + esc(s.tieuDe.split('.')[0]) + '</div><h3>' + esc(s.tieuDe.replace(/^[IVX]+\.\s*/, '')) + '</h3></div>';
    var gy = s.goiYKey && k.goiY[s.goiYKey];
    if (gy) h += '<div class="goiy"><b>Gợi ý cần làm rõ (từ danh mục kịch bản của cảng):</b> ' + esc(gy) + '</div>';
    s.fields.forEach(function (f) { h += veTruong(f, k, ro); });
    h += '</div>';
  });
  h += '</div>';
  h += '<div class="side-res"><div class="card"><h3 style="margin:0 0 12px;font-size:15px">Kết quả tự tính</h3>' +
    '<div class="res-big"><small>' + nhanCot('Q') + '<br>= ma trận(J, O)</small><div id="rQ"></div></div>' +
    '<div class="res-big"><small>' + nhanCot('AC') + '<br>= ma trận(Q, AA)</small><div id="rAC"></div></div>' +
    '<div class="small muted" id="rMiss"></div><div class="small" id="rWarn" style="color:#b45309;margin-top:8px"></div></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin:0 0 8px;font-size:15px">Đi nhanh đến phần</h3><div class="toc">' +
    SECTIONS.map(function (s, si) { return '<a data-sec="' + si + '">' + esc(s.tieuDe.split('(')[0]) + '</a>'; }).join('') + '</div></div></div></div>';
  $('#main').innerHTML = h;
  if (!ro) {
    var sb = document.createElement('div'); sb.className = 'savebar';
    sb.innerHTML = '<div class="mini"><span class="small muted">Q</span><span id="mQ"></span><span class="small muted">AC</span><span id="mAC"></span></div><div class="sp"></div>' +
      '<button class="btn btn-ghost" id="bNhap">Lưu nháp</button><button class="btn btn-pri" id="bXong">' + ic('check', 18) + '<span class="lg">Hoàn thành phiếu</span><span class="sm">Hoàn thành</span></button>';
    document.body.appendChild(sb);
    $('#bNhap').onclick = function () { luu('Nháp'); };
    $('#bXong').onclick = function () { luu('Hoàn thành'); };
    $$('#ttSeg button').forEach(function (b) { b.onclick = function () { P.ttdb = b.dataset.t; $$('#ttSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); danhDau(); locCM(); capNhatKQ(); }; });
    var cb = $('#chiCM'); if (cb) cb.onchange = function () { store('chiCM', cb.checked); locCM(); };
    $$('.opt input').forEach(function (i) {
      i.onchange = function () {
        P.v[i.name] = i.value; $$('input[name="' + i.name + '"]').forEach(function (x) { x.closest('.opt').classList.toggle('on', x.checked); });
        var sd = $('#sd' + i.name); if (sd) { var fo = FM[i.name].opts.filter(function (o) { return String(o.v) === i.value; })[0]; sd.innerHTML = '<b>' + esc(fo.v) + '</b> – ' + esc(fo.mt); }
        danhDau(); capNhatKQ();
      };
    });
    $$('.opt').forEach(function (o) { o.addEventListener('dblclick', function () { var i = $('input', o); if (i.checked) { i.checked = false; delete P.v[i.name]; o.classList.remove('on'); danhDau(); capNhatKQ(); } }); });
    $$('textarea[data-col]').forEach(function (t) { t.oninput = function () { P.v[t.getAttribute('data-col')] = t.value; danhDau(); }; });
    locCM();
  }
  $$('[data-sec]').forEach(function (a) { a.onclick = function () { var el = $('#sec' + a.getAttribute('data-sec')); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); }; });
  capNhatKQ();
}
function locCM() {
  var on = !!(store('chiCM') && S.cm && S.cm.length);
  var kad = P.ttdb === 'Không áp dụng';
  $$('.fld').forEach(function (el) {
    var c = el.dataset.f, f = FM[c];
    el.classList.toggle('hidden', kad ? !(c === 'AH' || (f && f.loai === 'san')) : (on && !(laCM(c) || (f && f.quyetDinh) || c === 'Q' || c === 'AC')));
  });
  $$('.sec').forEach(function (s) { s.classList.toggle('hidden', !$('.fld:not(.hidden)', s)); });
}
function veTruong(f, k, ro) {
  var c = f.col, val = P.v[c] || '', qd = f.quyetDinh;
  var tyN = { text: 'Nhập nội dung', chon: 'Chọn 01 mức', auto: 'Hệ thống tự tính', san: 'Đã điền sẵn' }[f.loai] || '';
  var h = '<div class="fld' + (qd ? ' qd' : '') + (laCM(c) ? ' cm' : '') + '" data-f="' + c + '"><div class="fld-h"><span class="colk">Cột ' + c + '</span><span class="nm">' + esc(f.nhan) + '</span>' +
    (qd ? '<span class="ty ty-qd">Quyết định – vào công thức</span>' : '<span class="ty ty-' + f.loai + '">' + tyN + '</span>') + (bbToi(c) ? '<span class="ty ty-bb">* Bắt buộc</span>' : f.batBuoc === 'Thư ký biên tập' ? '<span class="ty ty-st">Không bắt buộc · thư ký biên tập theo kết luận</span>' : '') +
      (laCM(c) ? '<span class="ty ty-cm">Chuyên môn của bạn</span>' : '') + '</div>';
  if (f.goiY) h += '<p class="hint">' + esc(f.goiY) + '</p>';
  if (f.loai === 'san' || f.loai === 'auto') {
    var v = { A: k.viTri, B: k.nhom, C: k.C, D: k.D }[c];
    if (c === 'Q' || c === 'AC') h += '<div class="auto">' + ic('gear', 16) + '<span id="f' + c + '"></span></div>';
    else if (c === 'P' || c === 'AB') h += '<div class="auto">' + ic('gear', 16) + 'Không dùng ở thang 5 mức (chỉ dùng khi công cụ chọn thang "WEIGHTED").</div>';
    else h += '<div class="ro-val">' + esc(v) + '</div>';
  } else if (f.loai === 'text') {
    h += ro ? '<div class="ro-val muted">Thành viên nhập nội dung.</div>' : '<textarea class="input" data-col="' + c + '" placeholder="Nhập ' + esc(f.nhan.toLowerCase()) + '…">' + esc(val) + '</textarea>';
  } else {
    var score = f.opts.length && f.opts.every(function (o) { return /^[1-5]$/.test(o.v); });
    h += '<div class="opts' + (score ? ' score' : '') + '">' + f.opts.map(function (o) {
      var on = val === String(o.v);
      var badge = LVC[o.v] ? lv(o.v) : '';
      var inner = score ? '<span class="num">' + esc(o.v) + '</span><span class="ot">' + esc(o.mt.split(' – ')[0]) + '</span>'
        : '<span class="dot"></span><span class="ot">' + (badge ? badge + ' ' : '<b>' + esc(o.v) + '</b>') + (o.mt ? '<div style="margin-top:4px">' + esc(o.mt) + '</div>' : '') + '</span>';
      return '<label class="opt' + (on ? ' on' : '') + '"><input type="radio" name="' + c + '" value="' + esc(o.v) + '"' + (on ? ' checked' : '') + (ro ? ' disabled' : '') + '>' + inner + '</label>';
    }).join('') + '</div>';
    if (score) { var so = f.opts.filter(function (o) { return String(o.v) === val; })[0]; h += '<div class="score-desc" id="sd' + c + '">' + (so ? '<b>' + esc(so.v) + '</b> – ' + esc(so.mt) : 'Chạm vào một điểm để chọn; mô tả của mức đã chọn hiện tại đây.') + '</div>'; }
  }
  return h + '</div>';
}
function danhDau() { S.dirty = true; store('draft_' + S.user.u + '_' + P.id, { t: Date.now(), v: P.v, ttdb: P.ttdb }); }
/**
 * Kiểm tra độ khớp giữa các ô căn cứ và 3 quyết định (Hội đồng chọn 17/12/2026).
 * Trả về danh sách { ma, lyDo (true = bắt ghi lý do ở AH (Ghi chú, căn cứ)), nd }.
 * M: các mức từ thấp đến cao (RẤT THẤP … RẤT CAO). Các ô căn cứ cùng chiều: mức cao = nguy hiểm hơn / yếu hơn.
 */
function kiemTraKhop(v, M) {
  var ix = function (x) { return M.indexOf(String(x || '')); }, out = [];
  var J = ix(v.J), O = ix(v.O), AA = ix(v.AA), I = String(v.I || '');
  var co = function (cs) { return cs.map(function (c) { return ix(v[c]); }).filter(function (i) { return i >= 0; }); };
  // O (Mức hậu quả) so với K–N
  var kn = co(['K', 'L', 'M', 'N']);
  if (O >= 0 && kn.length) {
    var mx = Math.max.apply(null, kn);
    if (O < mx) out.push({ ma: 'O1', lyDo: true, nd: 'O (Mức hậu quả) thấp hơn mức cao nhất của K–N (Các loại hậu quả) là ' + M[mx] });
    if (O > mx) out.push({ ma: 'O2', lyDo: true, nd: 'O (Mức hậu quả) cao hơn mức cao nhất của K–N (Các loại hậu quả) là ' + M[mx] });
  }
  // AA (Mức độ dễ bị tổn thương) so với R, S, U, V, W, Z
  var rz = co(['R', 'S', 'U', 'V', 'W', 'Z']);
  if (AA >= 0 && rz.length) {
    var lo = Math.min.apply(null, rz), hi = Math.max.apply(null, rz);
    if (AA < lo || AA > hi) out.push({ ma: 'A1', lyDo: true, nd: 'AA (Mức độ dễ bị tổn thương) nằm ngoài khoảng ' + M[lo] + ' – ' + M[hi] + ' của R, S, U, V, W, Z (Biện pháp đang áp dụng, Người nội bộ)' });
    var s = rz.slice().sort(function (a, b) { return a - b; }), n = s.length, med = (s[Math.floor((n - 1) / 2)] + s[Math.ceil((n - 1) / 2)]) / 2;
    if (Math.abs(AA - med) >= 2) out.push({ ma: 'A2', lyDo: false, nd: 'AA (Mức độ dễ bị tổn thương) lệch từ 2 mức trở lên so với mức giữa của R, S, U, V, W, Z' });
  }
  var Z = ix(v.Z);
  if (Z >= 3 && AA >= 0 && AA <= 1) out.push({ ma: 'A3', lyDo: false, nd: 'Z (Người nội bộ) từ CAO trở lên nhưng AA (Mức độ dễ bị tổn thương) từ THẤP trở xuống' });
  // J (Mức khả năng xảy ra) so với I, F, H
  if (J === M.length - 1 && I && !/trinh sát|tình báo|vụ việc/i.test(I)) out.push({ ma: 'J1', lyDo: true, nd: 'J (Mức khả năng xảy ra) RẤT CAO nhưng I (Nguồn thông tin chính) không phải nguồn trinh sát, tình báo hoặc vụ việc đã xảy ra' });
  if (J === M.length - 2 && /công khai|^nguồn khác/i.test(I)) out.push({ ma: 'J2', lyDo: false, nd: 'J (Mức khả năng xảy ra) CAO nhưng I (Nguồn thông tin chính) là ' + I.toLowerCase() });
  var F = Number(v.F), H = Number(v.H);
  if (J >= 0 && F >= 1 && H >= 1 && J > Math.min(F, H) - 1) out.push({ ma: 'J3', lyDo: false, nd: 'J (Mức khả năng xảy ra) cao hơn mức thấp hơn trong F (Điểm ý định) và H (Điểm năng lực) là ' + M[Math.min(F, H) - 1] });
  return out;
}
function canhBao() {
  if (P.ttdb) return [];
  return kiemTraKhop(P.v, MUC);
}
function capNhatKQ() {
  var J = P.ttdb ? '' : P.v.J, O = P.ttdb ? '' : P.v.O, AA = P.ttdb ? '' : P.v.AA;
  var Q = mt(J, O), AC = Q ? mt(Q, AA) : '';
  var ph = P.ttdb || 'Chưa đủ dữ liệu';
  [['rQ', Q], ['rAC', AC], ['fQ', Q], ['fAC', AC], ['mQ', Q], ['mAC', AC]].forEach(function (x) { var el = $('#' + x[0]); if (el) el.innerHTML = lv(x[1], ph); });
  var miss = thieuBB();
  var m = $('#rMiss');
  if (m) m.innerHTML = miss.length ? '<b style="color:#b91c1c">Còn thiếu ' + miss.length + ' thông tin bắt buộc:</b> ' + miss.map(nhanCot).join(', ') + '.' : (P.ttdb ? 'Phiếu ở tình trạng "' + esc(P.ttdb) + '". ' + (P.v.AH ? '✓ Đã ghi lý do.' : '') : '✓ Đã đủ thông tin bắt buộc.');
  var th = $('#ttHelp'); if (th) th.innerHTML = P.ttdb === 'Không áp dụng' ? 'Đã ẩn các phần không cần thiết. Chỉ bắt buộc ghi lý do ở ' + nhanCot('AH') + ', ví dụ "KHÔNG ÁP DỤNG – cảng không khai thác hàng hóa".'
    : P.ttdb === 'Chưa đủ căn cứ' ? 'Bỏ trống ' + nhanCot('J') + ', ' + nhanCot('O') + ', ' + nhanCot('AA') + '. Bắt buộc ghi ở ' + nhanCot('AH') + ' còn thiếu thông tin gì, cần đơn vị nào cung cấp. Các căn cứ đã có vẫn nên ghi lại.'
    : 'Đánh giá bình thường: bắt buộc chọn 3 quyết định ' + nhanCot('J') + ', ' + nhanCot('O') + ', ' + nhanCot('AA') + ' và các ô chọn mức làm căn cứ (đánh dấu "* Bắt buộc"). Các ô nhập chữ ghi nếu có; thư ký sẽ biên tập theo kết luận của Hội đồng.';
  var w = $('#rWarn'); if (w) { var kt = canhBao(); w.innerHTML = kt.map(function (x) { return '<div style="margin-top:6px;color:' + (x.lyDo ? '#b91c1c' : '#b45309') + '"><b>' + x.ma + (x.lyDo ? ' – cần ghi lý do ở ' + nhanCot('AH') : ' – cảnh báo') + ':</b> ' + esc(x.nd) + '.</div>'; }).join(''); }
  ['J', 'O', 'AA', 'AD'].forEach(function (c) { var el = $('.fld[data-f="' + c + '"]'); if (el) el.classList.toggle('dis', !!P.ttdb); });
}
function thieuBB() {
  if (P.ttdb) return P.v.AH ? [] : ['AH'];
  return Object.keys(FM).filter(function (c) { return bbToi(c) && !String(P.v[c] || '').trim(); });
}
/* Bắt buộc với thành viên này: 3 quyết định + trường bắt buộc thuộc chuyên môn được phân công (Mục 7); chưa phân công thì mọi trường bắt buộc. */
function bbToi(c) { var f = FM[c]; return !!f && f.batBuoc === 'Bắt buộc'; }
function luu(tt) {
  $$('.fld.miss').forEach(function (e) { e.classList.remove('miss'); });
  if (tt === 'Hoàn thành') {
    var ms = thieuBB();
    if (ms.length) {
      if (store('chiCM')) { store('chiCM', false); var cb0 = $('#chiCM'); if (cb0) cb0.checked = false; locCM(); }
      ms.forEach(function (c) { var e = $('.fld[data-f="' + c + '"]'); if (e) e.classList.add('miss'); });
      var e0 = $('.fld[data-f="' + ms[0] + '"]'); if (e0) window.scrollTo({ top: e0.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
      toast('Còn thiếu ' + ms.length + ' thông tin bắt buộc (đã tô đỏ). Có thể bấm Lưu nháp để làm tiếp sau.', true); return;
    }
  }
  if (tt === 'Hoàn thành') {
    var kt = canhBao(), ld = kt.filter(function (x) { return x.lyDo; });
    if (ld.length && !String(P.v.AH || '').trim()) {
      var eh = $('.fld[data-f="AH"]'); if (eh) { eh.classList.add('miss'); window.scrollTo({ top: eh.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
      toast('Cần ghi lý do ở ' + nhanCot('AH') + ': ' + ld.map(function (x) { return x.ma; }).join(', ') + '. Xem mục Kết quả tự tính.', true); return;
    }
    var cb = kt.filter(function (x) { return !x.lyDo; });
    if (cb.length && !confirm('Cảnh báo về độ khớp căn cứ:\n- ' + cb.map(function (x) { return x.nd; }).join('\n- ') + '\n\nVẫn hoàn thành phiếu?')) return;
  }
  var b1 = $('#bNhap'), b2 = $('#bXong'); b1.disabled = b2.disabled = true;
  call('luuPhieu', { id: P.id, v: P.v, ttdb: P.ttdb, trangThai: tt }).then(function (r) {
    S.dirty = false; store('draft_' + S.user.u + '_' + P.id, null);
    S.cuaToi[P.id] = { trangThai: r.trangThai, ttdb: r.ttdb, Q: r.Q, AC: r.AC, capNhat: r.capNhat };
    if (tt === 'Hoàn thành') {
      var idx = S.kb.findIndex(function (x) { return x.id === P.id; });
      var nx = S.kb.slice(idx + 1).concat(S.kb.slice(0, idx)).filter(function (k) { var d = S.cuaToi[k.id]; return !d || d.trangThai !== 'Hoàn thành'; })[0];
      modal('<div style="text-align:center"><div style="width:64px;height:64px;border-radius:50%;background:#dcfce7;color:#16a34a;display:grid;place-items:center;margin:0 auto 12px">' + ic('check', 32) + '</div><h3>Đã hoàn thành phiếu ' + esc(P.id) + '</h3>' +
        '<p class="muted">' + (r.ttdb ? 'Phiếu ở tình trạng "' + esc(r.ttdb) + '".' : nhanCot('Q') + ': ' + lv(r.Q) + '<br><br>' + nhanCot('AC') + ': ' + lv(r.AC)) + '</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px"><button class="btn btn-ghost" data-close data-go="danhSach">Về danh sách</button>' +
        (nx ? '<button class="btn btn-pri" data-close data-go="phieu" data-arg="' + nx.id + '">Phiếu tiếp theo: ' + nx.id + ic('next', 16) + '</button>' : '') + '</div></div>');
    } else { toast('Đã lưu nháp phiếu ' + P.id + ' lúc ' + r.capNhat); }
  }).catch(function (e) { toast(e.message, true); }).then(function () { b1.disabled = b2.disabled = false; });
}

/* ---------- MA TRẬN ---------- */
VIEWS.maTran = function () {
  function bang(dong, cot) {
    return '<table class="mx"><tr><th style="text-align:left">' + dong + ' ↓ \\ ' + cot + ' →</th>' + MUC.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' +
      MUC.slice().reverse().map(function (r) { return '<tr><th style="text-align:left">' + r + '</th>' + MA_TRAN[r].map(function (v) { return '<td style="background:' + LVCOL[v] + '">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  $('#main').innerHTML = '<div class="page-h"><div><h1>Ma trận & thang đánh giá</h1><p>Theo bảng tính "BẢNG" của công cụ Cục A08 và Mục 2.4.1.1 (Nguyên tắc xếp hạng) Hướng dẫn QLRR</p></div></div>' +
    '<div class="grid g2"><div class="card"><h3 style="margin:0 0 4px">Bước 1 – ' + nhanCot('Q') + '</h3><p class="muted small">Dòng = ' + nhanCot('J') + ', cột = ' + nhanCot('O') + '</p>' + bang('J', 'O') + '</div>' +
    '<div class="card"><h3 style="margin:0 0 4px">Bước 2 – ' + nhanCot('AC') + '</h3><p class="muted small">Dòng = ' + nhanCot('Q') + ', cột = ' + nhanCot('AA') + '</p>' + bang('Q', 'AA') + '</div></div>' +
    '<div class="card" style="margin-top:16px"><h3 style="margin:0 0 12px">Nguyên tắc xếp hạng rủi ro (sheet "Thang đánh giá rủi ro" của công cụ)</h3>' +
    (S.thang || []).map(function (x) { return '<div style="display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:start;padding:10px 0;border-bottom:1px solid #f1f5f9">' + lv(x.muc) + '<div>' + esc(x.nguyenTac) + '</div></div>'; }).join('') + '</div>' +
    '<div class="card" style="margin-top:16px"><h3 style="margin:0 0 6px">Các cột trong phiếu và mục dẫn chiếu</h3><p class="muted" style="margin:0">Xem "Bảng tra nhanh" trong mục <a data-go="huongDan" style="cursor:pointer">Hướng dẫn QLRR → Cách đánh giá</a>.</p></div>';
};
/* ---------- HƯỚNG DẪN ---------- */
VIEWS.huongDan = function () {
  if (!S.hd) {
    $('#main').innerHTML = '<div class="empty"><div class="spin" style="margin:0 auto"></div></div>';
    call('huongDan').then(function (d) { S.hd = d; if (S.view === 'huongDan') VIEWS.huongDan(); }).catch(function (e) { toast(e.message, true); });
    return;
  }
  var LOAI = [['Cách đánh giá', 'Cách đánh giá'], ['Trích theo cột', 'Trích theo cột của phiếu'], ['Toàn văn', 'Toàn văn hướng dẫn']];
  S.hdLoai = S.hdLoai || 'Cách đánh giá';
  var h = '<div class="page-h"><div><h1>Hướng dẫn quản lý rủi ro ANHK</h1><p>Cách Hội đồng đánh giá, trích các mục công cụ Cục A08 dẫn chiếu và toàn văn Hướng dẫn quản lý rủi ro ANHK</p></div></div>' +
    '<div class="restricted">' + ic('lock', 18) + 'Tài liệu sử dụng nội bộ cho Hội đồng.</div>' +
    '<div class="toolbar"><div class="seg" id="hdSeg" style="flex-wrap:wrap">' + LOAI.map(function (x) { return '<button data-l="' + x[0] + '" class="' + (S.hdLoai === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  if (S.hdLoai === 'Toàn văn') h += '<div class="alert alert-warn">Toàn văn được nhận dạng chữ tự động từ bản quét, có thể sai chính tả hoặc vỡ bảng biểu. Khi trích dẫn chính thức, đối chiếu bản PDF gốc.</div>';
  var ds = S.hd.filter(function (x) { return x.loai === S.hdLoai; });
  if (!ds.length) h += '<div class="card empty">Chưa có nội dung loại này trong sheet "HuongDan".</div>';
  ds.forEach(function (x, i) {
    var body = String(x.noiDung || '').replace(/\[BẢNG\]([\s\S]*?)\[\/BẢNG\]/g, function (_, t) {
      return '§T§' + t.split('\n').map(function (r) { return r.split(' | ').join('§C§'); }).join('§R§') + '§E§';
    });
    var html = esc(body).split('\n').map(function (p) { return p.trim() ? '<p>' + p + '</p>' : ''; }).join('')
      .replace(/§T§([\s\S]*?)§E§/g, function (_, t) { return '<div class="tbl-wrap" style="margin:8px 0"><table>' + t.split('§R§').map(function (r, j) { return '<tr>' + r.split('§C§').map(function (c) { return (j ? '<td>' : '<td style="font-weight:700;background:#f8fafc">') + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; });
    if (x.loai === 'Toàn văn') h += '<div class="card grp guide" style="margin-bottom:12px"><div class="grp-h hd-h"><div class="num">' + (i + 1) + '</div><h3 style="margin:0">' + esc(x.tieuDe) + '</h3><span class="chev" style="margin-left:auto">' + ic('down') + '</span></div><div class="grp-b" style="padding:16px 20px">' + html + '</div></div>';
    else h += '<div class="card guide" style="margin-bottom:14px"><h3>' + esc(x.tieuDe) + '</h3>' + html + '</div>';
  });
  $('#main').innerHTML = h;
  $$('#hdSeg button').forEach(function (b) { b.onclick = function () { S.hdLoai = b.dataset.l; VIEWS.huongDan(); }; });
  $$('.hd-h').forEach(function (e) { e.onclick = function () { e.parentNode.classList.toggle('open'); }; });
};

/* ---------- TÀI KHOẢN ---------- */
VIEWS.taiKhoan = function () {
  $('#main').innerHTML = '<div class="page-h"><div><h1>Tài khoản</h1><p>' + esc(S.user.hoTen) + ' · ' + esc(S.user.u) + '</p></div></div>' +
    (S.user.doiMK ? '<div class="alert alert-warn" style="max-width:520px"><b>Lần đăng nhập đầu tiên.</b> Bạn cần đổi mật khẩu lần đầu (do quản trị viên cấp) thành mật khẩu của riêng mình trước khi chấm phiếu.</div>' : '') +
    '<div class="card" style="max-width:520px"><h3 style="margin:0 0 6px">Đổi mật khẩu</h3><p class="muted small">Mật khẩu mới ít nhất 8 ký tự, khác mật khẩu lần đầu. Không dùng chung với tài khoản khác.</p>' +
    '<div class="field"><label>Mật khẩu hiện tại</label><input class="input" type="password" id="pw0" autocomplete="current-password"></div>' +
    '<div class="field"><label>Mật khẩu mới</label><input class="input" type="password" id="pw1" autocomplete="new-password"></div>' +
    '<div class="field"><label>Nhập lại mật khẩu mới</label><input class="input" type="password" id="pw2" autocomplete="new-password"></div>' +
    '<button class="btn btn-pri" id="bPw">Đổi mật khẩu</button></div>';
  $('#bPw').onclick = function () {
    if ($('#pw1').value !== $('#pw2').value) return toast('Mật khẩu nhập lại không khớp.', true);
    busy(true); call('doiMatKhau', { cu: $('#pw0').value, moi: $('#pw1').value }).then(function () { toast('Đã đổi mật khẩu.'); $$('#main input').forEach(function (i) { i.value = ''; }); if (S.user.doiMK) { S.user.doiMK = false; go(S.user.role === 'admin' ? 'adTongQuan' : 'tongQuan'); } })
      .catch(function (e) { toast(e.message, true); }).then(function () { busy(false); });
  };
};

/* ====================== GIAO DIỆN QUẢN TRỊ ====================== */
var TH = null;
function taiTongHop() { return call('tongHop').then(function (d) { TH = d; return d; }); }
VIEWS.adTongQuan = function () {
  $('#main').innerHTML = '<div class="empty"><div class="spin" style="margin:0 auto"></div></div>';
  taiTongHop().then(function (d) {
    var tv = d.thanhVien, tongPhieu = tv.length * S.kb.length, ht = tv.reduce(function (a, t) { return a + t.hoanThanh; }, 0);
    var p = tongPhieu ? Math.round(ht * 100 / tongPhieu) : 0;
    var canTL = d.ds.filter(function (x) { return x.canThaoLuan; }).length;
    var acDist = {}; MUC.forEach(function (m) { acDist[m] = 0; }); d.ds.forEach(function (x) { if (x.AC) acDist[x.AC]++; });
    var maxA = Math.max.apply(null, MUC.map(function (m) { return acDist[m]; }).concat([1]));
    $('#main').innerHTML = '<div class="page-h"><div><h1>Tổng quan tiến độ Hội đồng</h1><p>' + esc(S.ch.tenDonVi) + ' · cập nhật ' + esc(d.capNhat) + '</p></div><div style="display:flex;gap:8px"><button class="btn btn-ghost" data-go="adThanhVien">' + ic('users', 18) + 'Thêm thành viên</button><button class="btn btn-pri" data-go="adTongHop">' + ic('file', 18) + 'Tổng hợp & xuất file</button></div></div>' +
      '<div class="grid g4">' + kpi('Thành viên Hội đồng', tv.length, '#eaf1ff', '#1d4ed8', 'users') + kpi('Phiếu đã hoàn thành', ht + '/' + tongPhieu, '#dcfce7', '#16a34a', 'check') +
      kpi('Kịch bản cần thảo luận', canTL, '#fee2e2', '#dc2626', 'shield') + kpi('Kịch bản có kết quả', d.ds.filter(function (x) { return x.soPhieu; }).length + '/' + S.kb.length, '#e6f7f6', '#0ea5a4', 'chart') + '</div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3 style="margin:0 0 14px">Tiến độ từng thành viên</h3><div style="display:flex;gap:20px;align-items:center;margin-bottom:14px"><div class="ring" style="--p:' + p + '"><b>' + p + '%</b></div><div class="muted small">Tỷ lệ phiếu hoàn thành trên toàn Hội đồng (' + tv.length + ' thành viên × ' + S.kb.length + ' kịch bản).</div></div>' +
      (tv.length ? tv.map(function (t) {
        return '<div style="margin:10px 0"><div class="small" style="display:flex;justify-content:space-between;gap:8px"><span><b>' + esc(t.hoTen) + '</b> <span class="muted">· ' + esc(t.donVi || t.u) + (t.kichHoat ? '' : ' · đã khóa') + '</span></span><b>' + t.hoanThanh + '/' + t.tong + '</b></div><div class="bar"><i style="width:' + (t.tong ? t.hoanThanh * 100 / t.tong : 0) + '%"></i></div></div>';
      }).join('') : '<div class="empty">Chưa có thành viên. <a data-go="adThanhVien" style="cursor:pointer">Tạo tài khoản</a></div>') + '</div>' +
      '<div class="card"><h3 style="margin:0 0 4px">Phân bố ' + nhanCot('AC') + ' tổng hợp</h3><p class="muted small" style="margin:0 0 14px">Theo kết quả tổng hợp (trung vị) của từng kịch bản</p>' +
      MUC.slice().reverse().map(function (m) { return '<div style="display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:8px 0">' + lv(m) + '<div class="bar"><i style="width:' + (acDist[m] * 100 / maxA) + '%;background:' + LVCOL[m] + '"></i></div><b style="text-align:right">' + acDist[m] + '</b></div>'; }).join('') + '</div></div>';
  }).catch(function (e) { toast(e.message, true); });
};

VIEWS.adThanhVien = function () {
  $('#main').innerHTML = '<div class="page-h"><div><h1>Thành viên Hội đồng</h1><p>Tạo tài khoản, đặt lại mật khẩu, khóa tài khoản</p></div></div>' +
    '<div class="grid" style="grid-template-columns:minmax(0,360px) minmax(0,1fr)" id="tvGrid"><div class="card"><h3 style="margin:0 0 6px">Tạo tài khoản mới</h3><p class="muted small">Để trống mật khẩu thì tài khoản nhận mật khẩu lần đầu chung (đặt ở sheet CauHinh). Thành viên bắt buộc đổi mật khẩu khi đăng nhập lần đầu.</p>' +
    '<div class="field"><label>Họ tên (Thành viên Hội đồng)</label><input class="input" id="nHoTen" placeholder="Nguyễn Văn A"></div>' +
    '<div class="field"><label>Chức vụ, đơn vị (Nơi công tác)</label><input class="input" id="nDonVi" placeholder="Đội ANHK – CHK"></div>' +
    '<div class="field"><label>Đơn vị chuyên môn (Theo phân công rà soát, mục 7)</label><select class="input" id="nCM"><option value="">– Không chọn –</option>' + (S.pc || []).map(function (x) { return '<option>' + esc(x.donVi) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label>Tên đăng nhập (chữ không dấu, số, dấu chấm)</label><input class="input" id="nU" placeholder="nguyenvana" autocapitalize="off"></div>' +
    '<div class="field"><label>Mật khẩu ban đầu (tùy chọn, ít nhất 8 ký tự)</label><input class="input" id="nP" placeholder="Để trống: dùng mật khẩu lần đầu chung"></div>' +
    '<button class="btn btn-pri btn-block" id="bTao">' + ic('users', 18) + 'Tạo tài khoản</button></div><div class="card" style="padding:0;overflow:hidden"><div id="tvList"><div class="empty"><div class="spin" style="margin:0 auto"></div></div></div></div></div>';
  if (window.innerWidth < 900) $('#tvGrid').style.gridTemplateColumns = '1fr';
  $('#nHoTen').oninput = function () {
    if ($('#nU').dataset.touched) return;
    var s = this.value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim().split(/\s+/);
    $('#nU').value = s.length > 1 ? s[s.length - 1] + s.slice(0, -1).map(function (w) { return w.charAt(0); }).join('') : (s[0] || '');
  };
  $('#nU').oninput = function () { this.dataset.touched = 1; };
  $('#bTao').onclick = function () {
    busy(true);
    call('taoThanhVien', { hoTen: $('#nHoTen').value, donVi: $('#nDonVi').value, chuyenMon: $('#nCM').value, u: $('#nU').value, p: $('#nP').value }).then(function (r) {
      hienMatKhau(r, 'Đã tạo tài khoản'); ['#nHoTen', '#nDonVi', '#nU', '#nP', '#nCM'].forEach(function (s) { $(s).value = ''; }); delete $('#nU').dataset.touched; veDsTV();
    }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); });
  };
  veDsTV();
};
function hienMatKhau(r, tieuDe) {
  var txt = 'Ứng dụng đánh giá rủi ro ANHK\nHọ tên: ' + r.hoTen + '\nTên đăng nhập: ' + r.u + '\nMật khẩu lần đầu: ' + r.p + '\n(Bắt buộc đổi mật khẩu khi đăng nhập lần đầu)' + (location.protocol === 'https:' ? '\nĐịa chỉ: ' + location.href.split('#')[0].split('?')[0] : '');
  var m = modal('<h3>' + tieuDe + '</h3><p class="muted small">Gửi trực tiếp cho thành viên qua kênh nội bộ.</p><div class="cred" id="credTxt">' + esc(txt) + '</div>' +
    '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="btn btn-ghost" id="bCopy">Sao chép</button><button class="btn btn-pri" data-close>Đã ghi lại</button></div>');
  $('#bCopy', m).onclick = function () {
    var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Đã sao chép thông tin đăng nhập.'); } catch (e) { } ta.remove();
  };
}
function veDsTV() {
  call('dsThanhVien').then(function (ds) {
    if (!ds.length) { $('#tvList').innerHTML = '<div class="empty">Chưa có thành viên nào.</div>'; return; }
    $('#tvList').innerHTML = '<div class="tbl-wrap" style="border:0;border-radius:0"><table class="tbl"><tr><th>Họ tên (Thành viên)</th><th>Tên đăng nhập</th><th>Tiến độ (Phiếu hoàn thành)</th><th>Đăng nhập gần nhất</th><th>Thao tác</th></tr>' +
      ds.map(function (t) {
        return '<tr><td><b>' + esc(t.hoTen) + '</b><div class="muted small">' + esc(t.donVi) + '</div>' + (t.chuyenMon ? '<span class="tag pri">' + esc(t.chuyenMon) + '</span> ' : '') + (t.kichHoat ? '' : '<span class="tag na">Đã khóa</span>') + '</td><td>' + esc(t.u) + '</td><td style="min-width:140px"><div class="small">' + t.hoanThanh + '/' + t.tong + (t.nhap ? ' · ' + t.nhap + ' nháp' : '') + '</div><div class="bar"><i style="width:' + (t.tong ? t.hoanThanh * 100 / t.tong : 0) + '%"></i></div></td><td class="small">' + esc(t.lanCuoi) + '</td>' +
          '<td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-rs="' + esc(t.u) + '" title="Đặt lại mật khẩu">' + ic('lock', 14) + 'Mật khẩu</button><button class="btn btn-ghost btn-sm" data-lk="' + esc(t.u) + '" data-on="' + (t.kichHoat ? 1 : 0) + '">' + (t.kichHoat ? 'Khóa' : 'Mở khóa') + '</button><button class="btn btn-danger btn-sm" data-del="' + esc(t.u) + '">Xóa</button></div></td></tr>';
      }).join('') + '</table></div>';
    $$('[data-rs]').forEach(function (b) { b.onclick = function () { if (!confirm('Đặt lại mật khẩu cho ' + b.dataset.rs + '?')) return; busy(true); call('datLaiMatKhau', { u: b.dataset.rs }).then(function (r) { hienMatKhau(r, 'Mật khẩu mới'); }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); }); }; });
    $$('[data-lk]').forEach(function (b) { b.onclick = function () { busy(true); call('suaThanhVien', { u: b.dataset.lk, kichHoat: b.dataset.on !== '1' }).then(veDsTV).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); }); }; });
    $$('[data-del]').forEach(function (b) { b.onclick = function () { if (!confirm('Xóa tài khoản ' + b.dataset.del + '? (Chỉ xóa được khi chưa có phiếu)')) return; busy(true); call('xoaThanhVien', { u: b.dataset.del }).then(function () { toast('Đã xóa.'); veDsTV(); }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); }); }; });
  }).catch(function (e) { toast(e.message, true); });
}

function distBar(pb) {
  var n = MUC.reduce(function (a, m) { return a + pb[m]; }, 0); if (!n) return '<span class="muted small">—</span>';
  return '<div class="dist" title="' + MUC.map(function (m) { return m + ': ' + pb[m]; }).join(' · ') + '">' + MUC.map(function (m) { return pb[m] ? '<i style="width:' + (pb[m] * 100 / n) + '%;background:' + LVCOL[m] + '"></i>' : ''; }).join('') + '</div>';
}
VIEWS.adTongHop = function () {
  S.thLoc = S.thLoc || 'all';
  $('#main').innerHTML = '<div class="page-h"><div><h1>Tổng hợp kết quả & xuất file</h1><p>' + (S.ch.tyLeThongNhat ? 'Ngưỡng thống nhất: mức có từ ' + S.ch.tyLeThongNhat + '% thành viên cùng chọn trở lên thì chọn; chưa đạt thì đưa ra thảo luận' : 'Quy tắc 1 mức (Mục 8.2 (Quy trình 4 bước), bước 3): ý kiến chênh không quá 1 mức lấy mức đa số; chênh từ 2 mức trở lên đưa ra thảo luận') + '</p></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost" id="bGS">' + ic('file', 18) + 'Tạo Google Sheet tổng hợp</button><button class="btn btn-pri" id="bXL">' + ic('dl', 18) + 'Tải file Excel tổng hợp</button></div></div>' +
    '<div class="alert alert-info">File xuất gồm các sheet: Thông tin chung (phương pháp) · Tổng hợp kết quả · Theo mẫu công cụ A08 (Cột A (Mã số) đến AH (Ghi chú, căn cứ), để nhập vào công cụ) · Chi tiết từng thành viên · Tiến độ thành viên.</div>' +
    '<div class="toolbar"><div class="seg" id="thSeg">' + [['all', 'Tất cả'], ['tl', 'Cần thảo luận'], ['chua', 'Chưa có phiếu'], ['cao', 'AC từ CAO trở lên']].map(function (x) { return '<button data-f="' + x[0] + '" class="' + (S.thLoc === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div id="thTbl"><div class="empty"><div class="spin" style="margin:0 auto"></div></div></div>';
  $$('#thSeg button').forEach(function (b) { b.onclick = function () { S.thLoc = b.dataset.f; $$('#thSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); veTH(); }; });
  $('#bXL').onclick = function () { xuat(true); };
  $('#bGS').onclick = function () { xuat(false); };
  taiTongHop().then(veTH).catch(function (e) { toast(e.message, true); });
};
function veTH() {
  if (!TH) return;
  var ds = TH.ds.filter(function (x) {
    if (S.thLoc === 'tl') return x.canThaoLuan; if (S.thLoc === 'chua') return !x.soPhieu;
    if (S.thLoc === 'cao') return x.AC === 'CAO' || x.AC === 'RẤT CAO'; return true;
  });
  $('#thTbl').innerHTML = '<div class="tbl-wrap"><table class="tbl"><tr><th>ID (Mã kịch bản)</th><th>C (Kịch bản)</th><th>Số phiếu</th><th>J (Mức khả năng xảy ra)</th><th>O (Mức hậu quả)</th><th>Q (Rủi ro hiện có)</th><th>AA (Mức dễ bị tổn thương)</th><th>AC (Rủi ro còn lại)</th><th>Đồng thuận</th></tr>' +
    (ds.length ? ds.map(function (x) {
      return '<tr style="cursor:pointer" data-ct="' + x.id + '"><td><b style="color:var(--pri)">' + x.id + '</b><div class="muted small">' + esc(x.nhom) + '</div></td><td style="min-width:260px">' + esc(x.C) + (x.apDung !== 'Có' ? ' <span class="tag na">' + esc(x.apDung) + '</span>' : '') + '</td>' +
        '<td>' + x.soPhieu + (x.soKad ? '<div class="small muted">' + x.soKad + ' không áp dụng</div>' : '') + (x.soCdcc ? '<div class="small muted">' + x.soCdcc + ' chưa đủ căn cứ</div>' : '') + (x.soNhap ? '<div class="small muted">' + x.soNhap + ' nháp</div>' : '') + '</td>' +
        '<td>' + lv(x.J, '—') + '<div style="margin-top:6px">' + distBar(x.pbJ) + '</div></td><td>' + lv(x.O, '—') + '<div style="margin-top:6px">' + distBar(x.pbO) + '</div></td><td>' + lv(x.Q, '—') + '</td>' +
        '<td>' + lv(x.AA, '—') + '<div style="margin-top:6px">' + distBar(x.pbAA) + '</div></td><td>' + lv(x.AC, '—') + (x.AD ? '<div class="small muted" style="margin-top:4px">AD đề xuất: ' + esc(x.AD) + '</div>' : '') + '</td>' +
        '<td>' + (!x.soPhieu ? '<span class="tag">Chưa có phiếu</span>' : (x.soNgoaiLe ? '<span class="tag draft" title="Phiếu có lệch giữa ô căn cứ và mức đã chọn">' + x.soNgoaiLe + ' phiếu ngoại lệ</span> ' : '') + (x.canThaoLuan ? '<span class="tag na">Cần thảo luận</span>' : '<span class="tag ok">Đồng thuận</span>') + '<div class="small muted" style="margin-top:6px;white-space:nowrap">Cùng mức: J ' + x.tlJ + '% · O ' + x.tlO + '% · AA ' + x.tlAA + '%</div>') + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="empty">Không có kịch bản phù hợp.</td></tr>') + '</table></div><p class="muted small">Chạm vào một dòng để xem ý kiến từng thành viên. Mức có đánh dấu "Cần thảo luận" là mức trung vị đề xuất.</p>';
  $$('[data-ct]').forEach(function (r) { r.onclick = function () { chiTiet(r.dataset.ct); }; });
}
function chiTiet(id) {
  var k = S.kb.filter(function (x) { return x.id === id; })[0];
  busy(true);
  call('chiTietKichBan', { id: id }).then(function (ds) {
    modal('<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h3>' + esc(id) + ' – ý kiến từng thành viên</h3><p class="muted small" style="margin:0 0 12px">' + esc(k.C) + '</p></div><button class="btn btn-ghost btn-sm" data-close>Đóng</button></div>' +
      (ds.length ? '<div class="tbl-wrap"><table class="tbl"><tr><th>Thành viên</th><th>Trạng thái</th><th>F (Điểm ý định)</th><th>H (Điểm năng lực)</th><th>J (Mức khả năng xảy ra)</th><th>O (Mức hậu quả)</th><th>Q (Rủi ro hiện có)</th><th>AA (Mức dễ bị tổn thương)</th><th>AC (Rủi ro còn lại)</th><th>AD (Điều chỉnh)</th><th>AH (Ghi chú, căn cứ)</th></tr>' +
        ds.map(function (d) {
          return '<tr><td><b>' + esc(d.hoTen) + '</b><div class="small muted">' + esc(d.capNhat) + '</div></td><td>' + (d.trangThai === 'Hoàn thành' ? '<span class="tag ok">Hoàn thành</span>' : '<span class="tag draft">Nháp</span>') + (d.ttdb ? '<div><span class="tag na">' + esc(d.ttdb) + '</span></div>' : '') + '</td><td>' + esc(d.F) + '</td><td>' + esc(d.H) + '</td><td>' + lv(d.J, '—') + '</td><td>' + lv(d.O, '—') + '</td><td>' + lv(d.Q, '—') + '</td><td>' + lv(d.AA, '—') + '</td><td>' + lv(d.AC, '—') + '</td><td>' + (d.AD ? lv(d.AD) : '') + '</td><td style="min-width:220px" class="small">' + (d.ngoaiLe && d.ngoaiLe.length ? '<div style="color:#b45309;margin-bottom:6px"><b>Ngoại lệ căn cứ:</b><br>' + d.ngoaiLe.map(esc).join('<br>') + '</div>' : '') + nl(d.AH) + '</td></tr>';
        }).join('') + '</table></div>' : '<div class="empty">Chưa có thành viên nào chấm kịch bản này.</div>'), true);
  }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); });
}
function xuat(taiXuong) {
  busy(true);
  call('xuatTongHop', { taiXuong: taiXuong }).then(function (r) {
    if (taiXuong && r.xlsx) {
      var bin = atob(r.xlsx), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([arr], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = r.ten + '.xlsx';
      document.body.appendChild(a); a.click(); a.remove();
    }
    modal('<h3>Đã tạo file tổng hợp</h3><p class="muted">' + esc(r.ten) + (taiXuong ? (r.xlsx ? ' – file Excel đang được tải xuống.' : ' – không tải được bản Excel, hãy mở Google Sheet và chọn Tệp → Tải xuống → Microsoft Excel.') : '') + '</p>' +
      '<p class="small muted">Bản Google Sheet được lưu trong Google Drive của tài khoản triển khai ứng dụng (cùng thư mục với Sheet dữ liệu).</p>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn btn-ghost" href="' + esc(r.url) + '" target="_blank" rel="noopener">Mở Google Sheet</a><button class="btn btn-pri" data-close>Đóng</button></div>');
  }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); });
}

VIEWS.adCaiDat = function () {
  $('#main').innerHTML = '<div class="page-h"><div><h1>Cài đặt đợt đánh giá</h1><p>Thông tin hiển thị trên ứng dụng và file tổng hợp</p></div></div>' +
    '<div class="card" style="max-width:640px"><div class="field"><label>Tên đơn vị, cảng hàng không</label><input class="input" id="cTen" value="' + esc(S.ch.tenDonVi) + '"></div>' +
    '<div class="field"><label>Tên đợt đánh giá</label><input class="input" id="cKy" value="' + esc(S.ch.kyDanhGia) + '"></div>' +
    '<div class="field"><label>Hạn hoàn thành phiếu (ví dụ 20/12/2026)</label><input class="input" id="cHan" value="' + esc(S.ch.hanHoanThanh) + '"></div>' +
    '<button class="btn btn-pri" id="bCH">Lưu cài đặt</button></div>' +
    '<div class="card" style="max-width:640px;margin-top:16px"><h3 style="margin:0 0 6px">Dữ liệu nền trong Google Sheet</h3><p class="muted small">Kịch bản (KichBan), trường phiếu (TruongPhieu), mức chọn (MucChon), ma trận (MaTran), nguyên tắc xếp hạng (ThangDanhGia), phân công (PhanCong), hướng dẫn (HuongDan) đều đọc từ Google Sheet và được lưu đệm 10 phút. Sau khi sửa Sheet, bấm nút dưới để áp dụng ngay (giữ nguyên cột ID (Mã kịch bản)).</p><button class="btn btn-ghost" id="bLamMoi">Làm mới dữ liệu nền</button></div>';
  $('#bLamMoi').onclick = function () { busy(true); call('lamMoiDuLieu').then(function () { toast('Đã làm mới. Đang tải lại…'); setTimeout(function () { location.reload(); }, 600); }).catch(function (e) { toast(e.message, true); busy(false); }); };
  $('#bCH').onclick = function () {
    busy(true); call('luuCauHinh', { tenDonVi: $('#cTen').value, kyDanhGia: $('#cKy').value, hanHoanThanh: $('#cHan').value })
      .then(function (c) { S.ch = c; veNav(); $('#topDonVi').textContent = c.tenDonVi; toast('Đã lưu cài đặt.'); }).catch(function (e) { toast(e.message, true); }).then(function () { busy(false); });
  };
};

/* ====================== CHẠY ====================== */
batDau();
/* Vá giao diện khi trình duyệt còn giữ bản index.html cũ trong bộ nhớ đệm */
(function () {
  $$('.login-hero .small').forEach(function (e) { if (/hạn chế/i.test(e.textContent)) e.textContent = 'Tài liệu sử dụng nội bộ cho Hội đồng.'; });
  if (!document.getElementById('btnCaiApp')) {
    var bl = document.getElementById('btnLogin');
    if (bl) bl.insertAdjacentHTML('afterend', '<button class="btn btn-ghost btn-block" type="button" id="btnCaiApp" style="margin-top:12px;white-space:normal;height:auto">📲 Cài ứng dụng lên màn hình chính</button>');
  }
})();

/* ====================== XEM / ẨN MẬT KHẨU ====================== */
function ganMatKhau(root) {
  (root || document).querySelectorAll('input[type="password"]:not([data-pw])').forEach(function (inp) {
    inp.setAttribute('data-pw', '1');
    var w = document.createElement('div'); w.className = 'pw-wrap';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye'; b.title = 'Hiện mật khẩu'; b.setAttribute('aria-label', b.title);
    b.innerHTML = ic('eye', 20); w.appendChild(b);
    b.onclick = function () {
      var an = inp.type === 'password'; inp.type = an ? 'text' : 'password';
      b.innerHTML = ic(an ? 'eyeOff' : 'eye', 20); b.title = an ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'; b.setAttribute('aria-label', b.title);
      inp.focus();
    };
  });
}
new MutationObserver(function () { ganMatKhau(); }).observe(document.body, { childList: true, subtree: true });
ganMatKhau();

/* ====================== CÀI LÊN MÀN HÌNH CHÍNH ====================== */
var nhacCai = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); nhacCai = e; var b = document.getElementById('bCaiNgay'); if (b) b.classList.remove('hidden'); });
window.addEventListener('appinstalled', function () { nhacCai = null; toast('Đã cài ứng dụng lên màn hình chính.'); });
function laIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function daCai() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function htmlCaiApp() {
  var ios = laIOS(), url = location.href.split('#')[0].split('?')[0];
  var buoc = function (arr) { return '<ol class="steps">' + arr.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; };
  var hIOS = buoc([
    'Mở địa chỉ ứng dụng bằng trình duyệt <b>Safari</b>.',
    'Bấm nút <b>Chia sẻ</b> <span class="kbd">⬆︎</span> (ô vuông có mũi tên đi lên) ở thanh dưới cùng. Trên iPad, nút này ở góc trên bên phải.',
    'Kéo danh sách xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).',
    'Giữ tên <b>ĐGRR ANHK</b>, bấm <b>Thêm</b> ở góc trên bên phải.',
    'Biểu tượng chiếc khiên xanh xuất hiện trên màn hình chính. Từ nay mở ứng dụng từ biểu tượng này.'
  ]) + '<p class="muted small">Từ iOS 16.4, Chrome và Edge trên iPhone cũng có mục <b>Thêm vào MH chính</b> trong nút Chia sẻ.</p>';
  var hAnd = '<button class="btn btn-pri hidden" id="bCaiNgay" type="button" style="margin-bottom:12px">' + ic('dl', 18) + ' Cài ngay</button>' + buoc([
    'Mở địa chỉ ứng dụng bằng trình duyệt <b>Chrome</b>.',
    'Nếu thấy nút <b>Cài ngay</b> ở trên hoặc thông báo <b>Cài đặt ứng dụng</b> ở cuối màn hình, bấm vào đó.',
    'Nếu không thấy: bấm nút <b>⋮</b> (ba chấm) ở góc trên bên phải, chọn <b>Thêm vào màn hình chính</b> hoặc <b>Cài đặt ứng dụng</b>.',
    'Bấm <b>Cài đặt</b> (hoặc <b>Thêm</b>) để xác nhận.',
    'Biểu tượng chiếc khiên xanh xuất hiện trên màn hình chính và trong danh sách ứng dụng.'
  ]) + '<p class="muted small">Samsung Internet: bấm <b>≡</b>, chọn <b>Thêm trang vào</b>, rồi <b>Màn hình chờ</b>. Cốc Cốc: bấm <b>⋮</b>, chọn <b>Thêm vào màn hình chính</b>.</p>';
  return '<div class="install">' +
    (daCai() ? '<div class="alert alert-ok">Bạn đang mở ứng dụng từ biểu tượng trên màn hình chính, nghĩa là đã cài xong.</div>' : '') +
    '<p class="muted">Cài ứng dụng để mở nhanh như ứng dụng thật, không cần nhớ địa chỉ, không tốn dung lượng và không cần kho ứng dụng.</p>' +
    '<div class="field"><label>Địa chỉ ứng dụng</label><div class="pw-wrap"><input class="input" readonly value="' + esc(url) + '" id="caiUrl"><button class="pw-eye" type="button" id="bCopyUrl" title="Sao chép địa chỉ">' + ic('file', 18) + '</button></div></div>' +
    '<div class="os-tabs" id="caiSeg"><button type="button" data-os="ios"' + (ios ? ' class="on"' : '') + '>iPhone / iPad (iOS)</button><button type="button" data-os="and"' + (ios ? '' : ' class="on"') + '>Android</button></div>' +
    '<div data-os-p="ios"' + (ios ? '' : ' class="hidden"') + '>' + hIOS + '</div>' +
    '<div data-os-p="and"' + (ios ? ' class="hidden"' : '') + '>' + hAnd + '</div></div>';
}
function ganCaiApp(root) {
  var q = function (s) { return root.querySelector(s); }, qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  qa('#caiSeg button').forEach(function (b) {
    b.onclick = function () {
      qa('#caiSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
      qa('[data-os-p]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-os-p') !== b.dataset.os); });
    };
  });
  var bc = q('#bCaiNgay');
  if (bc) { if (nhacCai) bc.classList.remove('hidden'); bc.onclick = function () { if (!nhacCai) return; nhacCai.prompt(); nhacCai.userChoice.then(function () { nhacCai = null; bc.classList.add('hidden'); }); }; }
  var cp = q('#bCopyUrl');
  if (cp) cp.onclick = function () {
    var i = q('#caiUrl'); i.select();
    (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).catch(function () { document.execCommand('copy'); }).then(function () { toast('Đã sao chép địa chỉ.'); });
  };
}
VIEWS.caiUngDung = function () {
  var m = document.getElementById('main');
  m.innerHTML = '<div class="page-h"><div><h1>Cài lên màn hình chính</h1><p>Thêm biểu tượng ứng dụng vào điện thoại iPhone và Android.</p></div></div><div class="card" style="max-width:720px">' + htmlCaiApp() + '</div>';
  ganCaiApp(m);
};
document.addEventListener('click', function (e) {
  if (!e.target.closest('#btnCaiApp')) return;
  var m = modal('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>Cài lên màn hình chính</h3><button class="btn btn-ghost" data-close type="button">Đóng</button></div>' + htmlCaiApp());
  ganCaiApp(m);
});

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
})();
