# Chuyển file khởi tạo .xlsx thành seed.json cho bộ kiểm thử: {tên trang: [[ô,...],...]}
# Dùng: python3 -I seed_to_json.py <seed.xlsx> <seed.json>
import json, sys
from openpyxl import load_workbook
wb = load_workbook(sys.argv[1], data_only=True)
out = {ws.title: [["" if v is None else v for v in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets}
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, default=str)
