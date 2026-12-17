/**
 * MÁY CHỦ API – ỨNG DỤNG ĐÁNH GIÁ RỦI RO AN NINH HÀNG KHÔNG (ĐGRR ANHK)
 * Google Sheets + Apps Script. Giao diện nằm ở GitHub Pages và gọi API này qua URL /exec.
 *
 * Toàn bộ dữ liệu nằm trong Google Sheet (không có dữ liệu nghiệp vụ hay mật khẩu trong mã):
 *   CauHinh, KichBan, TruongPhieu, MucChon, MaTran, ThangDanhGia, PhanCong, HuongDan  – dữ liệu nền
 *   ThanhVien (mật khẩu băm có muối), DanhGia (phiếu), NhatKy                             – dữ liệu phát sinh
 * Chỉ phiên đăng nhập và bộ đếm đăng nhập sai nằm tạm trong bộ nhớ đệm (CacheService).
 */

var CFG = { PHIEN_GIAY: 6 * 3600, VONG_BAM: 300, SAI_TOI_DA: 5, KHOA_GIAY: 600, CACHE_GIAY: 600 };

// Cột lưu phiếu, theo cấu trúc công cụ A08 (cấu trúc, không phải dữ liệu)
var COT = ['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'AA', 'AC', 'AD', 'AE', 'AF', 'AG', 'AH'];
var DG_DAU = 6; // số cột trước cột E trong sheet DanhGia
var HEAD = {
  DanhGia: ['Khóa (Tài khoản|Kịch bản)', 'Tài khoản (Tên đăng nhập)', 'Họ tên (Thành viên Hội đồng)', 'Kịch bản (Mã ID)',
    'Trạng thái (Nháp / Hoàn thành)', 'Tình trạng đặc biệt (Không áp dụng / Chưa đủ căn cứ)'].concat(COT.map(function (c) { return c; })).concat(['Cập nhật (Thời điểm lưu)']),
  ThanhVien: ['Tài khoản (Tên đăng nhập)', 'Họ tên (Thành viên Hội đồng)', 'Chức vụ, đơn vị (Nơi công tác)', 'Đơn vị chuyên môn (Theo sheet PhanCong)',
    'Vai trò (admin / member)', 'Muối (Dùng để băm mật khẩu)', 'Băm mật khẩu (SHA-256)', 'Kích hoạt (TRUE = được đăng nhập)', 'Ngày tạo (Thời điểm)', 'Đăng nhập gần nhất (Thời điểm)', 'Phải đổi mật khẩu (TRUE = bắt buộc đổi khi đăng nhập)'],
  NhatKy: ['Thời điểm (Ngày giờ)', 'Tài khoản (Người thực hiện)', 'Hành động (Nội dung)']
};
var TT_DB = ['Không áp dụng', 'Chưa đủ căn cứ'];
// Ngày cuối cùng được dùng ứng dụng (hết ngày này, giờ Việt Nam, ứng dụng tự ngắt). Sửa tại sheet CauHinh, khóa NGAY_KET_THUC.
var NGAY_KET_THUC_MAC_DINH = '25/12/2026';
// Ngưỡng thống nhất do Hội đồng chọn (17/12/2026): từ 2/3 thành viên cùng mức. Sửa ở sheet CauHinh, khóa TY_LE_THONG_NHAT (để trống ô giá trị = quy tắc 1 mức).
var TY_LE_MAC_DINH = '2/3';
// Mức bắt buộc mặc định của từng trường (sửa được ở sheet TruongPhieu, cột "Mức bắt buộc"). Hội đồng chọn 17/12/2026:
//  Bắt buộc        : thành viên phải chọn khi bấm "Hoàn thành": 3 quyết định J (Mức khả năng xảy ra), O (Mức hậu quả), AA (Mức độ dễ bị tổn thương)
//                    và các ô chọn mức làm căn cứ: I (Nguồn thông tin chính), K–N (từng loại hậu quả), R, S, U, V, W, Z (biện pháp, người nội bộ).
//  Thư ký biên tập : ô nhập chữ; thành viên ghi nếu có (không bắt buộc), thư ký biên tập theo kết luận của Hội đồng.
//  Không bắt buộc  : F, H (điểm tham khảo, chỉ dùng cho thang có trọng số).
//  AH (Ghi chú, căn cứ) bắt buộc khi phiếu "Không áp dụng", "Chưa đủ căn cứ" hoặc có điều chỉnh AD.
var BAT_BUOC_MAC_DINH = { J: 1, O: 1, AA: 1, I: 1, K: 1, L: 1, M: 1, N: 1, R: 1, S: 1, U: 1, V: 1, W: 1, Z: 1, E: 2, G: 2, T: 2, X: 2, Y: 2, AD: 2, AE: 2, AF: 2, AG: 2, AH: 2 };
function mucBatBuoc_(col, v) {
  v = str_(v).trim().toLowerCase();
  if (/^bắt buộc/.test(v)) return 'Bắt buộc';
  if (/sau|thư ký/.test(v)) return 'Thư ký biên tập';
  if (/^không/.test(v)) return 'Không bắt buộc';
  return BAT_BUOC_MAC_DINH[col] === 1 ? 'Bắt buộc' : BAT_BUOC_MAC_DINH[col] === 2 ? 'Thư ký biên tập' : 'Không bắt buộc';
}

/* ============================ CỔNG VÀO ============================ */
function doGet(e) {
  if (e && e.parameter && e.parameter.a === 'trangThai') return json_(xuLy_('trangThai', null, {}));
  return json_({ ok: true, data: { ten: 'API ĐGRR ANHK', phienBan: 2 } });
}
function doPost(e) {
  var b = {};
  try { b = JSON.parse(e.postData.contents || '{}'); } catch (x) { return json_({ ok: false, loi: 'Yêu cầu không hợp lệ.' }); }
  return json_(xuLy_(b.a, b.t, b.p || {}));
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function xuLy_(a, token, p) {
  try {
    if (a === 'trangThai') return ok_(trangThai_());
    var hh = hetHan_();
    if (hh) return { ok: false, hetHan: true, loi: 'Ứng dụng đã hết thời gian sử dụng (đến hết ngày ' + hh + '). Kết quả đánh giá vẫn được lưu trong Google Sheet.' };
    if (a === 'dangNhap') return ok_(dangNhap_(p.u, p.p));
    var s = phien_(token);
    if (!s) return { ok: false, hetPhien: true, loi: 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.' };
    if (s.doiMK && ['dangXuat', 'khoiDong', 'doiMatKhau'].indexOf(a) < 0) return { ok: false, doiMK: true, loi: 'Bạn cần đổi mật khẩu lần đầu trước khi sử dụng ứng dụng.' };
    var M = {
      dangXuat: function () { CacheService.getScriptCache().remove('tok_' + token); return true; },
      khoiDong: function () { return khoiDong_(s); },
      huongDan: function () { return dsHuongDan_(); },
      layPhieu: function () { return layPhieu_(s.u, p.id); },
      luuPhieu: function () { return luuPhieu_(s, p); },
      doiMatKhau: function () { return doiMatKhau_(s, p.cu, p.moi, token); }
    };
    var AD = {
      dsThanhVien: function () { return dsThanhVien_(); },
      taoThanhVien: function () { return taoThanhVien_(p); },
      suaThanhVien: function () { return suaThanhVien_(p); },
      datLaiMatKhau: function () { return datLaiMatKhau_(p.u, p.p); },
      xoaThanhVien: function () { return xoaThanhVien_(p.u); },
      tongHop: function () { return tongHop_(); },
      chiTietKichBan: function () { return chiTietKichBan_(p.id); },
      xuatTongHop: function () { return xuatTongHop_(p.taiXuong); },
      luuCauHinh: function () { return luuCauHinh_(p); },
      lamMoiDuLieu: function () { xoaCache_(); ghiNhatKy_(s.u, 'Làm mới dữ liệu nền'); return true; }
    };
    if (M[a]) return ok_(M[a]());
    if (AD[a]) { if (s.role !== 'admin') throw new Error('Chỉ quản trị viên được thực hiện thao tác này.'); return ok_(AD[a]()); }
    throw new Error('Thao tác không hợp lệ.');
  } catch (e) { return { ok: false, loi: e.message || String(e) }; }
}
function ok_(d) { return { ok: true, data: d }; }

/* ============================ MENU TRONG GOOGLE SHEET ============================ */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('⚙ Ứng dụng ĐGRR')
    .addItem('Đặt / đổi mật khẩu quản trị (admin)', 'menuMatKhauAdmin')
    .addItem('Làm mới dữ liệu nền (sau khi sửa sheet)', 'menuLamMoi')
    .addItem('Kiểm tra cấu trúc dữ liệu', 'menuKiemTra')
    .addToUi();
}
function menuMatKhauAdmin() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Mật khẩu quản trị', 'Nhập mật khẩu mới cho tài khoản "admin" (ít nhất 8 ký tự):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var pw = r.getResponseText();
  if (!pw || pw.length < 8) return ui.alert('Mật khẩu phải có ít nhất 8 ký tự.');
  var tv = timTV_('admin'), salt = muoi_(), sh = sh_('ThanhVien');
  if (tv) sh.getRange(tv.dong, 5, 1, 4).setValues([['admin', salt, bam_(salt, pw), true]]);
  else sh.appendRow(['admin', 'Quản trị viên', 'Thư ký Hội đồng', '', 'admin', salt, bam_(salt, pw), true, new Date(), '']);
  ghiNhatKy_('admin', 'Đặt mật khẩu quản trị từ menu Google Sheet');
  ui.alert('Đã lưu mật khẩu quản trị (dạng băm) vào sheet ThanhVien.');
}
function menuLamMoi() { xoaCache_(); SpreadsheetApp.getUi().alert('Đã làm mới. Ứng dụng sẽ đọc lại dữ liệu nền từ các sheet.'); }
function menuKiemTra() {
  var thieu = ['CauHinh', 'KichBan', 'TruongPhieu', 'MucChon', 'MaTran', 'ThangDanhGia', 'PhanCong', 'HuongDan'].filter(function (n) { return !ss_().getSheetByName(n); });
  ['ThanhVien', 'DanhGia', 'NhatKy'].forEach(sh_);
  SpreadsheetApp.getUi().alert(thieu.length ? 'Thiếu sheet: ' + thieu.join(', ') : 'Đủ cấu trúc. Số kịch bản: ' + nen_().kb.length + '. Có tài khoản admin: ' + (timTV_('admin') ? 'có' : 'CHƯA'));
}

/* ============================ SHEET ============================ */
var _ss;
function ss_() { return _ss || (_ss = SpreadsheetApp.getActiveSpreadsheet()); }
function sh_(name) {
  var s = ss_().getSheetByName(name);
  if (s) return s;
  if (!HEAD[name]) throw new Error('Thiếu sheet "' + name + '" trong Google Sheet dữ liệu.');
  s = ss_().insertSheet(name);
  s.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold').setBackground('#1d4ed8').setFontColor('#fff').setWrap(true);
  s.setFrozenRows(1);
  return s;
}
function rows_(name) {
  var s = ss_().getSheetByName(name);
  if (!s || s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).getValues();
}
function ghiNhatKy_(u, hd) { try { sh_('NhatKy').appendRow([new Date(), u, hd]); } catch (e) { } }
function fmt_(d) { return d ? Utilities.formatDate(new Date(d), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') : ''; }
function str_(v) { return v === null || v === undefined ? '' : String(v); }

/* -------- Dữ liệu nền (đọc 1 lần, lưu đệm 10 phút) -------- */
var _nen;
function nen_() {
  if (_nen) return _nen;
  var c = CacheService.getScriptCache(), k = c.get('nen_k'), v = k && c.getAll(JSON.parse(k));
  if (v) { var keys = JSON.parse(k), s = keys.map(function (x) { return v[x] || ''; }).join(''); if (s) { try { return (_nen = JSON.parse(s)); } catch (e) { } } }
  var cau = {}, cauGoc = {}; rows_('CauHinh').forEach(function (r) { if (r[0]) { cau[str_(r[0])] = str_(r[1]); cauGoc[str_(r[0])] = r[1]; } });
  var kb = rows_('KichBan').filter(function (r) { return r[0]; }).map(function (r) {
    return { id: str_(r[0]), nhom: str_(r[2]), viTri: str_(r[3]), C: str_(r[4]), D: str_(r[5]), ghiChu: str_(r[6]),
      goiY: { kn: str_(r[7]), hq: str_(r[8]), bp: str_(r[9]), dy: str_(r[10]), bs: str_(r[11]) }, apDung: str_(r[12]) || 'Có', lyDo: str_(r[13]) };
  });
  var opt = {}; rows_('MucChon').forEach(function (r) { if (!r[0]) return; (opt[str_(r[0])] = opt[str_(r[0])] || []).push({ v: str_(r[1]), mt: str_(r[2]) }); });
  var secs = [], bySec = {};
  rows_('TruongPhieu').forEach(function (r) {
    if (!r[2]) return;
    var t = str_(r[0]);
    if (!bySec[t]) { bySec[t] = { tieuDe: t, goiYKey: str_(r[1]), fields: [] }; secs.push(bySec[t]); }
    bySec[t].fields.push({ col: str_(r[2]), nhan: str_(r[3]), ngan: str_(r[4]) || str_(r[3]), loai: str_(r[5]), quyetDinh: r[6] === true || r[6] === 'TRUE', goiY: str_(r[7]), batBuoc: mucBatBuoc_(str_(r[2]), r[8]), opts: opt[str_(r[2])] || [] });
  });
  var mt = rows_('MaTran'), head = ss_().getSheetByName('MaTran').getRange(1, 2, 1, 5).getValues()[0].map(str_);
  var maTran = {}; mt.forEach(function (r) { if (r[0]) maTran[str_(r[0])] = r.slice(1, 6).map(str_); });
  var thang = rows_('ThangDanhGia').filter(function (r) { return r[0]; }).map(function (r) { return { muc: str_(r[0]), nguyenTac: str_(r[1]), mau: str_(r[2]) }; });
  var pc = rows_('PhanCong').filter(function (r) { return r[0]; }).map(function (r) {
    return { donVi: str_(r[0]), cot: str_(r[1]).split(/[,;\s]+/).filter(String), phamVi: str_(r[2]), noiDung: str_(r[3]) };
  });
  _nen = { cauHinh: { tenDonVi: cau.TEN_DON_VI || '', kyDanhGia: cau.KY_DANH_GIA || '', hanHoanThanh: cau.HAN_HOAN_THANH || '', ngayKetThuc: ngayKT_(cauGoc.NGAY_KET_THUC), tyLeThongNhat: tyLe_('TY_LE_THONG_NHAT' in cauGoc ? cauGoc.TY_LE_THONG_NHAT : TY_LE_MAC_DINH) },
    kb: kb, sections: secs, muc: head, maTran: maTran, thang: thang, phanCong: pc };
  try { // lưu đệm theo khối 90 KB
    var s2 = JSON.stringify(_nen), parts = {}, ks = [];
    for (var i = 0; i * 90000 < s2.length; i++) { parts['nen_' + i] = s2.substr(i * 90000, 90000); ks.push('nen_' + i); }
    parts.nen_k = JSON.stringify(ks); c.putAll(parts, CFG.CACHE_GIAY);
  } catch (e) { }
  return _nen;
}
/** Chuẩn hóa ngày kết thúc thành dd/mm/yyyy (nhận chuỗi dd/mm/yyyy hoặc ô kiểu Ngày). */
function ngayKT_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, CFG.TZ || 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  var m = str_(v).trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
  return m ? ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[3] : NGAY_KET_THUC_MAC_DINH;
}
/** Ngưỡng tỷ lệ thống nhất (%), 0 = dùng quy tắc 1 mức. Nhận 67, "67%", 0.67, "2/3". */
function tyLe_(v) {
  var s = str_(v).trim().replace('%', '').replace(',', '.'); if (!s) return 0;
  var m = s.match(/^(\d+)\s*\/\s*(\d+)$/), n = m ? 100 * m[1] / m[2] : Number(s);
  if (!(n > 0)) return 0; if (n <= 1) n *= 100; return Math.min(100, Math.round(n * 10) / 10);
}
/** Thời điểm ngắt (ms): 00:00 ngày hôm sau, giờ Việt Nam (UTC+7). */
function mocNgat_(d) { var m = d.split('/'); return Date.UTC(+m[2], +m[1] - 1, +m[0] + 1) - 7 * 3600000; }
/** Trả về ngày kết thúc nếu đã hết hạn, ngược lại ''. */
function hetHan_() { var d = nen_().cauHinh.ngayKetThuc || NGAY_KET_THUC_MAC_DINH; return Date.now() >= mocNgat_(d) ? d : ''; }

function xoaCache_() { var c = CacheService.getScriptCache(), k = c.get('nen_k'); if (k) c.removeAll(JSON.parse(k)); c.remove('nen_k'); _nen = null; }
function traMT_(d, c) { var N = nen_(), r = N.maTran[d], i = N.muc.indexOf(c); return r && i >= 0 ? r[i] : ''; }

function dsHuongDan_() {
  return rows_('HuongDan').filter(function (r) { return r[1]; }).map(function (r) { return { tieuDe: noiBo_(str_(r[1])), noiDung: noiBo_(str_(r[2])), loai: str_(r[3]) || 'Trích theo cột' }; });
}
/** Thay cách gọi "tài liệu (ANHK) hạn chế" bằng cụm từ thống nhất của ứng dụng. */
function noiBo_(s) {
  return s.replace(/\(\s*tài liệu (ANHK )?hạn chế\s*\)/gi, '(tài liệu sử dụng nội bộ cho Hội đồng)').replace(/tài liệu (ANHK )?hạn chế/gi, 'tài liệu sử dụng nội bộ cho Hội đồng');
}

/* ============================ XÁC THỰC ============================ */
function bam_(salt, pw) {
  var v = salt + '|' + pw;
  for (var i = 0; i < CFG.VONG_BAM; i++) v = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, v + salt, Utilities.Charset.UTF_8));
  return v;
}
/** Mật khẩu lần đầu chung cho tài khoản mới, đặt ở sheet CauHinh (khóa MAT_KHAU_LAN_DAU). Không gửi ra giao diện thành viên. */
function mkLanDau_() { var v = ''; rows_('CauHinh').forEach(function (r) { if (str_(r[0]).trim() === 'MAT_KHAU_LAN_DAU') v = str_(r[1]).trim(); }); return v.length >= 8 ? v : ''; }
function muoi_() { return Utilities.getUuid().replace(/-/g, ''); }
function docTV_() {
  return rows_('ThanhVien').map(function (r, i) {
    return { dong: i + 2, u: str_(r[0]).toLowerCase().trim(), hoTen: str_(r[1]), donVi: str_(r[2]), chuyenMon: str_(r[3]), role: str_(r[4]) === 'admin' ? 'admin' : 'member',
      muoi: str_(r[5]), bam: str_(r[6]), kichHoat: r[7] === true || r[7] === 'TRUE', ngayTao: r[8], lanCuoi: r[9], doiMK: r[10] === true || r[10] === 'TRUE' };
  }).filter(function (x) { return x.u; });
}
function timTV_(u) { u = str_(u).toLowerCase().trim(); return docTV_().filter(function (x) { return x.u === u; })[0] || null; }

function trangThai_() {
  var N = nen_(), nh = {};
  N.kb.forEach(function (k) { nh[k.nhom] = 1; });
  return { cauHinh: N.cauHinh, soKichBan: N.kb.length, soNhom: Object.keys(nh).length, coAdmin: !!timTV_('admin'), hetHan: !!hetHan_(), ngayKetThuc: N.cauHinh.ngayKetThuc, mocNgat: mocNgat_(N.cauHinh.ngayKetThuc) };
}
function dangNhap_(u, p) {
  u = str_(u).trim().toLowerCase(); p = str_(p);
  if (!u || !p) throw new Error('Nhập tên đăng nhập và mật khẩu.');
  var c = CacheService.getScriptCache(), kSai = 'sai_' + u, n = Number(c.get(kSai) || 0);
  if (n >= CFG.SAI_TOI_DA) throw new Error('Nhập sai quá ' + CFG.SAI_TOI_DA + ' lần. Vui lòng thử lại sau 10 phút.');
  var tv = timTV_(u);
  if (tv && !tv.kichHoat) throw new Error('Tài khoản đang bị khóa. Liên hệ quản trị viên.');
  if (!tv || !tv.bam || bam_(tv.muoi, p) !== tv.bam) { c.put(kSai, String(n + 1), CFG.KHOA_GIAY); throw new Error('Tên đăng nhập hoặc mật khẩu không đúng.'); }
  c.remove(kSai);
  sh_('ThanhVien').getRange(tv.dong, 10).setValue(new Date());
  var token = Utilities.getUuid() + muoi_().slice(0, 12);
  var s = { u: tv.u, role: tv.role, hoTen: tv.hoTen, donVi: tv.donVi, chuyenMon: tv.chuyenMon, doiMK: tv.doiMK && tv.role !== 'admin' };
  c.put('tok_' + token, JSON.stringify(s), CFG.PHIEN_GIAY);
  ghiNhatKy_(u, 'Đăng nhập');
  return { token: token, user: s };
}
function phien_(token) {
  if (!token) return null;
  var c = CacheService.getScriptCache(), v = c.get('tok_' + token);
  if (!v) return null;
  c.put('tok_' + token, v, CFG.PHIEN_GIAY);
  return JSON.parse(v);
}
function doiMatKhau_(s, cu, moi, token) {
  if (!moi || str_(moi).length < 8) throw new Error('Mật khẩu mới phải có ít nhất 8 ký tự.');
  if (str_(moi) === str_(cu) || (mkLanDau_() && str_(moi) === mkLanDau_())) throw new Error('Mật khẩu mới phải khác mật khẩu hiện tại và mật khẩu lần đầu.');
  var tv = timTV_(s.u);
  if (!tv || bam_(tv.muoi, cu) !== tv.bam) throw new Error('Mật khẩu hiện tại không đúng.');
  var salt = muoi_();
  var sh = sh_('ThanhVien'); sh.getRange(tv.dong, 6, 1, 2).setValues([[salt, bam_(salt, moi)]]);
  if (tv.doiMK) sh.getRange(tv.dong, 11).setValue(false);
  if (token && s.doiMK) { s.doiMK = false; CacheService.getScriptCache().put('tok_' + token, JSON.stringify(s), CFG.PHIEN_GIAY); }
  ghiNhatKy_(s.u, 'Đổi mật khẩu');
  return true;
}

/* ============================ THÀNH VIÊN ============================ */
function dsThanhVien_() {
  var dem = {}, tong = nen_().kb.length;
  docDG_().forEach(function (d) { var o = dem[d.u] = dem[d.u] || { ht: 0, nhap: 0 }; if (d.trangThai === 'Hoàn thành') o.ht++; else o.nhap++; });
  return docTV_().filter(function (t) { return t.role !== 'admin'; }).map(function (t) {
    var o = dem[t.u] || { ht: 0, nhap: 0 };
    return { u: t.u, hoTen: t.hoTen, donVi: t.donVi, chuyenMon: t.chuyenMon, kichHoat: t.kichHoat, ngayTao: fmt_(t.ngayTao), lanCuoi: t.lanCuoi ? fmt_(t.lanCuoi) : 'Chưa đăng nhập', hoanThanh: o.ht, nhap: o.nhap, tong: tong };
  });
}
function taoThanhVien_(d) {
  var u = str_(d.u).trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(u)) throw new Error('Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu chấm, gạch ngang, gạch dưới.');
  if (u === 'admin') throw new Error('Không dùng tên "admin" cho thành viên.');
  if (!str_(d.hoTen).trim()) throw new Error('Nhập họ tên thành viên.');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (timTV_(u)) throw new Error('Tên đăng nhập "' + u + '" đã tồn tại.');
    var pw = str_(d.p).length >= 8 ? str_(d.p) : (mkLanDau_() || taoMK_()), salt = muoi_(), sh = sh_('ThanhVien');
    if (!sh.getRange(1, 11).getValue()) sh.getRange(1, 11).setValue(HEAD.ThanhVien[10]);
    sh.appendRow([u, str_(d.hoTen).slice(0, 120), str_(d.donVi).slice(0, 200), str_(d.chuyenMon).slice(0, 200), 'member', salt, bam_(salt, pw), true, new Date(), '', true]);
    ghiNhatKy_('admin', 'Tạo tài khoản ' + u);
    return { u: u, p: pw, hoTen: d.hoTen };
  } finally { lock.releaseLock(); }
}
function suaThanhVien_(d) {
  var tv = timTV_(d.u); if (!tv || tv.role === 'admin') throw new Error('Không tìm thấy tài khoản.');
  var sh = sh_('ThanhVien');
  if (d.hoTen !== undefined) sh.getRange(tv.dong, 2).setValue(str_(d.hoTen).slice(0, 120));
  if (d.donVi !== undefined) sh.getRange(tv.dong, 3).setValue(str_(d.donVi).slice(0, 200));
  if (d.chuyenMon !== undefined) sh.getRange(tv.dong, 4).setValue(str_(d.chuyenMon).slice(0, 200));
  if (d.kichHoat !== undefined) sh.getRange(tv.dong, 8).setValue(!!d.kichHoat);
  ghiNhatKy_('admin', 'Cập nhật tài khoản ' + tv.u);
  return true;
}
function datLaiMatKhau_(u, p) {
  var tv = timTV_(u); if (!tv || tv.role === 'admin') throw new Error('Không tìm thấy tài khoản.');
  var pw = str_(p).length >= 8 ? str_(p) : (mkLanDau_() || taoMK_()), salt = muoi_(), sh = sh_('ThanhVien');
  sh.getRange(tv.dong, 6, 1, 2).setValues([[salt, bam_(salt, pw)]]);
  if (!sh.getRange(1, 11).getValue()) sh.getRange(1, 11).setValue(HEAD.ThanhVien[10]);
  sh.getRange(tv.dong, 11).setValue(true);
  ghiNhatKy_('admin', 'Đặt lại mật khẩu ' + tv.u);
  return { u: tv.u, p: pw, hoTen: tv.hoTen };
}
function xoaThanhVien_(u) {
  var tv = timTV_(u); if (!tv || tv.role === 'admin') throw new Error('Không tìm thấy tài khoản.');
  if (docDG_().some(function (d) { return d.u === tv.u; })) throw new Error('Thành viên đã có phiếu. Hãy khóa tài khoản thay vì xóa để giữ kết quả.');
  sh_('ThanhVien').deleteRow(tv.dong);
  ghiNhatKy_('admin', 'Xóa tài khoản ' + tv.u);
  return true;
}
function taoMK_() {
  var s = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '@#$%'], pat = [0, 1, 1, 1, 3, 2, 2, 2, 0, 1];
  return pat.map(function (i) { return s[i].charAt(Math.floor(Math.random() * s[i].length)); }).join('');
}

/* ============================ PHIẾU ============================ */
var _dg;
function docDG_() {
  if (_dg) return _dg;
  var n = COT.length;
  return (_dg = rows_('DanhGia').filter(function (r) { return r[0]; }).map(function (r, i) {
    var o = { dong: i + 2, khoa: str_(r[0]), u: str_(r[1]).toLowerCase(), hoTen: str_(r[2]), id: str_(r[3]), trangThai: str_(r[4]), ttdb: str_(r[5]), capNhat: r[DG_DAU + n] };
    for (var j = 0; j < n; j++) o[COT[j]] = str_(r[DG_DAU + j]);
    return o;
  }));
}
function khoiDong_(s) {
  var N = nen_(), cua = {};
  if (s.role !== 'admin') docDG_().forEach(function (d) { if (d.u === s.u) cua[d.id] = { trangThai: d.trangThai, ttdb: d.ttdb, Q: d.Q, AC: d.AC, capNhat: fmt_(d.capNhat) }; });
  return { user: s, kichBan: N.kb, sections: N.sections, muc: N.muc, maTran: N.maTran, thang: N.thang, phanCong: N.phanCong, cauHinh: N.cauHinh, cuaToi: cua };
}
function layPhieu_(u, id) {
  var d = docDG_().filter(function (x) { return x.u === u && x.id === id; })[0];
  if (!d) return null;
  var o = { trangThai: d.trangThai, ttdb: d.ttdb, capNhat: fmt_(d.capNhat) };
  COT.forEach(function (c) { o[c] = d[c]; });
  return o;
}
function luuPhieu_(s, p) {
  if (s.role !== 'member') throw new Error('Tài khoản quản trị không chấm phiếu. Hãy dùng tài khoản thành viên.');
  var N = nen_(), id = str_(p.id);
  if (!N.kb.some(function (k) { return k.id === id; })) throw new Error('Kịch bản không tồn tại.');
  var hopLe = {}; N.sections.forEach(function (sec) { sec.fields.forEach(function (f) { hopLe[f.col] = f; }); });
  var v = p.v || {}, ttdb = TT_DB.indexOf(p.ttdb) >= 0 ? p.ttdb : '', xong = p.trangThai === 'Hoàn thành';
  COT.forEach(function (c) {
    var f = hopLe[c], x = str_(v[c]).trim();
    if (f && f.loai === 'chon' && x && !f.opts.some(function (o) { return o.v === x; })) x = '';
    if (f && f.loai !== 'chon' && f.loai !== 'text') x = '';
    v[c] = x.slice(0, 5000);
  });
  if (ttdb === 'Không áp dụng') COT.forEach(function (c) { if (c !== 'AH') v[c] = ''; });
  if (ttdb) v.J = v.O = v.AA = v.AD = '';
  v.Q = traMT_(v.J, v.O); v.AC = v.Q ? traMT_(v.Q, v.AA) : '';
  if (xong) {
    if (ttdb && !v.AH) throw new Error('Kịch bản "' + ttdb + '": ghi lý do ở Cột AH (Ghi chú, căn cứ).');
    if (!ttdb) {
      var thieu = []; COT.forEach(function (c) { var f = hopLe[c]; if (f && f.batBuoc === 'Bắt buộc' && !v[c]) thieu.push('Cột ' + c + ' (' + f.ngan + ')'); });
      if (thieu.length) throw new Error('Còn thiếu ' + thieu.length + ' thông tin bắt buộc: ' + thieu.join(', ') + '.');
    }
    if (!ttdb) {
      var ld = kiemTraKhop(v, N.muc).filter(function (x) { return x.lyDo; });
      if (ld.length && !v.AH) throw new Error('Cần ghi lý do ở Cột AH (Ghi chú, căn cứ) vì: ' + ld.map(function (x) { return x.nd; }).join('; ') + '.');
    }
    if (v.AD && !v.AH) throw new Error('Đã chọn Cột AD (Rủi ro còn lại – điều chỉnh): ghi lý do ở Cột AH (Ghi chú, căn cứ).');
  }
  var row = [s.u + '|' + id, s.u, s.hoTen, id, xong ? 'Hoàn thành' : 'Nháp', ttdb].concat(COT.map(function (c) { return /^[=+\-@]/.test(v[c]) ? "'" + v[c] : v[c]; })).concat([new Date()]);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sh_('DanhGia'), f = sh.getRange('A:A').createTextFinder(row[0]).matchEntireCell(true).findNext();
    if (f) sh.getRange(f.getRow(), 1, 1, row.length).setValues([row]); else sh.appendRow(row);
  } finally { lock.releaseLock(); }
  return { trangThai: row[4], ttdb: ttdb, Q: v.Q, AC: v.AC, capNhat: fmt_(new Date()) };
}

/* ============================ TỔNG HỢP (mục 8.2, bước 3: quy tắc 1 mức) ============================ */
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

function idx_(x) { return nen_().muc.indexOf(x); }
function pb_(arr) { var o = {}; nen_().muc.forEach(function (m) { o[m] = 0; }); arr.forEach(function (x) { if (o[x] !== undefined) o[x]++; }); return o; }
// Chênh ≤ 1 mức: lấy mức đa số (hòa thì lấy mức cao hơn). Chênh ≥ 2 mức: cần thảo luận, đề xuất trung vị trên.
// Nếu sheet CauHinh có TY_LE_THONG_NHAT (ví dụ 67%): mức có tỷ lệ cao nhất đạt ngưỡng thì chọn, chưa đạt thì cần thảo luận.
function gop_(arr) {
  var a = arr.map(idx_).filter(function (i) { return i >= 0; }).sort(function (x, y) { return x - y; });
  if (!a.length) return { muc: '', lech: 0, tyLe: 0, datNguong: true };
  var lech = a[a.length - 1] - a[0], M = nen_().muc, nguong = nen_().cauHinh.tyLeThongNhat || 0;
  var c = {}, best = -1, n = 0; a.forEach(function (i) { c[i] = (c[i] || 0) + 1; if (c[i] > n || (c[i] === n && i > best)) { best = i; n = c[i]; } });
  var tyLe = Math.round(1000 * n / a.length) / 10;
  if (nguong) return { muc: tyLe >= nguong ? M[best] : M[a[Math.floor(a.length / 2)]], lech: lech, tyLe: tyLe, datNguong: tyLe >= nguong };
  if (lech >= 2) return { muc: M[a[Math.floor(a.length / 2)]], lech: lech, tyLe: tyLe, datNguong: false };
  return { muc: M[best], lech: lech, tyLe: tyLe, datNguong: true };
}
function tongHop_() {
  var N = nen_(), dg = docDG_(), M = N.muc;
  var ds = N.kb.map(function (k) {
    var p = dg.filter(function (d) { return d.id === k.id && d.trangThai === 'Hoàn thành'; }), dc = p.filter(function (d) { return !d.ttdb; });
    var g = {}; ['J', 'O', 'AA'].forEach(function (c) { g[c] = gop_(dc.map(function (d) { return d[c]; })); });
    var Q = traMT_(g.J.muc, g.O.muc), AC = Q ? traMT_(Q, g.AA.muc) : '';
    var lech = Math.max(g.J.lech, g.O.lech, g.AA.lech), ad = gop_(dc.map(function (d) { return d.AD; })).muc;
    return { id: k.id, nhom: k.nhom, viTri: k.viTri, C: k.C, apDung: k.apDung, soPhieu: p.length,
      soKad: p.filter(function (d) { return d.ttdb === 'Không áp dụng'; }).length, soCdcc: p.filter(function (d) { return d.ttdb === 'Chưa đủ căn cứ'; }).length,
      soNhap: dg.filter(function (d) { return d.id === k.id && d.trangThai !== 'Hoàn thành'; }).length,
      J: g.J.muc, O: g.O.muc, AA: g.AA.muc, Q: Q, AC: AC, AD: ad,
      pbJ: pb_(dc.map(function (d) { return d.J; })), pbO: pb_(dc.map(function (d) { return d.O; })), pbAA: pb_(dc.map(function (d) { return d.AA; })),
      tlJ: g.J.tyLe, tlO: g.O.tyLe, tlAA: g.AA.tyLe,
      soNgoaiLe: dc.filter(function (d) { return kiemTraKhop(d, M).length; }).length,
      doLech: lech, canThaoLuan: !g.J.datNguong || !g.O.datNguong || !g.AA.datNguong || (dc.length > 0 && dc.length < p.length) };
  });
  var tv = dsThanhVien_();
  return { ds: ds, thanhVien: tv, soThanhVien: tv.filter(function (t) { return t.kichHoat; }).length, cauHinh: N.cauHinh, muc: M, capNhat: fmt_(new Date()) };
}
function chiTietKichBan_(id) {
  return docDG_().filter(function (d) { return d.id === id; }).map(function (d) {
    return { hoTen: d.hoTen, trangThai: d.trangThai, ttdb: d.ttdb, F: d.F, H: d.H, J: d.J, O: d.O, Q: d.Q, AA: d.AA, AC: d.AC, AD: d.AD, AH: d.AH, capNhat: fmt_(d.capNhat),
      ngoaiLe: d.ttdb ? [] : kiemTraKhop(d, nen_().muc).map(function (x) { return x.ma + ': ' + x.nd; }) };
  });
}
function luuCauHinh_(d) {
  var sh = sh_('CauHinh'), r = rows_('CauHinh'), map = { TEN_DON_VI: d.tenDonVi, KY_DANH_GIA: d.kyDanhGia, HAN_HOAN_THANH: d.hanHoanThanh };
  Object.keys(map).forEach(function (k) {
    if (map[k] === undefined) return;
    var i = r.map(function (x) { return str_(x[0]); }).indexOf(k), val = str_(map[k]).slice(0, 300);
    if (i >= 0) sh.getRange(i + 2, 2).setValue(val); else sh.appendRow([k, val, '']);
  });
  xoaCache_(); ghiNhatKy_('admin', 'Cập nhật thông tin đợt đánh giá');
  return nen_().cauHinh;
}

/* ============================ XUẤT FILE TỔNG HỢP ============================ */
function xuatTongHop_(taiXuong) {
  var N = nen_(), th = tongHop_(), dg = docDG_(), ch = th.cauHinh, M = N.muc;
  var kbMap = {}; N.kb.forEach(function (k) { kbMap[k.id] = k; });
  var nhan = { A: 'A (Mã số)', B: 'B (Trang – tên nhóm)', P: 'P (Rủi ro theo trọng số – không dùng ở thang 5 mức)', AB: 'AB (Rủi ro còn lại theo trọng số – không dùng)' };
  N.sections.forEach(function (s) { s.fields.forEach(function (f) { nhan[f.col] = f.col + ' (' + f.ngan + ')'; }); });
  var ten = 'Tong_hop_DGRR_ANHK_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd_HHmm');
  var out = SpreadsheetApp.create(ten);
  try { var par = DriveApp.getFileById(ss_().getId()).getParents(); if (par.hasNext()) DriveApp.getFileById(out.getId()).moveTo(par.next()); } catch (e) { }

  var s0 = out.getSheets()[0].setName('Thông tin chung');
  var info = [['TỔNG HỢP KẾT QUẢ ĐÁNH GIÁ RỦI RO AN NINH HÀNG KHÔNG'], [ch.tenDonVi + ' – ' + ch.kyDanhGia], ['Thời điểm xuất: ' + fmt_(new Date())],
    ['Số thành viên Hội đồng (đang kích hoạt): ' + th.soThanhVien], [''], ['PHƯƠNG PHÁP TỔNG HỢP' + (ch.tyLeThongNhat ? ' (ngưỡng thống nhất ' + ch.tyLeThongNhat + '% do Hội đồng chọn)' : ' (Mục 8.2 (Quy trình 4 bước), bước 3 – quy tắc 1 mức)')],
    ['• Chỉ tính phiếu "Hoàn thành"; phiếu "Không áp dụng" hoặc "Chưa đủ căn cứ" không tính vào mức.'],
    [ch.tyLeThongNhat ? '• Với từng cột J (Mức khả năng xảy ra), O (Mức hậu quả), AA (Mức độ dễ bị tổn thương): mức có từ ' + ch.tyLeThongNhat + '% số phiếu trở lên cùng chọn thì lấy mức đó (cột "Cùng mức" ghi tỷ lệ).'
      : '• Với từng cột J (Mức khả năng xảy ra), O (Mức hậu quả), AA (Mức độ dễ bị tổn thương): ý kiến chênh nhau không quá 1 mức thì lấy mức đa số (hòa thì lấy mức cao hơn).'],
    [ch.tyLeThongNhat ? '• Chưa đạt ngưỡng: đánh dấu "Cần thảo luận"; mức ghi trong bảng là trung vị (đề xuất) để Hội đồng thảo luận, Chủ tịch Hội đồng chốt.'
      : '• Chênh từ 2 mức trở lên: đánh dấu "Cần thảo luận"; mức ghi trong bảng là trung vị (đề xuất) để Hội đồng thảo luận, chốt.'],
    ['• Q (Rủi ro hiện có) = ma trận(J, O); AC (Rủi ro còn lại) = ma trận(Q, AA) – Mục 2.4.1.1 (Nguyên tắc xếp hạng) Hướng dẫn QLRR.'],
    [''], ['Tài liệu sử dụng nội bộ cho Hội đồng.']];
  s0.getRange(1, 1, info.length, 1).setValues(info); s0.getRange('A1').setFontSize(14).setFontWeight('bold').setFontColor('#1d4ed8'); s0.setColumnWidth(1, 900);

  var pb = function (o) { return M.map(function (m) { return o[m]; }).join(' / '); };
  var r1 = th.ds.map(function (d, i) {
    return [i + 1, d.id, d.nhom, d.viTri, d.C, d.apDung, d.soPhieu, d.soKad, d.soCdcc, d.J, pb(d.pbJ), d.O, pb(d.pbO), d.Q, d.AA, pb(d.pbAA), d.AC, d.AD,
      d.soPhieu === 0 ? 'Chưa có phiếu' : (d.canThaoLuan ? 'Cần thảo luận' : 'Đồng thuận') + (d.soPhieu ? ' (cùng mức: J ' + d.tlJ + '%, O ' + d.tlO + '%, AA ' + d.tlAA + '%)' : '') + (d.soNgoaiLe ? '; ' + d.soNgoaiLe + ' phiếu có ngoại lệ căn cứ' : '')];
  });
  var s1 = out.insertSheet('Tổng hợp kết quả');
  bang_(s1, ['STT (Số thứ tự)', 'ID (Mã kịch bản)', 'Nhóm (Trang tính công cụ A08)', 'Vị trí (Mã số dòng; BS = bổ sung)', 'C (Kịch bản)', 'Áp dụng (Theo danh mục)',
    'Số phiếu hoàn thành', 'Số phiếu "Không áp dụng"', 'Số phiếu "Chưa đủ căn cứ"', 'J (Mức khả năng xảy ra) – tổng hợp', 'Phân bố J (' + M.join('/') + ')',
    'O (Mức hậu quả) – tổng hợp', 'Phân bố O', 'Q (Rủi ro hiện có)', 'AA (Mức độ dễ bị tổn thương) – tổng hợp', 'Phân bố AA', 'AC (Rủi ro còn lại)',
    'AD (Rủi ro còn lại – điều chỉnh, ý kiến)', 'Đánh giá đồng thuận'], r1, [5]);
  mau_(s1, r1.length, [10, 12, 14, 15, 17, 18]);

  var cot2 = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'AA', 'AB', 'AC', 'AD', 'AE', 'AF', 'AG', 'AH'];
  var r2 = th.ds.map(function (d) {
    var k = kbMap[d.id], p = dg.filter(function (x) { return x.id === d.id && x.trangThai === 'Hoàn thành'; }), dc = p.filter(function (x) { return !x.ttdb; });
    var gop = function (c) { return p.filter(function (x) { return x[c]; }).map(function (x) { return '[' + x.hoTen + '] ' + x[c]; }).join('\n'); };
    var lv = function (c) { return gop_(dc.map(function (x) { return x[c]; })).muc; };
    var so = function (c) { var a = dc.map(function (x) { return Number(x[c]); }).filter(function (n) { return n >= 1; }).sort(); return a.length ? a[Math.floor(a.length / 2)] : ''; };
    var nguon = {}; dc.forEach(function (x) { if (x.I) nguon[x.I] = (nguon[x.I] || 0) + 1; });
    var ah = gop('AH');
    if (d.canThaoLuan) ah = '⚠ CẦN THẢO LUẬN (' + (ch.tyLeThongNhat ? 'chưa đạt ' + ch.tyLeThongNhat + '% thành viên cùng mức' : 'ý kiến lệch từ 2 mức') + ')\n' + ah;
    var v = { A: k.viTri, B: k.nhom, C: k.C, D: k.D, E: gop('E'), F: so('F'), G: gop('G'), H: so('H'), I: Object.keys(nguon).sort(function (a, b) { return nguon[b] - nguon[a]; })[0] || '',
      J: d.J, K: lv('K'), L: lv('L'), M: lv('M'), N: lv('N'), O: d.O, P: '', Q: d.Q, R: lv('R'), S: lv('S'), T: gop('T'), U: lv('U'), V: lv('V'), W: lv('W'),
      X: gop('X'), Y: gop('Y'), Z: lv('Z'), AA: d.AA, AB: '', AC: d.AC, AD: d.AD, AE: gop('AE'), AF: gop('AF'), AG: gop('AG'), AH: ah };
    return cot2.map(function (c) { return v[c] === undefined ? '' : v[c]; });
  });
  var s2 = out.insertSheet('Theo mẫu công cụ A08');
  bang_(s2, cot2.map(function (c) { return nhan[c] || c; }), r2, [3, 5, 7, 20, 24, 25, 31, 32, 33, 34]);
  mau_(s2, r2.length, [10, 15, 17, 27, 29, 30]);

  var r3 = dg.slice().sort(function (a, b) { return a.hoTen.localeCompare(b.hoTen) || a.id.localeCompare(b.id); }).map(function (d) {
    var k = kbMap[d.id] || {};
    return [d.hoTen, d.u, d.id, k.nhom || '', k.C || '', d.trangThai, d.ttdb].concat(COT.map(function (c) { return d[c]; })).concat([fmt_(d.capNhat)]);
  });
  bang_(out.insertSheet('Chi tiết từng thành viên'), ['Họ tên (Thành viên Hội đồng)', 'Tài khoản', 'ID (Mã kịch bản)', 'Nhóm', 'C (Kịch bản)', 'Trạng thái', 'Tình trạng đặc biệt']
    .concat(COT.map(function (c) { return nhan[c] || c; })).concat(['Cập nhật']), r3, [5]);

  var r4 = th.thanhVien.map(function (t) { return [t.hoTen, t.u, t.donVi, t.chuyenMon, t.hoanThanh, t.nhap, t.tong, t.tong ? t.hoanThanh / t.tong : 0, t.lanCuoi]; });
  var s4 = out.insertSheet('Tiến độ thành viên');
  bang_(s4, ['Họ tên (Thành viên Hội đồng)', 'Tài khoản', 'Chức vụ, đơn vị', 'Đơn vị chuyên môn', 'Phiếu hoàn thành', 'Phiếu nháp', 'Tổng số kịch bản', 'Tỷ lệ hoàn thành', 'Đăng nhập gần nhất'], r4, []);
  if (r4.length) s4.getRange(2, 8, r4.length, 1).setNumberFormat('0%');

  SpreadsheetApp.flush();
  ghiNhatKy_('admin', 'Xuất file tổng hợp ' + ten);
  var kq = { ten: ten, url: out.getUrl() };
  if (taiXuong) {
    var r = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + out.getId() + '/export?format=xlsx', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (r.getResponseCode() === 200) kq.xlsx = Utilities.base64Encode(r.getBlob().getBytes());
  }
  return kq;
}
function bang_(sh, head, rows, rong) {
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#1d4ed8').setFontColor('#fff').setWrap(true).setVerticalAlignment('middle');
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows).setWrap(true).setVerticalAlignment('top');
  sh.setFrozenRows(1);
  for (var c = 1; c <= head.length; c++) sh.setColumnWidth(c, rong.indexOf(c) >= 0 ? 320 : 130);
}
function mau_(sh, n, cols) {
  if (!n) return;
  var mau = {}; nen_().thang.forEach(function (t) { mau[t.muc] = t.mau; });
  cols.forEach(function (c) { var rg = sh.getRange(2, c, n, 1); rg.setBackgrounds(rg.getValues().map(function (x) { return [mau[x[0]] || null]; })).setFontWeight('bold'); });
}
