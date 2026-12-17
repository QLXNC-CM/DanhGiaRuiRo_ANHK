// SEED=seed.json ADMIN_PW=... FIRST_PW=... node logic.test.js   (seed tạo bằng tools/build_seed.py với cùng ADMIN_PW, FIRST_PW)
const FP = process.env.FIRST_PW; // mật khẩu lần đầu dùng khi tạo seed (FIRST_PW)
const assert = require('assert');
const { main, created, api, cache } = require('./harness.js');
const PW = process.env.ADMIN_PW;
let r = api('trangThai'); assert(r.ok, r.loi); assert.strictEqual(r.data.soKichBan, 85); assert.strictEqual(r.data.soNhom, 11); assert(r.data.coAdmin);
assert(!api('dangNhap', null, { u: 'admin', p: 'sai' }).ok);
r = api('dangNhap', null, { u: 'admin', p: PW }); assert(r.ok, r.loi); const A = r.data.token;
r = api('khoiDong', A); assert(r.ok, r.loi);
assert.strictEqual(r.data.kichBan.length, 85); assert.strictEqual(r.data.sections.length, 7); assert.strictEqual(r.data.muc.length, 5);
assert.strictEqual(r.data.phanCong.length, 6); assert(r.data.sections[1].fields.find(f => f.col === 'J').opts.length === 5);
assert(cache.has('nen_k'), 'static data cached');
r = api('huongDan', A); assert(r.ok); assert(r.data.some(x => x.loai === 'Cách đánh giá') && r.data.some(x => x.loai === 'Toàn văn'));
const U = [];
for (const [n, u, cm] of [['Nguyễn Văn A', 'nva', 'Cảng vụ hàng không'], ['Trần Thị B', 'ttb', ''], ['Lê C', 'lec', '']]) { r = api('taoThanhVien', A, { hoTen: n, u, chuyenMon: cm }); assert(r.ok, r.loi); U.push(r.data); }
assert(!api('taoThanhVien', A, { hoTen: 'x', u: 'nva' }).ok);
const T = U.map(x => { const t = api('dangNhap', null, { u: x.u, p: x.p }); assert(t.ok, t.loi); return t.data; });
assert.strictEqual(T[0].user.chuyenMon, 'Cảng vụ hàng không');
// Mật khẩu lần đầu chung (CauHinh MAT_KHAU_LAN_DAU) và bắt buộc đổi
assert.strictEqual(U[0].p, FP); assert.strictEqual(T[0].user.doiMK, true);
assert(api('luuPhieu', T[0].token, { id: 'KB01', v: {}, trangThai: 'Nháp' }).doiMK, 'blocked until password changed');
assert(api('khoiDong', T[0].token).ok);
assert(!api('doiMatKhau', T[0].token, { cu: FP, moi: FP }).ok, 'must differ');
T.forEach((x, i) => { const r2 = api('doiMatKhau', x.token, { cu: U[i].p, moi: 'Rieng-' + i + '-2026' }); assert(r2.ok, r2.loi); U[i].p = 'Rieng-' + i + '-2026'; });
assert.strictEqual(api('khoiDong', T[0].token).data.user.doiMK, false);
assert.strictEqual(api('dangNhap', null, { u: 'nva', p: U[0].p }).data.user.doiMK, false);
assert(!api('dsThanhVien', T[0].token).ok, 'member blocked from admin');
assert(!api('luuPhieu', A, { id: 'KB01', v: {}, trangThai: 'Nháp' }).ok, 'admin cannot score');
const t = T.map(x => x.token);
// Điền đủ trường bắt buộc (giá trị hợp lệ đầu tiên) cho phiếu "Hoàn thành"
const NEN = api('khoiDong', t[0]).data, FLD = {}; NEN.sections.forEach(x => x.fields.forEach(f => FLD[f.col] = f));
const du = v => { const o = Object.assign({}, v); Object.values(FLD).forEach(f => { if (f.batBuoc === 'Bắt buộc' && !f.quyetDinh && !(f.col in o)) o[f.col] = f.loai !== 'chon' ? 'căn cứ ' + f.col : 'KLMN'.includes(f.col) && o.O ? o.O : 'RSUVWZ'.includes(f.col) && o.AA ? o.AA : f.col === 'I' ? f.opts.find(x => /Vụ việc/.test(x.v)).v : f.opts[0].v; }); return o; };
assert.strictEqual(FLD.J.batBuoc, 'Bắt buộc'); assert.strictEqual(FLD.K.batBuoc, 'Bắt buộc'); assert.strictEqual(FLD.T.batBuoc, 'Thư ký biên tập'); assert.strictEqual(FLD.E.batBuoc, 'Thư ký biên tập'); assert.strictEqual(FLD.AE.batBuoc, 'Thư ký biên tập'); assert.strictEqual(FLD.F.batBuoc, 'Không bắt buộc');
// Chỉ bắt buộc J, O, AA
r = api('luuPhieu', t[1], { id: 'KB05', v: { J: 'CAO', O: 'CAO', AA: 'CAO' }, trangThai: 'Hoàn thành' }); assert(!r.ok && /Cột K \(/.test(r.loi) && /Cột Z \(/.test(r.loi) && !/Cột E \(/.test(r.loi) && !/Cột F \(/.test(r.loi), r.loi);
r = api('luuPhieu', t[0], { id: 'KB05', v: du({ J: 'CAO', O: 'CAO', AA: 'CAO' }), trangThai: 'Hoàn thành' }); assert(r.ok, r.loi);
assert(api('luuPhieu', t[1], { id: 'KB05', v: { J: 'CAO' }, trangThai: 'Nháp' }).ok, 'draft needs nothing');
// Không áp dụng: xóa mọi cột trừ AH
r = api('luuPhieu', t[2], { id: 'KB06', v: { E: 'abc', J: 'CAO', AH: 'KHÔNG ÁP DỤNG – x' }, ttdb: 'Không áp dụng', trangThai: 'Hoàn thành' }); assert(r.ok, r.loi);
assert.strictEqual(api('layPhieu', t[2], { id: 'KB06' }).data.E, '');
assert(!api('luuPhieu', t[0], { id: 'KB01', v: { J: 'CAO' }, trangThai: 'Hoàn thành' }).ok);
assert(api('luuPhieu', t[0], { id: 'KB01', v: { J: 'CAO', K: 'BOGUS' }, trangThai: 'Nháp' }).ok); assert.strictEqual(api('layPhieu', t[0], { id: 'KB01' }).data.K, '', 'invalid option dropped');
r = api('luuPhieu', t[0], { id: 'KB01', v: du({ J: 'CAO', O: 'RẤT CAO', AA: 'TRUNG BÌNH', E: '=HACK()', F: '3' }), trangThai: 'Hoàn thành' }); assert(r.ok, r.loi);
assert.deepStrictEqual([r.data.Q, r.data.AC], ['RẤT CAO', 'CAO']);
r = api('layPhieu', t[0], { id: 'KB01' }); assert.strictEqual(r.data.E, "'=HACK()"); assert.strictEqual(r.data.F, '3');
assert(api('luuPhieu', t[1], { id: 'KB01', v: du({ J: 'CAO', O: 'CAO', AA: 'THẤP' }), trangThai: 'Hoàn thành' }).ok);
assert(api('luuPhieu', t[2], { id: 'KB01', v: { J: 'TRUNG BÌNH', O: 'CAO', AA: 'THẤP' }, trangThai: 'Nháp' }).ok);
assert(api('luuPhieu', t[2], { id: 'KB01', v: du({ J: 'TRUNG BÌNH', O: 'CAO', AA: 'THẤP' }), trangThai: 'Hoàn thành' }).ok);
assert.strictEqual(main.getSheetByName('DanhGia').getLastRow(), 7, 'update in place, no duplicate rows');
// KB02: lệch 2 mức → cần thảo luận
assert(api('luuPhieu', t[0], { id: 'KB02', v: du({ J: 'RẤT THẤP', O: 'CAO', AA: 'CAO' }), trangThai: 'Hoàn thành' }).ok);
assert(api('luuPhieu', t[1], { id: 'KB02', v: du({ J: 'TRUNG BÌNH', O: 'CAO', AA: 'CAO' }), trangThai: 'Hoàn thành' }).ok);
// tình trạng đặc biệt
assert(!api('luuPhieu', t[0], { id: 'KB14', v: {}, ttdb: 'Không áp dụng', trangThai: 'Hoàn thành' }).ok);
r = api('luuPhieu', t[0], { id: 'KB14', v: { AH: 'KHÔNG ÁP DỤNG – ATM ở xa', J: 'CAO' }, ttdb: 'Không áp dụng', trangThai: 'Hoàn thành' }); assert(r.ok); assert.strictEqual(r.data.Q, '');
assert(api('luuPhieu', t[1], { id: 'KB14', v: { AH: 'CHƯA ĐỦ CĂN CỨ – thiếu số liệu' }, ttdb: 'Chưa đủ căn cứ', trangThai: 'Hoàn thành' }).ok);
r = api('tongHop', A); assert(r.ok, r.loi);
const k1 = r.data.ds.find(x => x.id === 'KB01');
// J: CAO, CAO, TB (chênh 1) → đa số CAO; O: RC, C, C → C; AA: TB, T, T → T
assert.deepStrictEqual([k1.J, k1.O, k1.AA, k1.Q, k1.AC, k1.canThaoLuan], ['CAO', 'CAO', 'THẤP', 'CAO', 'TRUNG BÌNH', false]);
assert.deepStrictEqual([k1.tlJ, k1.tlO, k1.tlAA], [66.7, 66.7, 66.7]);
const k2 = r.data.ds.find(x => x.id === 'KB02'); assert.strictEqual(k2.canThaoLuan, true); assert.strictEqual(k2.J, 'TRUNG BÌNH');
const k14 = r.data.ds.find(x => x.id === 'KB14'); assert.deepStrictEqual([k14.soKad, k14.soCdcc, k14.J], [1, 1, '']);
r = api('xuatTongHop', A, { taiXuong: true }); assert(r.ok, r.loi);
console.log('Sheets:', created[0].sheets.map(s => s.name).join(' | '));
assert(api('luuCauHinh', A, { tenDonVi: 'CHK Test' }).ok); assert.strictEqual(api('trangThai').data.cauHinh.tenDonVi, 'CHK Test');
assert(api('doiMatKhau', t[0], { cu: U[0].p, moi: 'MatKhauMoi1' }).ok); assert(api('dangNhap', null, { u: 'nva', p: 'MatKhauMoi1' }).ok);
{ const rr = api('datLaiMatKhau', A, { u: 'lec' }); assert.strictEqual(rr.data.p, FP); assert.strictEqual(api('dangNhap', null, { u: 'lec', p: FP }).data.user.doiMK, true); U[2].p = FP; }
{ const hd = api('huongDan', A).data; const all = JSON.stringify(hd); assert(!/tài liệu (ANHK )?hạn chế/i.test(all), 'no restricted label'); assert(/sử dụng nội bộ cho Hội đồng/.test(all)); }
assert(api('suaThanhVien', A, { u: 'lec', kichHoat: false }).ok); assert(!api('dangNhap', null, { u: 'lec', p: U[2].p }).ok);
assert(!api('xoaThanhVien', A, { u: 'nva' }).ok);
for (let i = 0; i < 5; i++) api('dangNhap', null, { u: 'ttb', p: 'x' });
assert(/5 lần/.test(api('dangNhap', null, { u: 'ttb', p: U[1].p }).loi));
assert(api('khoiDong', 'bogus').hetPhien);
// Tự ngắt sau ngày 25/12/2026 (giờ Việt Nam)
const { ctx } = require('./harness.js');
const vmm = require('vm');
const datGio = iso => vmm.runInContext('Date.now = function () { return ' + Date.parse(iso) + '; };', ctx);
datGio('2026-12-25T16:59:59Z'); // 23:59:59 ngày 25/12 giờ VN
r = api('trangThai'); assert.strictEqual(r.data.hetHan, false); assert.strictEqual(r.data.ngayKetThuc, '25/12/2026');
assert(api('khoiDong', A).ok);
datGio('2026-12-25T17:00:00Z'); // 00:00 ngày 26/12 giờ VN
assert.strictEqual(api('trangThai').data.hetHan, true);
r = api('khoiDong', A); assert(r.hetHan && !r.ok);
assert(api('dangNhap', null, { u: 'admin', p: process.env.ADMIN_PW }).hetHan);
assert(api('luuPhieu', t[1], { id: 'KB03', v: {}, trangThai: 'Nháp' }).hetHan);
{ const tl = x => vmm.runInContext('tyLe_(' + JSON.stringify(x) + ')', ctx); assert.deepStrictEqual(['67%', '2/3', 0.75, '', 'abc'].map(tl), [67, 66.7, 75, 0, 0]); }
// Quy tắc độ khớp căn cứ (O1, O2, A1, A2, A3, J1, J2, J3)
{ const M5 = ['RẤT THẤP', 'THẤP', 'TRUNG BÌNH', 'CAO', 'RẤT CAO'];
  const kt = v => JSON.parse(vmm.runInContext('JSON.stringify(kiemTraKhop(' + JSON.stringify(v) + ', ' + JSON.stringify(M5) + '))', ctx)).map(x => x.ma + (x.lyDo ? '!' : ''));
  assert.deepStrictEqual(kt({ O: 'CAO', K: 'CAO', L: 'THẤP' }), []);
  assert.deepStrictEqual(kt({ O: 'TRUNG BÌNH', K: 'CAO' }), ['O1!']);
  assert.deepStrictEqual(kt({ O: 'RẤT CAO', K: 'CAO' }), ['O2!']);
  assert.deepStrictEqual(kt({ AA: 'TRUNG BÌNH', R: 'THẤP', S: 'CAO', U: 'TRUNG BÌNH' }), []);
  assert.deepStrictEqual(kt({ AA: 'RẤT CAO', R: 'THẤP', S: 'CAO' }), ['A1!', 'A2']);
  assert.deepStrictEqual(kt({ AA: 'CAO', R: 'RẤT THẤP', S: 'THẤP', U: 'THẤP', V: 'THẤP', W: 'THẤP', Z: 'CAO' }), ['A2']);
  assert.deepStrictEqual(kt({ AA: 'THẤP', Z: 'CAO' }), ['A1!', 'A2', 'A3']);
  assert.deepStrictEqual(kt({ J: 'RẤT CAO', I: 'Nguồn công khai' }), ['J1!']);
  assert.deepStrictEqual(kt({ J: 'RẤT CAO', I: 'Vụ việc đã xảy ra trong quá khứ' }), []);
  assert.deepStrictEqual(kt({ J: 'CAO', I: 'Nguồn khác' }), ['J2']);
  assert.deepStrictEqual(kt({ J: 'TRUNG BÌNH', F: '5', H: '2' }), ['J3']);
  assert.deepStrictEqual(kt({ J: 'THẤP', F: '5', H: '2' }), []);
  datGio('2026-12-17T10:00:00Z'); // máy chủ chặn khi thiếu lý do, cho qua khi có AH
  let rr = api('luuPhieu', t[1], { id: 'KB07', v: du({ J: 'THẤP', O: 'THẤP', AA: 'THẤP', K: 'CAO' }), trangThai: 'Hoàn thành' }); assert(!rr.ok && /AH/.test(rr.loi), rr.loi);
  rr = api('luuPhieu', t[1], { id: 'KB07', v: du({ J: 'THẤP', O: 'THẤP', AA: 'THẤP', K: 'CAO', AH: 'Hậu quả về người chỉ giả định, đã có phương án y tế' }), trangThai: 'Hoàn thành' }); assert(rr.ok, rr.loi);
  assert.strictEqual(api('tongHop', A).data.ds.find(x => x.id === 'KB07').soNgoaiLe, 1);
}
console.log('ALL LOGIC TESTS PASSED');
