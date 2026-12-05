# Ôn GMAT Focus – web tự thích nghi

Link (sau khi merge vào `main`): https://thinhnextgen2025.github.io/hoc-tieng-anh/gmat/

## Có gì
- **Chẩn đoán** 21 câu thích ứng (7 Quant, 7 Verbal, 7 DI) → điểm ước tính 205–805 và từng phần 60–90.
- **Lộ trình hằng ngày** tự sinh theo thời gian rảnh, ngày thi và điểm yếu: ôn câu sai đến hạn, chiến lược dạng yếu nhất, luyện trọng tâm 2 dạng yếu nhất, bộ hỗn hợp tính giờ, mock định kỳ (dày hơn khi gần ngày thi).
- **Lặp lại ngắt quãng**: câu sai (và câu đúng nhưng quá chậm) quay lại sau 1 → 3 → 7 → 14 → 30 ngày.
- **Điểm yếu theo 20 dạng câu** (mô hình IRT/Elo), ghi lý do sai (hổng kiến thức, đọc sai, tính nhầm, hết giờ, dính bẫy).
- **Mock test** thích ứng: đầy đủ (3 × 45 phút, 64 câu) hoặc mini (31 câu), chọn thứ tự phần, đánh dấu, sửa tối đa 3 đáp án/phần.
- Đủ định dạng Data Insights: Data Sufficiency, Table Analysis (bảng sắp xếp được), Two-Part, Graphics Interpretation (biểu đồ), Multi-Source Reasoning (nhiều tab).

Tất cả câu hỏi là **tự soạn** theo phong cách GMAT, không chép đề GMAC/Official Guide. Số liệu trong bảng/biểu đồ là giả định.

## Thêm câu hỏi (web tự cập nhật)
1. Tạo file mới trong `bank/`, ví dụ `bank/quant-2.json`, cùng định dạng các file sẵn có.
2. Thêm tên file vào `packs` trong `bank/index.json` và đổi `version`.
3. Web luôn tải bản mới nhất khi mở; tiến độ cũ được giữ nguyên.

Hoặc ngay trên web: **Cài đặt → Chép lệnh nhờ AI soạn câu theo điểm yếu** → dán vào Claude/ChatGPT → dán kết quả vào **Thêm câu hỏi (JSON)** (chỉ lưu trên máy đó).

Định dạng câu (`a` tính từ 0):
- `mc`: `{"id","t","d","f":"mc","q","ch":[…5],"a","e"}` (RC/MSR thêm `"p":"<id đoạn văn>"`)
- `ds`: `{"f":"ds","q","s1","s2","a"}` với a: 0 = chỉ (1), 1 = chỉ (2), 2 = cả hai, 3 = mỗi cái, 4 = không đủ
- `yn`: `{"f":"yn","q","table":{cols,rows},"cols":["True","False"],"rows":[{"t","a"}]}`
- `tpa`: `{"f":"tpa","q","cols":[2 cột],"opts":[…],"a":[i,j]}`
- `gi`: `{"f":"gi","q","chart":{type:bar|line|scatter,x,series},"text":"… {0} … {1}","blanks":[{"o":[…],"a"}]}`

Mã dạng `t`: q_num, q_pct, q_alg, q_word, q_comb, cr_str, cr_wkn, cr_asm, cr_inf, cr_eval, cr_bold, cr_para, rc_main, rc_det, rc_inf, di_ds, di_ta, di_tpa, di_gi, di_msr. Độ khó `d` 1–5 (4 ≈ mức 655–705).

## Dữ liệu cá nhân
Tiến độ lưu trong trình duyệt (`localStorage`, khoá `gmat_focus_v1`). Đổi máy: Cài đặt → Tải file sao lưu → nạp ở máy mới.
