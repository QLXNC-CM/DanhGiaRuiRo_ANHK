# Ứng dụng web Đánh giá rủi ro ANHK cấp cảng

Ứng dụng cho Hội đồng đánh giá rủi ro an ninh hàng không (ANHK). Trường dữ liệu và ma trận lấy theo công cụ ĐGRR của Cục A08 (bản đã sửa lỗi "THÁP").

## Kiến trúc

| Phần | Đặt ở đâu | Chứa gì |
|---|---|---|
| Giao diện (có biểu tượng, cài lên màn hình chính) | GitHub Pages, thư mục `docs/` | Chỉ khung giao diện, biểu tượng, manifest. **Không có dữ liệu.** |
| Máy chủ (API) | Apps Script gắn với Google Sheet (`apps-script/Code.gs`) | Đăng nhập, phân quyền, lưu phiếu, tổng hợp, xuất file |
| Dữ liệu | Google Sheet | Kịch bản, trường phiếu, ma trận, hướng dẫn, tài khoản, kết quả đánh giá, nhật ký |

Vì toàn bộ dữ liệu nằm trong Google Sheet, kho GitHub có thể để công khai (GitHub Pages bản miễn phí yêu cầu kho công khai) mà không lộ tài liệu sử dụng nội bộ của Hội đồng.

## Các trang tính trong Google Sheet

- Dữ liệu nền (nạp từ file khởi tạo): `CauHinh`, `KichBan` (85 kịch bản, 11 nhóm), `TruongPhieu`, `MucChon`, `MaTran`, `ThangDanhGia`, `PhanCong` (mục 7), `HuongDan`, `ThanhVien`.
- Ứng dụng tự tạo: `DanhGia` (mỗi dòng = một phiếu của một thành viên cho một kịch bản), `NhatKy`.

Sửa nội dung nào trong Sheet thì bấm menu **⚙ Ứng dụng ĐGRR > Làm mới dữ liệu nền** để ứng dụng đọc lại.

## Cài đặt

### Bước 1. Google Sheet và Apps Script

1. Tải file `Du_lieu_khoi_tao_ung_dung_DGRR.xlsx` lên Google Drive, mở bằng Google Sheets (Tệp > Lưu dưới dạng Google Trang tính).
2. Tiện ích mở rộng > Apps Script. Dán nội dung `apps-script/Code.gs`. Trong Cài đặt dự án, bật "Hiển thị tệp kê khai appsscript.json" và dán `apps-script/appsscript.json`.
3. Triển khai > Tùy chọn triển khai mới > Ứng dụng web. Thực thi với tư cách: **Tôi**. Người có quyền truy cập: **Bất kỳ ai**. Cấp quyền khi được hỏi.
4. Sao chép đường dẫn kết thúc bằng `/exec`.
5. Nếu muốn đổi mật khẩu quản trị: trên Sheet, menu **⚙ Ứng dụng ĐGRR > Đặt / đổi mật khẩu quản trị**. Mật khẩu chỉ lưu dạng băm, không nằm trong mã nguồn.

### Bước 2. GitHub Pages (biểu tượng ứng dụng)

1. Tạo kho trên GitHub, đưa toàn bộ mã nguồn này lên.
2. Sửa `docs/config.js`: dán đường dẫn `/exec` vào `API_URL`.
3. Settings > Pages > Source: nhánh `main`, thư mục `/docs`.
4. Mở địa chỉ `https://<tài-khoản>.github.io/<tên-kho>/` trên điện thoại, chọn "Thêm vào màn hình chính" để có biểu tượng như ứng dụng.

Khi cập nhật `Code.gs`: Triển khai > Quản lý triển khai > chỉnh sửa > Phiên bản mới (giữ nguyên đường dẫn `/exec`).

## Chức năng chính

- Mỗi kịch bản, thành viên bắt buộc chọn J (Mức khả năng xảy ra), O (Mức hậu quả), AA (Mức độ dễ bị tổn thương) và các ô chọn mức làm căn cứ: I (Nguồn thông tin chính), K–N (từng loại hậu quả), R, S, U, V, W (biện pháp đang áp dụng), Z (Người nội bộ). Các ô nhập chữ (E, G, T, X, Y, AD–AH) ghi nếu có để thư ký biên tập theo kết luận của Hội đồng; F, H không bắt buộc.
- Thành viên chấm từng kịch bản theo các cột của công cụ, mỗi ô đều ghi rõ nội dung, ví dụ "J (Mức khả năng xảy ra)". Hệ thống tự tính Q (Rủi ro hiện có) và AC (Rủi ro còn lại).
- Có giải thích T (khả năng), C (hậu quả), V (dễ bị tổn thương), R (rủi ro); đánh dấu "Chuyên môn của bạn" theo phân công mục 7 và bộ lọc chỉ hiện cột chuyên môn cùng 3 quyết định.
- Tình trạng đặc biệt: "Không áp dụng" hoặc "Chưa đủ căn cứ" (bắt buộc ghi lý do ở AH (Ghi chú)).
- Cảnh báo khi O (Mức hậu quả) thấp hơn mức cao nhất của K–N (các loại hậu quả).
- Tổng hợp theo quy tắc mục 8 (quy trình Hội đồng): chênh lệch ≤ 1 mức lấy đa số (hòa lấy mức cao hơn); chênh lệch ≥ 2 mức đánh dấu "Cần thảo luận".
- Quản trị viên: cấp, khóa, đặt lại mật khẩu tài khoản; theo dõi tiến độ; xuất Google Sheet và file Excel tổng hợp (có trang theo mẫu công cụ A08, cột A–AH).
- **Mật khẩu lần đầu**: tài khoản mới tạo (hoặc được đặt lại) nhận mật khẩu lần đầu chung, đặt ở sheet `CauHinh`, khóa `MAT_KHAU_LAN_DAU` (không nằm trong mã nguồn). Thành viên bắt buộc đổi sang mật khẩu riêng ở lần đăng nhập đầu; trước khi đổi, máy chủ chặn mọi thao tác khác.
- **Xem / ẩn mật khẩu**: mọi ô mật khẩu có nút hình con mắt.
- **Cài lên màn hình chính**: nút trên trang đăng nhập và mục menu "Cài lên màn hình chính", hướng dẫn riêng cho iPhone/iPad (Safari) và Android (Chrome, có nút "Cài ngay" khi trình duyệt hỗ trợ).
- **Tự ngắt**: dùng đến hết ngày 25/12/2026 (giờ Việt Nam). Từ 00:00 ngày 26/12/2026, máy chủ từ chối mọi thao tác của mọi tài khoản (kể cả quản trị) và giao diện hiện "Ứng dụng đã đóng". Dữ liệu trong Google Sheet vẫn giữ nguyên. Muốn đổi ngày, quản trị viên sửa khóa `NGAY_KET_THUC` trong sheet `CauHinh` rồi bấm Làm mới dữ liệu nền.
- Giao diện sáng, dùng được trên điện thoại; trên máy tính có menu bên trái; có nút về đầu trang; tự giữ bản nháp trên máy khi mất mạng.

## Bảo mật

- Không có mật khẩu hay dữ liệu ANHK trong mã nguồn. Mật khẩu băm SHA-256 có muối, 300 vòng.
- Khóa đăng nhập 10 phút sau 5 lần sai; phiên làm việc hết hạn sau 6 giờ.
- Chỉ quản trị viên được chia sẻ quyền mở Google Sheet. Thành viên chỉ dùng ứng dụng.
- Đường dẫn `/exec` nằm công khai trong `config.js` nhưng mọi thao tác đều cần đăng nhập.

## Phát triển và kiểm thử

```bash
# Tạo file dữ liệu khởi tạo (mật khẩu quản trị chỉ truyền qua biến môi trường)
ADMIN_PW='...' FIRST_PW='...' python3 -I tools/build_seed.py <Danh_muc_L3.xlsx> <phieu.txt> <TL7_OCR.txt> <out.xlsx>
# Biểu tượng
python3 tools/make_icons.py docs/icons
# Kiểm thử logic và chạy thử giao diện (giả lập Apps Script)
python3 -I tools/test/seed_to_json.py <out.xlsx> seed.json
SEED=seed.json ADMIN_PW='...' FIRST_PW='...' node tools/test/logic.test.js
SEED=seed.json node tools/test/harness.js 8787   # mở http://localhost:8787
```
