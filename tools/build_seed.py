"""Tạo file dữ liệu khởi tạo (.xlsx) cho ứng dụng web ĐGRR ANHK.

Mọi dữ liệu nghiệp vụ nằm trong Google Sheet, không nằm trong mã nguồn:
kịch bản, trường phiếu, mức chọn, ma trận, nguyên tắc xếp hạng, phân công, hướng dẫn, tài khoản quản trị.

Dùng:
  ADMIN_PW='...' python3 -I build_seed.py <Danh_muc_kich_ban-L3.xlsx> <phieu.txt> <TL7_OCR.txt> <output.xlsx>
  phieu.txt = văn bản trích từ Phieu_danh_gia_..._theo_cot_cong_cu.docx (mỗi đoạn một dòng).
"""
import base64, hashlib, json, os, re, sys, uuid
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

src, phieu_txt, tl7_txt, out = sys.argv[1:5]
P = open(phieu_txt, encoding='utf-8').read().split('\n')
idx = lambda pred, start=0: next(i for i in range(start, len(P)) if pred(P[i]))

wb = openpyxl.Workbook()
def sheet(name, head, rows, widths=None):
    s = wb.create_sheet(name)
    s.append(head)
    for r in rows: s.append(r)
    for c in s[1]:
        c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='1D4ED8')
        c.alignment = Alignment(wrap_text=True, vertical='center')
    for i, w in enumerate(widths or []):
        s.column_dimensions[openpyxl.utils.get_column_letter(i + 1)].width = w
    s.freeze_panes = 'A2'
    return s
wb.remove(wb.active)

# 1. Cấu hình
sheet('CauHinh', ['Khóa (Mã cấu hình – không sửa)', 'Giá trị (Sửa được)', 'Ý nghĩa'], [
    ['TEN_DON_VI', 'Cảng hàng không Cà Mau', 'Tên đơn vị, cảng hiển thị trên ứng dụng và file tổng hợp'],
    ['KY_DANH_GIA', 'Đánh giá rủi ro ANHK cấp cảng – dịp Tết Đinh Mùi 2027', 'Tên đợt đánh giá'],
    ['HAN_HOAN_THANH', '', 'Hạn thành viên hoàn thành phiếu (ví dụ 20/12/2026)'],
    ['MAT_KHAU_LAN_DAU', os.environ.get('FIRST_PW', ''), 'Mật khẩu lần đầu chung cho tài khoản mới tạo hoặc được đặt lại (ít nhất 8 ký tự). Thành viên bắt buộc đổi ở lần đăng nhập đầu. Chỉ quản trị viên xem được sheet này'],
    ['TY_LE_THONG_NHAT', '2/3', 'Ngưỡng tỷ lệ thành viên cùng chọn một mức để coi là thống nhất (ví dụ 67% hoặc 2/3). Để trống: dùng quy tắc 1 mức (chênh không quá 1 mức lấy đa số; chênh từ 2 mức trở lên đưa ra thảo luận)'],
    ['NGAY_KET_THUC', '25/12/2026', 'Ngày cuối cùng được dùng ứng dụng (dd/mm/yyyy). Sang 00:00 ngày hôm sau (giờ Việt Nam) ứng dụng tự ngắt với mọi tài khoản, kể cả quản trị; dữ liệu trong Sheet vẫn giữ nguyên'],
], [22, 60, 70])

# 2. Kịch bản
ws = openpyxl.load_workbook(src)['Danh mục kịch bản']
kb = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if r[0] is None: continue
    h = (r[7] or '').strip()
    na = h.startswith('Không áp dụng') or h.startswith('Trùng')
    status = ('Trùng' if h.startswith('Trùng') else 'Không áp dụng') if na else 'Có'
    kb.append(['KB' + str(r[1]).zfill(2), r[0], r[2], r[3], r[4], r[5], r[6] or '',
               '' if na else h, r[8] or '', r[9] or '', r[10] or '', r[11] or '', status, h if na else ''])
sheet('KichBan', ['ID (Mã kịch bản trong ứng dụng)', 'TT nhóm (Số thứ tự trong nhóm)', 'Nhóm (Trang tính trong công cụ A08)',
                  'Vị trí (Dòng mã số trong công cụ; BS = đề nghị bổ sung)', 'C (Kịch bản)', 'D (Phương thức)',
                  'Ghi chú áp dụng tại cảng', 'Gợi ý E–J (Khả năng xảy ra cần làm rõ)', 'Gợi ý K–O (Hậu quả cần xét)',
                  'Gợi ý R–W (Biện pháp đang áp dụng)', 'Gợi ý X–AA (Điểm yếu, dễ bị tổn thương)', 'Gợi ý AE–AG (Biện pháp bổ sung)',
                  'Áp dụng (Có / Không áp dụng / Trùng)', 'Lý do không áp dụng'], kb, [10, 8, 22, 10, 60, 30, 30, 30, 30, 30, 30, 30, 14, 30])

# 3. Trường phiếu + mức chọn (từ phiếu số 1)
a = idx(lambda l: l == 'PHIẾU SỐ'); b = idx(lambda l: l == 'PHIẾU SỐ', a + 1)
L = P[a:b]
TYPES = {'ĐÃ ĐIỀN SẴN': 'san', 'NHẬP TAY': 'text', 'CHỌN MỨC': 'chon', 'CÔNG CỤ TỰ TÍNH': 'auto'}
SEC_TITLE = {'I': 'I. KỊCH BẢN ĐE DỌA (Cột A (Mã số) đến D (Phương thức))',
             'II': 'II. KHẢ NĂNG XẢY RA – ĐÁNH GIÁ ĐE DỌA (Cột E (Ý định) đến J (Mức khả năng xảy ra))',
             'III': 'III. MỨC ĐỘ NGHIÊM TRỌNG – ĐÁNH GIÁ HẬU QUẢ (Cột K (Hậu quả về con người) đến Q (Rủi ro hiện có))',
             'IV': 'IV. BIỆN PHÁP GIẢM THIỂU ĐANG ÁP DỤNG (Cột R (Chương trình ANHK quốc gia) đến W (Tiếp nhận thông tin, cảnh báo sớm))',
             'V': 'V. MỨC ĐỘ DỄ BỊ TỔN THƯƠNG – ĐÁNH GIÁ ĐIỂM YẾU (Cột X (Khoảng trống) đến AD (Rủi ro còn lại – điều chỉnh))',
             'VI': 'VI. BIỆN PHÁP BẢO ĐẢM ANHK BỔ SUNG (Cột AE (Khắc phục điểm yếu) đến AG (Biện pháp khi đe dọa Mức 3))',
             'VII': 'VII. GHI CHÚ, CĂN CỨ (Cột AH (Ghi chú, căn cứ))'}
SEC_KEY = {'I': 'kb', 'II': 'kn', 'III': 'hq', 'IV': 'bp', 'V': 'dy', 'VI': 'bs', 'VII': ''}
SHORT = {'B': 'Trang – tên nhóm', 'C': 'Kịch bản', 'D': 'Phương thức', 'J': 'Mức khả năng xảy ra', 'O': 'Mức hậu quả',
         'P': 'Rủi ro theo thang có trọng số', 'Q': 'Rủi ro hiện có', 'AA': 'Mức độ dễ bị tổn thương',
         'AB': 'Rủi ro còn lại theo thang có trọng số', 'AC': 'Rủi ro còn lại (tính toán)'}
HINT = {'A': 'Số thứ tự kịch bản trên trang tính của công cụ A08 (BS = đề nghị bổ sung).',
        'B': 'Công cụ tự lấy tên trang tính (nhóm kịch bản).', 'D': 'Phương tiện, cách thức thực hiện kịch bản.',
        'U': 'Mức đáp ứng nhân sự thực hiện biện pháp: đủ người, đạt yêu cầu, có người thay thế khi đột xuất.',
        'V': 'Tình trạng kiểm soát chất lượng (KSCL) đối với các biện pháp ứng phó kịch bản.',
        'W': 'Đầu mối, kênh tiếp nhận, xác minh và phát cảnh báo về mối đe dọa, dấu hiệu bất thường.'}
fields, opts, sec = [], [], None
i = 0
while i < len(L):
    l = L[i]
    m = re.match(r'^(I|II|III|IV|V|VI|VII)\. ', l)
    if m: sec = m.group(1)
    elif l.startswith('Cột ') and len(l) < 9 and sec:
        col = l[4:]
        f = {'sec': sec, 'col': col, 'nhan': L[i + 1], 'loai': TYPES[L[i + 2]], 'hint': ''}
        fields.append(f); i += 3; continue
    elif fields:
        f = fields[-1]
        if l.startswith('☐ '):
            t = l[2:]; mm = re.match(r'^(RẤT CAO|CAO|TRUNG BÌNH|THẤP|RẤT THẤP|[1-5])( – (.*))?$', t)
            opts.append([f['col'], mm.group(1) if mm else t, (mm.group(3) or '') if mm else ''])
        elif l.startswith(('....', 'Gợi ý cần làm rõ', 'Ghi chú áp dụng', 'Ngày ....', 'NHÓM ', 'Kịch bản thứ')):
            pass
        elif l.startswith('⚙'):
            f['hint'] = l[2:]
        elif not f['hint'] and f['loai'] != 'san':
            f['hint'] = l
    i += 1
for f in fields:
    if f['col'] in HINT: f['hint'] = HINT[f['col']]
rows = [[SEC_TITLE[f['sec']], SEC_KEY[f['sec']], f['col'], f['nhan'][0] + f['nhan'][1:].lower() if f['nhan'].isupper() else f['nhan'],
         SHORT.get(f['col'], f['nhan']), f['loai'], f['col'] in ('J', 'O', 'AA'), f['hint']] for f in fields]
BB = {c: 'Bắt buộc' for c in 'J O AA I K L M N R S U V W Z'.split()}
BB.update({c: 'Thư ký biên tập' for c in 'E G T X Y AD AE AF AG AH'.split()})
rows = [list(r) + [BB.get(r[2], 'Không bắt buộc' if r[5] in ('text', 'chon') else '')] for r in rows]
sheet('TruongPhieu', ['Phần (Tiêu đề phần của phiếu)', 'Khóa gợi ý (kb/kn/hq/bp/dy/bs – cột gợi ý trong KichBan)', 'Cột (Chữ cột công cụ A08)',
                      'Nhãn (Tên trường)', 'Nhãn ngắn (Dùng trong bảng)', 'Loại (san = điền sẵn, text = nhập, chon = chọn mức, auto = tự tính)',
                      'Quyết định (TRUE = vào công thức)', 'Hướng dẫn điền (Hiện dưới tên trường)',
                      'Mức bắt buộc (Bắt buộc = thành viên phải chọn khi Hoàn thành; Thư ký biên tập = thành viên ghi nếu có, thư ký biên tập theo kết luận Hội đồng; Không bắt buộc)'], rows, [40, 12, 8, 30, 26, 14, 12, 90, 30])
sheet('MucChon', ['Cột (Chữ cột công cụ A08)', 'Giá trị (Mức chọn)', 'Mô tả (Tiêu chí của mức)'], opts, [10, 16, 110])

# 4. Ma trận + nguyên tắc (sheet BẢNG và 'Thang đánh giá rủi ro' của công cụ)
MUC = ['RẤT THẤP', 'THẤP', 'TRUNG BÌNH', 'CAO', 'RẤT CAO']
MT = {'RẤT CAO': ['TRUNG BÌNH', 'CAO', 'CAO', 'RẤT CAO', 'RẤT CAO'], 'CAO': ['THẤP', 'TRUNG BÌNH', 'CAO', 'CAO', 'RẤT CAO'],
      'TRUNG BÌNH': ['THẤP', 'THẤP', 'TRUNG BÌNH', 'CAO', 'CAO'], 'THẤP': ['RẤT THẤP', 'THẤP', 'THẤP', 'TRUNG BÌNH', 'CAO'],
      'RẤT THẤP': ['RẤT THẤP', 'RẤT THẤP', 'THẤP', 'THẤP', 'TRUNG BÌNH']}
sheet('MaTran', ['Dòng (J hoặc Q) \\ Cột (O hoặc AA)'] + MUC, [[k] + MT[k] for k in reversed(MUC)], [30] + [14] * 5)
sheet('ThangDanhGia', ['Mức (Rủi ro)', 'Nguyên tắc xếp hạng (Yêu cầu xử lý)', 'Màu (Mã màu hiển thị)'], [
    ['RẤT CAO', 'Yêu cầu hành động đối phó cụ thể ngay lập tức hoặc áp dụng quy trình khẩn nguy (Không chấp nhận mức độ rủi ro này).', '#ef4444'],
    ['CAO', 'Yêu cầu thực hiện các biện pháp đối phó cụ thể và thực hiện ngay trong thời gian ngắn (tuy nhiên, trong một số trường hợp đặc biệt, có thể xem xét chấp nhận mức rủi ro này).', '#f97316'],
    ['TRUNG BÌNH', 'Thông thường yêu cầu thực hiện các biện pháp đối phó cụ thể và có thể chấp nhận trong thời gian ngắn nếu điều kiện không cho phép khắc phục ngay (phân tích, quyết định từng trường hợp cụ thể được xác định bởi cơ quan có thẩm quyền).', '#f59e0b'],
    ['THẤP', 'Có thể yêu cầu thực hiện các biện pháp đối phó cụ thể, có thể tăng cường bảo đảm an ninh và giảm khả năng xảy ra.', '#84cc16'],
    ['RẤT THẤP', 'Thông thường không yêu cầu thực hiện các biện pháp đối phó cụ thể (tuy nhiên, trong một số trường hợp, cơ quan có thẩm quyền vẫn có thể yêu cầu tiếp tục giảm thiểu).', '#22c55e']],
    [14, 110, 12])

# 5. Phân công (mục 7 của tập phiếu)
s7 = idx(lambda l: l.startswith('7. Phân công')); s8 = idx(lambda l: l.startswith('8. Cách Hội đồng'))
blk = P[s7:s8]
t0 = blk.index('Nội dung chính') + 1
pc = []
j = t0
while j + 2 < len(blk) and not blk[j].startswith('•'):
    cols = re.findall(r'\b([A-Z]{1,2}) \(', blk[j + 1].split(' cho:')[0].split('. Trọng tâm')[0].split('. Mọi trang')[0])
    pc.append([blk[j], ', '.join(cols), blk[j + 1], blk[j + 2]]); j += 3
sheet('PhanCong', ['Đơn vị chuyên môn (Thành viên)', 'Cột tập trung (Chữ cột, cách nhau dấu phẩy)', 'Phạm vi rà soát (Nguyên văn)', 'Nội dung chính'],
      pc, [36, 26, 70, 70])

# 6. Hướng dẫn
H = []
def add(title, lines, loai):
    H.append([len(H) + 1, title, '\n'.join(x for x in lines if x.strip()), loai])
s3 = idx(lambda l: l.startswith('3. Ba quyết định')); s4 = idx(lambda l: l.startswith('4. Ma trận'))
add('Ba quyết định, hai kết quả tự tính và ký hiệu T, C, V, R (Mục 1.2.1 (Các khái niệm) Hướng dẫn QLRR)', P[s3 + 1:s4], 'Cách đánh giá')
s5 = idx(lambda l: l.startswith('5. Quy ước')); s6 = idx(lambda l: l.startswith('6. Thống kê'))
add('Quy ước điền phiếu', P[s5 + 1:s6], 'Cách đánh giá')
# mục 7: đoạn đầu + bảng + đoạn cuối
tbl = ['[BẢNG]Đơn vị chuyên môn (Thành viên) | Tập trung rà soát | Nội dung chính'] + [' | '.join([r[0], r[2], r[3]]) for r in pc]
tbl[-1] += '[/BẢNG]'
add('Mục 7 (Phân công rà soát trong Hội đồng)', [blk[1]] + ['\n'.join(tbl)] + blk[j:], 'Cách đánh giá')
bt = idx(lambda l: l.startswith('Bảng tra nhanh'), s8)
add('Mục 8 (Cách Hội đồng đánh giá nhanh, khoa học, chặt chẽ) – 8.1 (Năm nguyên tắc), 8.2 (Quy trình 4 bước), 8.3 (Lưu ý từ phiên họp 12/12)', P[s8 + 1:bt], 'Cách đánh giá')
ex = idx(lambda l: l.startswith('Mục 2.1 – '), bt)
rows_bt = P[bt + 4:ex]
tb = ['[BẢNG]Cột (Ý nghĩa) | Nội dung | Mục dẫn chiếu trong Hướng dẫn QLRR (Nội dung)']
for k in range(0, len(rows_bt) - 2, 3): tb.append(' | '.join(rows_bt[k:k + 3]))
tb[-1] += '[/BẢNG]'
add('Bảng tra nhanh: cột trên phiếu và mục dẫn chiếu trong Hướng dẫn QLRR', ['\n'.join(tb)], 'Cách đánh giá')
# trích theo cột
end = idx(lambda l: l.startswith('NHÓM 1/'), ex)
body = P[ex:end]; secT = None; buf = []
def flush():
    if secT: add(secT, buf, 'Trích theo cột')
k = 0
while k < len(body):
    l = body[k]
    if (re.match(r'^(Mục \d|\d\.\d+\.\d+\. )', l) and not l.startswith('2.1.8.') and not re.match(r'^2\.\d\.\d\.\d\. ', l)) or l.startswith('2.1.5.'):
        flush(); secT = l; buf = []
    elif l == 'Mức độ' and k + 1 < len(body) and body[k + 1] == 'Người':
        rr = ['Mức độ | Người | Kinh tế | Khác']; q = k + 4
        while q < len(body) and not body[q].startswith('Ghi chú'):
            cells = [body[q]]; q += 1
            while q < len(body) and body[q] not in ('Cao', 'Trung bình', 'Thấp', 'Rất thấp') and not body[q].startswith('Ghi chú'):
                cells.append(body[q]); q += 1
            rr.append(' | '.join(cells))
        buf.append('[BẢNG]' + '\n'.join(rr) + '[/BẢNG]'); k = q; continue
    else:
        buf.append(l)
    k += 1
flush()
# toàn văn Tài liệu 7 (bản nhận dạng chữ)
T = open(tl7_txt, encoding='utf-8').read().split('\n')
def find(prefix, after=0): return next(i for i in range(after, len(T)) if T[i].strip().startswith(prefix))
CUT = [('1. KHÁI QUÁT', 'Mục 1 (Khái quát về quản lý rủi ro ANHK) – 1.1 (Sự cần thiết), 1.2 (Các khái niệm)'),
       ('1.3. Tóm tắt', 'Mục 1.3 (Tóm tắt quy trình quản lý rủi ro ANHK), 1.4 (Hệ thống quản lý rủi ro ANHK của Việt Nam)'),
       ('2.1. Xác định bối cảnh', 'Mục 2.1 (Xác định bối cảnh)'), ('2.2. Nhận diện', 'Mục 2.2 (Nhận diện rủi ro)'),
       ('2.3. Phân tích', 'Mục 2.3 (Phân tích rủi ro)'), ('2.4. Xác định', 'Mục 2.4 (Xác định rủi ro)'),
       ('2.5. Giảm thiểu', 'Mục 2.5 (Giảm thiểu rủi ro)'), ('2.6. Trao', 'Mục 2.6 (Trao đổi thông tin và tham vấn)'),
       ('2.7. Giám sát', 'Mục 2.7 (Giám sát và xem xét)'), ('3. TÔ CHỨC', 'Mục 3 (Tổ chức đánh giá rủi ro ANHK theo phạm vi áp dụng) – 3.1, 3.2'),
       ('3.3. Đánh giá', 'Mục 3.3 (Đánh giá rủi ro ANHK tại cảng hàng không), 3.4 và phụ lục mẫu báo cáo')]
start = find('1. KHÁI QUÁT', 100)
pos = []
for pre, title in CUT:
    p = find(pre, pos[-1][0] + 1 if pos else start); pos.append((p, title))
for n, (p, title) in enumerate(pos):
    e = pos[n + 1][0] if n + 1 < len(pos) else len(T)
    add('Toàn văn – ' + title, [x for x in T[p:e]][:5000], 'Toàn văn')
for h in H: h[2] = h[2][:49000]
sheet('HuongDan', ['TT (Thứ tự)', 'Tiêu đề mục (kèm nội dung trong ngoặc)', 'Nội dung', 'Loại (Cách đánh giá / Trích theo cột / Toàn văn)'], H, [6, 60, 110, 18])

# 7. Tài khoản (dòng quản trị viên)
def bam(salt, pw):
    v = salt + '|' + pw
    for _ in range(300):
        v = base64.b64encode(hashlib.sha256((v + salt).encode('utf-8')).digest()).decode()
    return v
pw = os.environ.get('ADMIN_PW', '')
tv = []
if pw:
    salt = uuid.uuid4().hex; tv.append(['admin', 'Quản trị viên', 'Thư ký Hội đồng', '', 'admin', salt, bam(salt, pw), True, '', ''])
sheet('ThanhVien', ['Tài khoản (Tên đăng nhập)', 'Họ tên (Thành viên Hội đồng)', 'Chức vụ, đơn vị (Nơi công tác)',
                    'Đơn vị chuyên môn (Theo sheet PhanCong)', 'Vai trò (admin / member)', 'Muối (Dùng để băm mật khẩu)',
                    'Băm mật khẩu (SHA-256)', 'Kích hoạt (TRUE = được đăng nhập)', 'Ngày tạo (Thời điểm)', 'Đăng nhập gần nhất (Thời điểm)'],
      tv, [16, 26, 26, 30, 10, 12, 12, 10, 18, 18])
wb['ThanhVien'].column_dimensions['A'].number_format = '@'
wb.save(out)
print(len(kb), 'kịch bản;', len(fields), 'trường;', len(opts), 'mức chọn;', len(pc), 'đơn vị phân công;', len(H), 'mục hướng dẫn; admin', 'có' if pw else 'KHÔNG')
