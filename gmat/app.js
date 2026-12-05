'use strict';
/* =========================================================
   Ôn GMAT Focus – web tự thích nghi
   Ngân hàng câu hỏi: bank/index.json -> các gói *.json (sửa/thêm file là web tự cập nhật)
   Tiến độ: localStorage (gmat_focus_v1)
   ========================================================= */

/* ---------- Cấu hình đề thi GMAT Focus ---------- */
const SEC = {
  Q: { n: 'Quant', full: 'Quantitative Reasoning', q: 21, min: 45, tpq: 128 },
  V: { n: 'Verbal', full: 'Verbal Reasoning', q: 23, min: 45, tpq: 117 },
  DI: { n: 'Data Insights', full: 'Data Insights', q: 20, min: 45, tpq: 135 }
};
const TYPES = {
  q_num: { s: 'Q', n: 'Số học & tính chất số', w: 1 },
  q_pct: { s: 'Q', n: 'Phần trăm, tỉ lệ, thống kê', w: 1 },
  q_alg: { s: 'Q', n: 'Đại số, phương trình, bất PT', w: 1.2 },
  q_word: { s: 'Q', n: 'Bài toán lời văn (tốc độ, công việc, hỗn hợp)', w: 1.1 },
  q_comb: { s: 'Q', n: 'Tổ hợp & xác suất', w: 0.8 },
  cr_str: { s: 'V', n: 'CR – Củng cố (Strengthen)', w: 0.8 },
  cr_wkn: { s: 'V', n: 'CR – Làm yếu (Weaken)', w: 0.9 },
  cr_asm: { s: 'V', n: 'CR – Giả định (Assumption)', w: 0.9 },
  cr_inf: { s: 'V', n: 'CR – Suy luận (Inference)', w: 0.7 },
  cr_eval: { s: 'V', n: 'CR – Đánh giá lập luận (Evaluate)', w: 0.6 },
  cr_bold: { s: 'V', n: 'CR – Vai trò câu in đậm (Boldface)', w: 0.5 },
  cr_para: { s: 'V', n: 'CR – Giải thích nghịch lý (Paradox)', w: 0.6 },
  rc_main: { s: 'V', n: 'RC – Ý chính, mục đích', w: 0.8 },
  rc_det: { s: 'V', n: 'RC – Chi tiết', w: 0.8 },
  rc_inf: { s: 'V', n: 'RC – Suy luận, vai trò đoạn', w: 1 },
  di_ds: { s: 'DI', n: 'Data Sufficiency', w: 1.3 },
  di_ta: { s: 'DI', n: 'Table Analysis', w: 0.8 },
  di_tpa: { s: 'DI', n: 'Two-Part Analysis', w: 0.9 },
  di_gi: { s: 'DI', n: 'Graphics Interpretation', w: 0.8 },
  di_msr: { s: 'DI', n: 'Multi-Source Reasoning', w: 0.9 }
};
const DS_OPTS = [
  'Chỉ (1) đủ để trả lời; (2) riêng nó không đủ.',
  'Chỉ (2) đủ để trả lời; (1) riêng nó không đủ.',
  'Phải dùng CẢ HAI (1) và (2) mới đủ; riêng từng cái không đủ.',
  'MỖI điều kiện riêng lẻ đều đủ.',
  'Cả (1) và (2) gộp lại vẫn KHÔNG đủ.'
];
const REASONS = { gap: 'Hổng kiến thức', read: 'Đọc sai / hiểu sai đề', calc: 'Tính nhầm, ẩu', time: 'Hết giờ, đoán', trap: 'Dính bẫy đáp án' };
const SRS_INT = [1, 3, 7, 14, 30];
const L = 'ABCDEFGH';

/* ---------- Ngân hàng câu hỏi ---------- */
let BANK = { ver: '', qs: [], Q: {}, P: {}, notes: {}, packs: [] };

function validQ(q) {
  if (!q || !q.id || !TYPES[q.t] || !(q.d >= 1 && q.d <= 5)) return false;
  switch (q.f) {
    case 'mc': return Array.isArray(q.ch) && q.ch.length >= 2 && Number.isInteger(q.a) && q.a < q.ch.length;
    case 'ds': return q.s1 && q.s2 && Number.isInteger(q.a) && q.a >= 0 && q.a <= 4;
    case 'yn': return Array.isArray(q.rows) && q.rows.length && q.rows.every(r => r.t && (r.a === 0 || r.a === 1));
    case 'tpa': return Array.isArray(q.opts) && Array.isArray(q.cols) && q.cols.length === 2 && Array.isArray(q.a) && q.a.length === 2;
    case 'gi': return q.text && Array.isArray(q.blanks) && q.blanks.every(b => Array.isArray(b.o) && Number.isInteger(b.a));
  }
  return false;
}
function addPack(pk, src) {
  let added = 0, bad = 0;
  (pk.passages || []).forEach(p => { if (p && p.id) BANK.P[p.id] = p; });
  (pk.questions || []).forEach(q => {
    if (!validQ(q)) { bad++; console.warn('Câu hỏi lỗi định dạng, bỏ qua:', q && q.id); return; }
    q.src = src;
    if (!BANK.Q[q.id]) BANK.qs.push(q);
    else BANK.qs[BANK.qs.indexOf(BANK.Q[q.id])] = q;
    BANK.Q[q.id] = q; added++;
  });
  if (pk.notes) Object.assign(BANK.notes, pk.notes);
  return { added, bad };
}
async function loadBank() {
  const nc = '?v=' + Date.now();
  const idx = await fetch('bank/index.json' + nc).then(r => r.json());
  BANK.ver = idx.version || '';
  const packs = await Promise.all(idx.packs.map(f => fetch('bank/' + f + nc).then(r => r.json()).then(j => [f, j]).catch(e => { console.warn('Không tải được', f, e); return null; })));
  packs.filter(Boolean).forEach(([f, j]) => { addPack(j, f); BANK.packs.push(f); });
  (S.extra || []).forEach((pk, i) => addPack(pk, 'tự thêm #' + (i + 1)));
}
const qOf = id => BANK.Q[id];
const secOf = q => TYPES[q.t].s;

/* ---------- Lưu trữ ---------- */
const KEY = 'gmat_focus_v1';
function def() {
  return {
    v: 1, created: today(), target: 675, exam: '', mins: 60, order: 'Q,V,DI',
    diag: null, sec: { Q: { th: 0, n: 0 }, V: { th: 0, n: 0 }, DI: { th: 0, n: 0 } }, ty: {},
    hist: {}, rev: {}, errs: [], log: {}, mocks: [], read: {}, plan: null, extra: []
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) { const d = def(); return Object.assign(d, s, { sec: Object.assign(d.sec, s.sec) }); } } catch (e) { }
  return def();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Không lưu được tiến độ: ' + e.message); } }

/* ---------- Tiện ích ---------- */
const $ = s => document.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// Nội dung câu hỏi cho phép HTML cơ bản; gỡ script/thuộc tính on* cho an toàn (gói câu tự thêm)
function safe(h) { return String(h == null ? '' : h).replace(/<\s*\/?\s*(script|iframe|object|embed|style|link|meta)[^>]*>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, ''); }
function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(ds, n) { const [y, m, d] = ds.split('-').map(Number); return today(new Date(y, m - 1, d + n)); }
function daysBetween(a, b) { const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number); return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 864e5); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function pct(x) { return x == null || isNaN(x) ? '–' : Math.round(x * 100) + '%'; }
function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function toast(msg, ms) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms || 2600); }
function openModal(html) { $('#modal').innerHTML = '<div class="sheet">' + html + '</div>'; $('#modal').classList.add('show'); }
function closeModal() { $('#modal').classList.remove('show'); }

/* ---------- Mô hình năng lực (IRT/Elo đơn giản) ---------- */
// Độ khó câu d=1..5 -> b = d-3. Năng lực th. Xác suất đúng P = 1/(1+e^(-1.3(th-b)))
const bOf = q => q.d - 3;
const P = (th, b) => 1 / (1 + Math.exp(-1.3 * (th - b)));
const secScore = th => clamp(Math.round(76 + 6 * th), 60, 90);
function totalScore(sc) { const sum = sc.Q + sc.V + sc.DI; return clamp(205 + Math.round((sum - 180) * 600 / 90 / 10) * 10, 205, 805); }
function targetTh() { const sum = (S.target - 205) * 90 / 600 + 180; return (sum / 3 - 76) / 6; }
function targetSec() { return Math.round((S.target - 205) * 90 / 600 / 3 + 60); }
function estScores() { const sc = {}; for (const s in SEC) sc[s] = secScore(S.sec[s].th); sc.total = totalScore(sc); return sc; }
function elo(o, b, ok, k0) { o.n = (o.n || 0) + 1; const k = Math.max(0.12, k0 / Math.sqrt(1 + o.n / 4)); o.th = clamp(o.th + k * ((ok ? 1 : 0) - P(o.th, b)), -3, 3.5); }
function typeTh(t) { const o = S.ty[t], st = S.sec[TYPES[t].s].th; if (!o || !o.n) return st; const w = Math.min(1, o.n / 8); return w * o.th + (1 - w) * st; }
function mastery(t) { return P(typeTh(t), 1); } // xác suất làm đúng câu độ khó 4 (≈ mức 655–705)
function mle(resp, m, s) {
  let best = m, bl = -1e9;
  for (let th = -3; th <= 3.5; th += 0.05) {
    let l = -((th - m) ** 2) / (2 * s * s);
    resp.forEach(r => { const p = P(th, r.b); l += r.ok ? Math.log(p) : Math.log(1 - p); });
    if (l > bl) { bl = l; best = th; }
  }
  return best;
}
function hasData() { return !!S.diag || Object.values(S.sec).reduce((a, o) => a + o.n, 0) >= 30; }

/* ---------- Ghi nhận kết quả ---------- */
function record(q, ok, secs, mode, ans) {
  const id = q.id, d = today(), sec = secOf(q);
  const h = S.hist[id] || (S.hist[id] = { n: 0, c: 0 });
  h.n++; if (ok) h.c++; h.last = d; h.ok = ok; h.t = Math.round(secs);
  if (mode !== 'mock') {
    elo(S.sec[sec], bOf(q), ok, mode === 'diag' ? 0.9 : 0.5);
    S.ty[q.t] = S.ty[q.t] || { th: S.sec[sec].th, n: 0 };
    elo(S.ty[q.t], bOf(q), ok, 0.7);
  }
  const lg = S.log[d] || (S.log[d] = { n: 0, c: 0, s: 0 });
  lg.n++; if (ok) lg.c++; lg.s += Math.round(secs);
  // Lặp lại ngắt quãng cho câu sai / câu đúng nhưng quá chậm
  const r = S.rev[id];
  if (mode === 'rev' && r) {
    if (ok) { r.box++; if (r.box >= SRS_INT.length) delete S.rev[id]; else r.due = addDays(d, SRS_INT[r.box]); }
    else { r.box = 0; r.due = addDays(d, 1); }
  } else if (!ok) S.rev[id] = { box: 0, due: addDays(d, 1) };
  else if (secs > SEC[sec].tpq * 1.6 && !r) S.rev[id] = { box: 1, due: addDays(d, 3), slow: 1 };
  if (!ok) S.errs.push({ id, d, t: q.t, r: '' });
  if (S.errs.length > 600) S.errs = S.errs.slice(-600);
  save();
}
function dueList() { const d = today(); return Object.keys(S.rev).filter(id => qOf(id) && S.rev[id].due <= d).sort((a, b) => S.rev[a].due < S.rev[b].due ? -1 : 1); }

/* ---------- Chọn câu hỏi ---------- */
function score4pick(q, tb) {
  const h = S.hist[q.id];
  let s = Math.abs(bOf(q) - tb) + Math.random() * 0.6;
  if (h) s += (h.ok ? 3 : 1.5) + (daysBetween(h.last, today()) < 14 ? 2 : 0);
  return s;
}
// chọn n câu theo dạng, độ khó gần tb; câu cùng đoạn văn được xếp liền nhau
function pickQs(types, n, tb, exclude) {
  exclude = exclude || new Set();
  const pool = BANK.qs.filter(q => types.includes(q.t) && !exclude.has(q.id)).map(q => [score4pick(q, tb), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const out = [];
  for (const q of pool) {
    if (out.length >= n) break;
    if (out.includes(q)) continue;
    if (q.p) { // kéo cả nhóm cùng đoạn (tối đa vượt 2 câu)
      const sib = pool.filter(x => x.p === q.p && !out.includes(x));
      if (out.length + sib.length > n + 2) { out.push(q); continue; }
      sib.sort((a, b) => a.id < b.id ? -1 : 1).forEach(x => out.push(x));
    } else out.push(q);
  }
  return out.map(q => q.id);
}
function typesOfSec(s) { return Object.keys(TYPES).filter(t => TYPES[t].s === s && BANK.qs.some(q => q.t === t)); }
function recentErrRate(t) { const since = addDays(today(), -21); const e = S.errs.filter(x => x.t === t && x.d >= since).length; let n = 0; for (const id in S.hist) { const q = qOf(id); if (q && q.t === t && S.hist[id].last >= since) n++; } return n ? e / Math.max(n, 3) : 0; }
function weakTypes() {
  const tt = targetTh();
  return Object.keys(TYPES).filter(t => BANK.qs.some(q => q.t === t))
    .map(t => [t, (tt - typeTh(t)) * TYPES[t].w + recentErrRate(t) * 0.8 + ((S.ty[t] && S.ty[t].n) ? 0 : 0.15)])
    .sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

/* ---------- Lộ trình ---------- */
function daysToExam() { return S.exam ? daysBetween(today(), S.exam) : null; }
function phase() {
  const d = daysToExam();
  if (d == null) return { k: 'base', n: 'Chưa đặt ngày thi', tip: 'Vào Cài đặt chọn ngày thi để lộ trình tự chia giai đoạn.' };
  if (d < 0) return { k: 'done', n: 'Đã qua ngày thi', tip: 'Cập nhật ngày thi mới nếu anh thi lại (Superscore lấy điểm phần tốt nhất).' };
  if (d <= 21) return { k: 'sprint', n: 'Nước rút · còn ' + d + ' ngày', tip: 'Mock 2 lần/tuần, ôn kỹ câu sai, giữ nhịp thời gian, không học dạng mới.' };
  if (d <= 56) return { k: 'build', n: 'Tăng tốc · còn ' + d + ' ngày', tip: 'Luyện tính giờ theo bộ hỗn hợp, mock mỗi tuần, đánh vào 2 dạng yếu nhất.' };
  return { k: 'base', n: 'Nền tảng · còn ' + d + ' ngày', tip: 'Học chiến lược từng dạng, luyện theo dạng, chưa cần ép giờ quá sớm.' };
}
function lastMockDays() { if (!S.mocks.length) return 999; return daysBetween(S.mocks[S.mocks.length - 1].date, today()); }
function mockDue() { const ph = phase().k; const gap = ph === 'sprint' ? 3 : ph === 'build' ? 6 : 9; return S.diag && daysBetween(S.diag.date, today()) >= 3 && lastMockDays() >= gap; }
function buildPlan() {
  const items = [];
  if (!S.diag) { items.push({ k: 'diag' }); return { date: today(), items }; }
  let used = 0; const B = S.mins, ph = phase().k;
  const dow = new Date().getDay();
  if (mockDue()) {
    const full = B >= 120 || ((dow === 0 || dow === 6) && B >= 90);
    items.push({ k: 'mock', kind: full ? 'full' : 'mini' }); used += full ? 140 : 70;
  }
  const due = dueList().length;
  if (due) { const n = Math.min(due, Math.max(3, Math.ceil(B * 0.3 / 2.2))); items.push({ k: 'rev', n }); used += n * 2.2; }
  const weak = weakTypes();
  if (used < B) {
    const w0 = weak[0];
    if (w0 && (!S.read[w0] || daysBetween(S.read[w0], today()) >= 10)) { items.push({ k: 'note', t: w0 }); used += 5; }
    const doy = Math.floor(Date.now() / 864e5);
    if (B - used >= 30 && (ph !== 'base' || doy % 2 === 0)) { items.push({ k: 'mixed', n: 10 }); used += 25; }
    const rem = B - used;
    if (rem >= 8) {
      const n = Math.max(3, Math.floor(rem / 2.6));
      const n0 = Math.max(3, Math.round(n * 0.6)), n1 = Math.max(0, n - n0);
      items.push({ k: 'focus', t: weak[0], n: n0 });
      if (n1 >= 3 && weak[1]) items.push({ k: 'focus', t: weak[1], n: n1 });
    }
  }
  return { date: today(), items };
}
function getPlan() { if (!S.plan || S.plan.date !== today()) { S.plan = buildPlan(); save(); } return S.plan; }
function markDone(k, t) { const p = getPlan(); const it = p.items.find(x => x.k === k && !x.done && (t == null || x.t === t)); if (it) { it.done = 1; save(); } }

/* =========================================================
   Hiển thị câu hỏi
   ========================================================= */
function tableHTML(tb, sortable) {
  const id = 'tb' + Math.random().toString(36).slice(2, 7);
  let h = '<div class="tblwrap"><table class="data" id="' + id + '"><thead><tr>' + tb.cols.map((c, i) => '<th ' + (sortable ? 'data-i="' + i + '" title="Bấm để sắp xếp"' : '') + '>' + esc(c) + (sortable ? ' ⇅' : '') + '</th>').join('') + '</tr></thead><tbody>';
  h += tb.rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('');
  return h + '</tbody></table></div>';
}
function bindSort(root) {
  root.querySelectorAll('table.data th[data-i]').forEach(th => th.onclick = () => {
    const tbl = th.closest('table'), i = +th.dataset.i, body = tbl.tBodies[0];
    const dir = th.dataset.dir === 'a' ? 'd' : 'a'; tbl.querySelectorAll('th').forEach(x => delete x.dataset.dir); th.dataset.dir = dir;
    const val = s => { const n = parseFloat(String(s).replace(/[,%$]/g, '')); return isNaN(n) ? s : n; };
    [...body.rows].sort((a, b) => { const x = val(a.cells[i].textContent), y = val(b.cells[i].textContent); const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); return dir === 'a' ? c : -c; }).forEach(r => body.appendChild(r));
  });
}
function chartSVG(c) {
  const W = 560, H = 300, m = { l: 52, r: 16, t: c.title ? 30 : 14, b: 46 };
  const cols = ['#1e3a8a', '#f59e0b', '#0d9488', '#dc2626', '#9333ea'];
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  let ys = [], xs = [];
  c.series.forEach(s => s.data.forEach(d => { if (c.type === 'scatter') { xs.push(d[0]); ys.push(d[1]); } else ys.push(d); }));
  const ymin = c.ymin != null ? c.ymin : Math.min(0, ...ys), ymax = c.ymax != null ? c.ymax : Math.max(...ys) * 1.1;
  const Y = v => m.t + ih - (v - ymin) / (ymax - ymin) * ih;
  let g = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-size="12" font-family="system-ui,sans-serif">';
  if (c.title) g += '<text x="' + W / 2 + '" y="18" text-anchor="middle" font-weight="600">' + esc(c.title) + '</text>';
  const ticks = 5;
  for (let i = 0; i <= ticks; i++) { const v = ymin + (ymax - ymin) * i / ticks, y = Y(v); g += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '" stroke="#e2e8f0"/><text x="' + (m.l - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#64748b">' + (+v.toFixed(1)) + '</text>'; }
  if (c.yLabel) g += '<text transform="translate(12,' + (m.t + ih / 2) + ') rotate(-90)" text-anchor="middle" fill="#64748b">' + esc(c.yLabel) + '</text>';
  if (c.xLabel) g += '<text x="' + (m.l + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" fill="#64748b">' + esc(c.xLabel) + '</text>';
  if (c.type === 'scatter') {
    const xmin = c.xmin != null ? c.xmin : Math.min(...xs), xmax = c.xmax != null ? c.xmax : Math.max(...xs);
    const X = v => m.l + (v - xmin) / (xmax - xmin) * iw;
    for (let i = 0; i <= ticks; i++) { const v = xmin + (xmax - xmin) * i / ticks; g += '<text x="' + X(v) + '" y="' + (m.t + ih + 16) + '" text-anchor="middle" fill="#64748b">' + (+v.toFixed(1)) + '</text>'; }
    c.series.forEach((s, si) => s.data.forEach(d => g += '<circle cx="' + X(d[0]) + '" cy="' + Y(d[1]) + '" r="4.5" fill="' + cols[si] + '" opacity=".85"/>'));
  } else {
    const n = c.x.length, bw = iw / n;
    c.x.forEach((lab, i) => g += '<text x="' + (m.l + bw * i + bw / 2) + '" y="' + (m.t + ih + 16) + '" text-anchor="middle" fill="#334155">' + esc(lab) + '</text>');
    c.series.forEach((s, si) => {
      if (c.type === 'bar') { const k = c.series.length, w = bw * 0.7 / k; s.data.forEach((v, i) => { const x = m.l + bw * i + bw * 0.15 + w * si; g += '<rect x="' + x + '" y="' + Y(Math.max(v, ymin)) + '" width="' + (w - 2) + '" height="' + Math.abs(Y(v) - Y(ymin)) + '" fill="' + cols[si] + '"/>'; }); }
      else { g += '<polyline fill="none" stroke="' + cols[si] + '" stroke-width="2.5" points="' + s.data.map((v, i) => (m.l + bw * i + bw / 2) + ',' + Y(v)).join(' ') + '"/>' + s.data.map((v, i) => '<circle cx="' + (m.l + bw * i + bw / 2) + '" cy="' + Y(v) + '" r="3.5" fill="' + cols[si] + '"/>').join(''); }
    });
  }
  if (c.series.length > 1 || c.series[0].name) c.series.forEach((s, si) => g += '<rect x="' + (m.l + 8 + si * 130) + '" y="' + (m.t + 4) + '" width="10" height="10" fill="' + cols[si] + '"/><text x="' + (m.l + 22 + si * 130) + '" y="' + (m.t + 13) + '">' + esc(s.name || '') + '</text>');
  return g + '</svg>';
}
function blockHTML(o) { // nội dung có thể gồm html, bảng, biểu đồ
  let h = '';
  if (o.html) h += safe(o.html);
  if (o.table) h += tableHTML(o.table, o.sortable !== false);
  if (o.chart) h += chartSVG(o.chart);
  if (o.html2) h += safe(o.html2);
  return h;
}
function passageHTML(p) {
  if (!p) return '';
  let h = '<div class="psg">';
  if (p.title) h += '<div class="qmeta">' + esc(p.title) + '</div>';
  if (p.tabs) {
    h += '<div class="tabs">' + p.tabs.map((t, i) => '<button data-tab="' + i + '" class="' + (i ? '' : 'on') + '">' + esc(t.name) + '</button>').join('') + '</div>';
    h += p.tabs.map((t, i) => '<div class="tabc" data-tab="' + i + '"' + (i ? ' hidden' : '') + '>' + blockHTML(t) + '</div>').join('');
  } else h += blockHTML(p);
  return h + '</div>';
}
function bindPassage(root) {
  root.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    const ps = b.closest('.psg'); ps.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    ps.querySelectorAll('.tabc').forEach(x => x.hidden = x.dataset.tab !== b.dataset.tab);
  });
  bindSort(root);
}
function stemHTML(q) {
  let h = '<div class="stem">' + safe(q.q || '');
  if (q.table || q.chart) h += blockHTML({ table: q.table, chart: q.chart, sortable: q.f === 'yn' });
  if (q.f === 'ds') h += '<span class="st">(1) ' + safe(q.s1) + '</span><span class="st">(2) ' + safe(q.s2) + '</span>';
  return h + '</div>';
}
function answerHTML(q, ans, show) {
  // show: null | {ok:bool} -> tô màu đáp án đúng/sai
  const f = q.f;
  if (f === 'mc' || f === 'ds') {
    const ch = f === 'ds' ? DS_OPTS : q.ch;
    return '<div class="opts">' + ch.map((c, i) => {
      let cl = 'opt'; if (ans === i) cl += ' sel';
      if (show) { if (i === q.a) cl += ' ok'; else if (ans === i) cl += ' no'; }
      return '<button class="' + cl + '" data-i="' + i + '"' + (show ? ' disabled' : '') + '><b>' + L[i] + '</b><span>' + safe(c) + '</span></button>';
    }).join('') + '</div>';
  }
  if (f === 'yn') {
    const cols = q.cols || ['Yes', 'No'];
    ans = ans || [];
    return '<table class="yn"><tr><th class="c">' + esc(cols[0]) + '</th><th class="c">' + esc(cols[1]) + '</th><th></th></tr>' + q.rows.map((r, i) => {
      const cl = show ? (ans[i] === r.a ? 'rok' : 'rno') : '';
      return '<tr class="' + cl + '">' + [0, 1].map(v => '<td class="c"><input type="radio" name="yn' + i + '" data-r="' + i + '" value="' + v + '"' + (ans[i] === v ? ' checked' : '') + (show ? ' disabled' : '') + '>' + (show && r.a === v ? ' ✓' : '') + '</td>').join('') + '<td>' + safe(r.t) + '</td></tr>';
    }).join('') + '</table>';
  }
  if (f === 'tpa') {
    ans = ans || [];
    return '<table class="yn"><tr><th class="c">' + esc(q.cols[0]) + '</th><th class="c">' + esc(q.cols[1]) + '</th><th></th></tr>' + q.opts.map((o, i) => {
      let cl = ''; if (show && (q.a[0] === i || q.a[1] === i)) cl = 'rok'; else if (show && (ans[0] === i || ans[1] === i)) cl = 'rno';
      return '<tr class="' + cl + '">' + [0, 1].map(c => '<td class="c"><input type="radio" name="tp' + c + '" data-c="' + c + '" value="' + i + '"' + (ans[c] === i ? ' checked' : '') + (show ? ' disabled' : '') + '>' + (show && q.a[c] === i ? ' ✓' : '') + '</td>').join('') + '<td>' + safe(o) + '</td></tr>';
    }).join('') + '</table>';
  }
  if (f === 'gi') {
    ans = ans || [];
    return '<div class="stem">' + safe(q.text).replace(/\{(\d+)\}/g, (m, k) => {
      const b = q.blanks[+k]; if (!b) return m;
      const cl = show ? (ans[k] === b.a ? ' ok' : ' no') : '';
      return '<select class="gi' + cl + '" data-b="' + k + '"' + (show ? ' disabled' : '') + '><option value="">Chọn…</option>' + b.o.map((o, i) => '<option value="' + i + '"' + (ans[k] === i ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' + (show && ans[k] !== b.a ? ' <b style="color:var(--ok)">→ ' + esc(b.o[b.a]) + '</b>' : '');
    }) + '</div>';
  }
  return '';
}
function complete(q, a) {
  if (q.f === 'mc' || q.f === 'ds') return Number.isInteger(a);
  if (!a) return false;
  if (q.f === 'yn') return q.rows.every((r, i) => a[i] === 0 || a[i] === 1);
  if (q.f === 'tpa') return Number.isInteger(a[0]) && Number.isInteger(a[1]);
  if (q.f === 'gi') return q.blanks.every((b, i) => Number.isInteger(a[i]));
  return false;
}
function grade(q, a) {
  if (!complete(q, a)) return false;
  if (q.f === 'mc' || q.f === 'ds') return a === q.a;
  if (q.f === 'yn') return q.rows.every((r, i) => a[i] === r.a);
  if (q.f === 'tpa') return a[0] === q.a[0] && a[1] === q.a[1];
  if (q.f === 'gi') return q.blanks.every((b, i) => a[i] === b.a);
}
function bindAnswer(root, q, get, set) {
  root.querySelectorAll('.opt[data-i]').forEach(b => b.onclick = () => { set(+b.dataset.i); root.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); });
  root.querySelectorAll('input[data-r]').forEach(inp => inp.onchange = () => { const a = (get() || []).slice(); a[+inp.dataset.r] = +inp.value; set(a); });
  root.querySelectorAll('input[data-c]').forEach(inp => inp.onchange = () => { const a = (get() || []).slice(); a[+inp.dataset.c] = +inp.value; set(a); });
  root.querySelectorAll('select.gi').forEach(sl => sl.onchange = () => { const a = (get() || []).slice(); a[+sl.dataset.b] = sl.value === '' ? undefined : +sl.value; set(a); });
}
function qMeta(q) { return '<span class="tag t' + secOf(q) + '">' + SEC[secOf(q)].n + '</span>' + esc(TYPES[q.t].n) + ' · độ khó ' + '●'.repeat(q.d) + '○'.repeat(5 - q.d); }

/* =========================================================
   Màn làm bài (luyện tập / chẩn đoán / ôn / mock)
   ========================================================= */
let R = null;
function openRun(title) { $('#runTitle').textContent = title; $('#run').classList.add('show'); document.body.classList.add('lock'); $('#runTimer').textContent = ''; $('#runTimer').className = 'timer'; }
function closeRun() { if (R && R.tick) clearInterval(R.tick); R = null; $('#run').classList.remove('show'); document.body.classList.remove('lock'); render(); }
$('#runClose').onclick = () => {
  if (R && R.mode === 'mock' && !R.finished) { if (!confirm('Thoát mock test? Kết quả phần đang làm sẽ không được tính.')) return; }
  else if (R && R.done && R.done.length && !R.finished) { finishSession(); return; }
  closeRun();
};
function setBar(x) { $('#runBar').style.width = Math.round(clamp(x, 0, 1) * 100) + '%'; }
function startTick(fn) { if (R.tick) clearInterval(R.tick); R.tick = setInterval(fn, 1000); fn(); }

/* ---- Phiên luyện có phản hồi ngay: mode = prac | rev | diag ---- */
function startSession(o) {
  // o: {mode, title, ids?, next?(R), total, limit?(giây), plan:{k,t}}
  R = Object.assign({ i: 0, done: [], ans: {}, start: Date.now() }, o);
  openRun(o.title);
  if (R.limit) startTick(() => { const left = R.limit - (Date.now() - R.start) / 1000; $('#runTimer').textContent = '⏱ ' + mmss(left); $('#runTimer').classList.toggle('low', left < 120); if (left <= 0 && !R.timeUp) { R.timeUp = true; toast('Hết giờ! Làm nốt câu này rồi xem kết quả.'); } });
  nextQ();
}
function nextQ() {
  if (R.timeUp && R.done.length) return finishSession();
  let id = R.next ? R.next(R) : R.ids[R.i];
  if (!id) return finishSession();
  R.cur = id; R.qStart = Date.now(); R.a = undefined; R.checked = false;
  showQ();
}
function showQ() {
  const q = qOf(R.cur), p = q.p ? BANK.P[q.p] : null, st = $('#stage');
  setBar(R.done.length / R.total);
  st.innerHTML = '<div class="qwrap' + (p ? ' split' : '') + '">' + (p ? passageHTML(p) : '') +
    '<div><div class="qmeta">Câu ' + (R.done.length + 1) + '/' + R.total + ' · ' + qMeta(q) + '</div>' + stemHTML(q) +
    '<div id="ansBox">' + answerHTML(q, R.a) + '</div><div id="fbBox"></div>' +
    '<div class="row"><button class="btn big" id="chk" disabled>Kiểm tra</button></div><div class="small muted center" id="qclock"></div></div></div>';
  bindPassage(st);
  const upd = () => { const b = $('#chk'); if (b) b.disabled = !complete(q, R.a); };
  bindAnswer(st, q, () => R.a, v => { R.a = v; upd(); });
  $('#chk').onclick = checkQ;
  if (!R.limit) startTick(() => { const el = $('#qclock'); if (el && !R.checked) el.textContent = '⏱ ' + mmss((Date.now() - R.qStart) / 1000) + ' · mục tiêu ~' + mmss(SEC[secOf(q)].tpq); });
  st.scrollTop = 0;
}
function checkQ() {
  const q = qOf(R.cur), secs = (Date.now() - R.qStart) / 1000, ok = grade(q, R.a);
  R.checked = true;
  record(q, ok, secs, R.mode, R.a);
  R.done.push({ id: q.id, ok, t: secs, b: bOf(q), s: secOf(q) });
  $('#ansBox').innerHTML = answerHTML(q, R.a, { ok });
  const slow = secs > SEC[secOf(q)].tpq * 1.5;
  let fb = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✓ Đúng' : '✗ Chưa đúng') + '</b> · ' + mmss(secs) + (slow ? ' <span class="tag warn">chậm hơn mục tiêu ' + mmss(SEC[secOf(q)].tpq) + '</span>' : '') + '</div>';
  fb += '<div class="exp"><b>Giải thích</b><br>' + safe(q.e || 'Chưa có giải thích.') + '</div>';
  if (!ok) fb += '<div class="small muted" style="margin-top:10px">Vì sao sai? (giúp web tìm đúng điểm yếu)</div><div class="reasons">' + Object.entries(REASONS).map(([k, v]) => '<button class="chip" data-r="' + k + '">' + v + '</button>').join('') + '</div>';
  $('#fbBox').innerHTML = fb;
  $('#fbBox').querySelectorAll('.chip[data-r]').forEach(c => c.onclick = () => { const e = [...S.errs].reverse().find(x => x.id === q.id); if (e) e.r = c.dataset.r; save(); $('#fbBox').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); });
  const last = R.next ? (R.done.length >= R.total) : (R.i + 1 >= R.ids.length);
  $('#chk').textContent = last || R.timeUp ? 'Xem kết quả' : 'Câu tiếp →';
  $('#chk').disabled = false;
  $('#chk').onclick = () => { R.i++; nextQ(); };
  $('#qclock').textContent = '';
}
function finishSession() {
  if (R.tick) clearInterval(R.tick);
  R.finished = true;
  const d = R.done, n = d.length, c = d.filter(x => x.ok).length;
  if (R.onEnd) R.onEnd(R);
  if (R.plan) markDone(R.plan.k, R.plan.t);
  if (R.mode === 'diag') return showDiagResult();
  const avg = n ? d.reduce((a, x) => a + x.t, 0) / n : 0;
  const bySec = {};
  d.forEach(x => { const o = bySec[x.s] || (bySec[x.s] = { n: 0, c: 0 }); o.n++; if (x.ok) o.c++; });
  setBar(1);
  $('#stage').innerHTML = '<div class="card center"><div style="font-size:48px">' + (c / Math.max(n, 1) >= 0.7 ? '🎉' : c / Math.max(n, 1) >= 0.5 ? '👍' : '💪') + '</div><h2>' + c + '/' + n + ' câu đúng</h2><div class="muted">Thời gian TB ' + mmss(avg) + '/câu</div>' +
    '<div class="stats">' + Object.entries(bySec).map(([s, o]) => '<div><b>' + o.c + '/' + o.n + '</b><span>' + SEC[s].n + '</span></div>').join('') + '</div>' +
    (n ? '<p class="small muted">Câu sai đã vào hàng ôn lại (1 → 3 → 7 → 14 → 30 ngày). Điểm ước tính hiện tại: <b>' + estScores().total + '</b></p>' : '') +
    '<button class="btn big" onclick="closeRun()">Xong</button></div>' + reviewListHTML(d);
  bindReviewList();
}
function reviewListHTML(items) {
  if (!items.length) return '';
  return '<div class="card"><h3>Xem lại từng câu</h3>' + items.map((x, i) => { const q = qOf(x.id); return q ? '<button class="linkrow" data-q="' + x.id + '"><span>' + (x.ok ? '✅' : x.ok === null ? '⬜' : '❌') + ' ' + (i + 1) + '. <span class="tag t' + secOf(q) + '">' + SEC[secOf(q)].n + '</span>' + esc(TYPES[q.t].n) + '</span><span>' + mmss(x.t) + '</span></button>' : ''; }).join('') + '</div>';
}
function bindReviewList() { document.querySelectorAll('#stage .linkrow[data-q]').forEach(b => b.onclick = () => showQuestionModal(b.dataset.q, R && R.ansLog ? R.ansLog[b.dataset.q] : undefined)); }
function showQuestionModal(id, a) {
  const q = qOf(id); if (!q) return;
  const p = q.p ? BANK.P[q.p] : null;
  openModal('<div class="row between"><b>' + qMeta(q) + '</b><button class="btn sm ghost" onclick="closeModal()">Đóng</button></div>' + (p ? passageHTML(p) : '') + stemHTML(q) + answerHTML(q, a, { ok: grade(q, a) }) + '<div class="exp"><b>Giải thích</b><br>' + safe(q.e || '') + '</div>');
  bindPassage($('#modal'));
}

/* ---- Chẩn đoán đầu vào: 21 câu, thích ứng trong từng phần ---- */
const DIAG_PLAN = { Q: ['q_num', 'q_pct', 'q_alg', 'q_word', 'q_comb', 'q_alg', 'q_word'], V: ['cr_wkn', 'cr_asm', 'rc', 'cr_str', 'cr_inf', 'rc', 'cr_bold'], DI: ['di_ds', 'di_ta', 'di_tpa', 'di_ds', 'di_gi', 'di_msr', 'di_ds'] };
function startDiag(fromPlan) {
  const seq = [];['Q', 'V', 'DI'].forEach(s => DIAG_PLAN[s].forEach(t => seq.push([s, t])));
  const used = new Set();
  let rcP = null;
  startSession({
    mode: 'diag', title: 'Kiểm tra chẩn đoán · 21 câu', total: seq.length, plan: fromPlan ? { k: 'diag' } : null,
    next(R) {
      const k = R.done.length; if (k >= seq.length) return null;
      const [s, t] = seq[k];
      const resp = R.done.filter(x => x.s === s);
      const tb = resp.length ? clamp(mle(resp, 0.3, 1.2), -1.5, 2.3) : 0;
      let cands;
      if (t === 'rc') {
        cands = BANK.qs.filter(q => q.t.startsWith('rc_') && !used.has(q.id) && (!rcP || q.p === rcP));
      } else cands = BANK.qs.filter(q => q.t === t && !used.has(q.id));
      if (!cands.length) cands = BANK.qs.filter(q => TYPES[q.t].s === s && !used.has(q.id));
      cands.sort((a, b) => Math.abs(bOf(a) - tb) - Math.abs(bOf(b) - tb) + (Math.random() - 0.5) * 0.4);
      const q = cands[0]; if (!q) return null;
      if (t === 'rc') rcP = q.p;
      used.add(q.id); return q.id;
    }
  });
}
function showDiagResult() {
  const d = R.done, res = {};
  ['Q', 'V', 'DI'].forEach(s => {
    const r = d.filter(x => x.s === s);
    const th = r.length ? mle(r, 0, 1.5) : 0;
    S.sec[s] = { th, n: Math.max(S.sec[s].n, r.length) };
    res[s] = { th, c: r.filter(x => x.ok).length, n: r.length };
  });
  // khởi tạo năng lực từng dạng = năng lực phần ± kết quả câu dạng đó
  Object.keys(TYPES).forEach(t => { S.ty[t] = { th: S.sec[TYPES[t].s].th, n: 0 }; });
  d.forEach(x => { const q = qOf(x.id); const o = S.ty[q.t]; elo(o, x.b, x.ok, 0.6); o.n = Math.min(o.n, 2); });
  const sc = estScores();
  S.diag = { date: today(), sc };
  S.plan = null; save();
  const weak = weakTypes().slice(0, 4);
  const ts = targetSec();
  setBar(1);
  $('#stage').innerHTML = '<div class="card"><h2>Kết quả chẩn đoán</h2><div class="score"><div class="big">' + sc.total + '<small>điểm ước tính (205–805)</small></div><div>Mục tiêu <b>' + S.target + '</b><br><span class="muted small">' + (sc.total >= S.target ? 'Đã ở mức mục tiêu – giữ phong độ và luyện mock.' : 'Cần thêm khoảng ' + (S.target - sc.total) + ' điểm') + '</span></div></div>' +
    ['Q', 'V', 'DI'].map(s => secBarHTML(s, sc[s], ts, res[s].c + '/' + res[s].n + ' đúng')).join('') +
    '<p class="small muted">21 câu chỉ cho ước lượng thô (sai số khoảng ±60 điểm). Web sẽ chỉnh dần theo mọi câu anh làm sau này.</p></div>' +
    '<div class="card"><h3>Ưu tiên luyện trước</h3>' + weak.map((t, i) => '<div class="mini"><span>' + (i + 1) + '. ' + esc(TYPES[t].n) + '</span><div class="bar sm warn"><i style="width:' + Math.round(mastery(t) * 100) + '%"></i></div><span>' + pct(mastery(t)) + '</span></div>').join('') +
    '<p class="small muted">% = khả năng làm đúng câu độ khó 4/5 (≈ mức 655–705).</p><button class="btn big" onclick="closeRun()">Xem lộ trình hôm nay →</button></div>' + reviewListHTML(d);
  bindReviewList();
}
function secBarHTML(s, score, ts, extra) {
  return '<div class="mini"><span><span class="tag t' + s + '">' + SEC[s].n + '</span><small>' + (extra || '') + '</small></span><div class="bar sm' + (score >= ts ? ' ok' : '') + '"><i style="width:' + Math.round((score - 60) / 30 * 100) + '%"></i><u style="left:' + Math.round((ts - 60) / 30 * 100) + '%"></u></div><span><b>' + score + '</b>/90</span></div>';
}

/* ---- Luyện tập ---- */
function startPractice(types, n, opt) {
  opt = opt || {};
  const tb = opt.hard ? 1.5 : (types.length ? types.reduce((a, t) => a + typeTh(t), 0) / types.length : 0) + 0.3;
  const ids = pickQs(types, n, tb);
  if (!ids.length) return toast('Chưa có câu cho dạng này. Thêm câu ở Cài đặt → Ngân hàng câu hỏi.');
  const limit = opt.timed ? Math.round(ids.reduce((a, id) => a + SEC[secOf(qOf(id))].tpq, 0)) : 0;
  startSession({ mode: 'prac', title: opt.title || 'Luyện tập · ' + ids.length + ' câu', ids, total: ids.length, limit, plan: opt.plan });
}
function startReview(n, plan) {
  const ids = dueList().slice(0, n || 99);
  if (!ids.length) return toast('Hôm nay không có câu nào đến hạn ôn 👍');
  // xếp các câu cùng đoạn văn liền nhau
  ids.sort((a, b) => (qOf(a).p || a) < (qOf(b).p || b) ? -1 : 1);
  startSession({ mode: 'rev', title: 'Ôn câu sai · ' + ids.length + ' câu', ids, total: ids.length, plan });
}
function startMixed(n, plan) {
  const ids = [], ex = new Set();
  const tq = Math.round(n * 0.35), tv = Math.round(n * 0.33), td = n - tq - tv;
  [['Q', tq], ['V', tv], ['DI', td]].forEach(([s, k]) => {
    const types = typesOfSec(s).filter(t => !['di_msr', 'rc_main', 'rc_det', 'rc_inf'].includes(t));
    pickQs(types, k, S.sec[s].th + 0.5, ex).forEach(id => { ids.push(id); ex.add(id); });
  });
  const sh = shuffle(ids);
  const limit = Math.round(sh.reduce((a, id) => a + SEC[secOf(qOf(id))].tpq, 0));
  startSession({ mode: 'prac', title: 'Bộ hỗn hợp tính giờ · ' + sh.length + ' câu', ids: sh, total: sh.length, limit, plan });
}

/* ---- Mock test: 3 phần × 45 phút, thích ứng, được sửa tối đa 3 đáp án mỗi phần ---- */
function mockSlots(s, kind) {
  const full = kind === 'full';
  const rep = (t, k) => Array(k).fill(t);
  if (s === 'Q') { const ts = typesOfSec('Q'); const n = full ? 21 : 10; const out = []; for (let i = 0; i < n; i++) out.push(ts[i % ts.length]); return shuffle(out); }
  if (s === 'V') {
    const cr = ['cr_str', 'cr_wkn', 'cr_asm', 'cr_inf', 'cr_eval', 'cr_bold', 'cr_para'].filter(t => BANK.qs.some(q => q.t === t));
    const ncr = full ? 15 : 7, out = []; for (let i = 0; i < ncr; i++) out.push(cr[i % cr.length]);
    const sh = shuffle(out); const blocks = full ? 2 : 1;
    for (let b = 0; b < blocks; b++) sh.splice(Math.floor(Math.random() * (sh.length + 1)), 0, 'RC');
    return sh;
  }
  const out = full ? [...rep('di_ds', 7), ...rep('di_ta', 3), ...rep('di_tpa', 3), ...rep('di_gi', 4)] : [...rep('di_ds', 3), 'di_ta', 'di_tpa', 'di_tpa', 'di_gi'];
  const sh = shuffle(out); sh.splice(Math.floor(Math.random() * (sh.length + 1)), 0, 'MSR');
  return sh;
}
function mockSetup(kind, plan) {
  const orders = ['Q,V,DI', 'Q,DI,V', 'V,Q,DI', 'V,DI,Q', 'DI,Q,V', 'DI,V,Q'];
  openModal('<h2>' + (kind === 'full' ? 'Mock test đầy đủ' : 'Mini mock (nửa đề)') + '</h2><p class="muted small">' + (kind === 'full' ? '3 phần × 45 phút · 21 Quant + 23 Verbal + 20 DI · ~2 giờ 15' : '3 phần × 22 phút · 10 Quant + 11 Verbal + 10 DI · ~70 phút') + '. Thích ứng như đề thật: làm đúng thì câu sau khó hơn. Không xem đáp án giữa chừng; được đánh dấu 🚩 và sửa tối đa 3 đáp án mỗi phần ở màn xem lại.</p><b>Thứ tự phần thi</b><div class="chips" style="margin:8px 0 14px">' + orders.map(o => '<button class="chip' + (o === S.order ? ' on' : '') + '" data-o="' + o + '">' + o.split(',').map(s => SEC[s].n).join(' → ') + '</button>').join('') + '</div><button class="btn big" id="goMock">Bắt đầu</button>');
  $('#modal').querySelectorAll('.chip[data-o]').forEach(c => c.onclick = () => { S.order = c.dataset.o; save(); $('#modal').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); });
  $('#goMock').onclick = () => { closeModal(); startMock(kind, plan); };
}
function startMock(kind, plan) {
  R = { mode: 'mock', kind, plan, order: S.order.split(','), si: 0, used: new Set(), secs: [], start: Date.now(), ansLog: {} };
  openRun(kind === 'full' ? 'Mock test' : 'Mini mock');
  startMockSection();
}
function startMockSection() {
  const s = R.order[R.si];
  const M = { s, slots: mockSlots(s, R.kind), items: [], k: 0, limit: (R.kind === 'full' ? 45 : 22) * 60, start: Date.now(), edits: 0, rcQueue: [] };
  M.total = M.slots.reduce((a, x) => a + (x === 'RC' ? 4 : x === 'MSR' ? 3 : 1), 0);
  R.M = M;
  startTick(() => {
    const left = M.limit - (Date.now() - M.start) / 1000;
    $('#runTimer').textContent = '⏱ ' + mmss(left); $('#runTimer').classList.toggle('low', left < 300);
    if (left <= 0 && !M.over) { M.over = true; toast('Hết giờ phần ' + SEC[s].n); endMockSection(); }
  });
  $('#runTitle').textContent = (R.kind === 'full' ? 'Mock' : 'Mini mock') + ' · Phần ' + (R.si + 1) + '/3: ' + SEC[s].n;
  mockNext();
}
function mockEstimate(M) { const me = R.order[R.si]; return mle(M.items.filter(x => x.a !== undefined).map(x => ({ b: x.b, ok: grade(qOf(x.id), x.a) })), S.sec[me].th, 1.2); }
function mockNext() {
  const M = R.M;
  if (M.over) return;
  let id = M.rcQueue.shift();
  if (!id) {
    if (M.k >= M.slots.length) return mockReviewScreen();
    const slot = M.slots[M.k++], th = mockEstimate(M);
    const fresh = q => !R.used.has(q.id);
    const near = arr => arr.sort((a, b) => (Math.abs(bOf(a) - th) + (S.hist[a.id] ? 1.2 : 0)) - (Math.abs(bOf(b) - th) + (S.hist[b.id] ? 1.2 : 0)) + (Math.random() - 0.5) * 0.3);
    if (slot === 'RC' || slot === 'MSR') {
      const pre = slot === 'RC' ? 'rc_' : 'di_msr';
      const groups = {};
      BANK.qs.filter(q => q.t.startsWith(pre) && q.p && fresh(q)).forEach(q => (groups[q.p] = groups[q.p] || []).push(q));
      const gs = Object.values(groups);
      if (gs.length) {
        gs.sort((a, b) => Math.abs(a.reduce((x, q) => x + bOf(q), 0) / a.length - th) - Math.abs(b.reduce((x, q) => x + bOf(q), 0) / b.length - th) + (a.some(q => S.hist[q.id]) ? 1 : 0) - (b.some(q => S.hist[q.id]) ? 1 : 0));
        const g = gs[0].sort((a, b) => a.id < b.id ? -1 : 1).slice(0, slot === 'RC' ? 4 : 3);
        g.forEach(q => R.used.add(q.id));
        M.rcQueue = g.map(q => q.id); id = M.rcQueue.shift();
      }
    } else {
      let c = near(BANK.qs.filter(q => q.t === slot && fresh(q)));
      if (!c.length) c = near(BANK.qs.filter(q => secOf(q) === M.s && !q.p && fresh(q)));
      if (c.length) { id = c[0].id; R.used.add(id); }
    }
    if (!id) return mockNext();
  }
  M.items.push({ id, b: bOf(qOf(id)), t: 0 });
  M.cur = M.items.length - 1;
  mockShow(M.cur, false);
}
function mockShow(idx, reviewing) {
  const M = R.M, it = M.items[idx], q = qOf(it.id), p = q.p ? BANK.P[q.p] : null, st = $('#stage');
  M.qStart = Date.now(); M.cur = idx;
  const orig = it.a;
  setBar(M.items.length / M.total);
  st.innerHTML = '<div class="qwrap' + (p ? ' split' : '') + '">' + (p ? passageHTML(p) : '') + '<div><div class="qmeta">Câu ' + (idx + 1) + '/' + M.total + ' · <span class="tag t' + M.s + '">' + SEC[M.s].n + '</span>' + (reviewing ? ' · Đã sửa ' + M.edits + '/3' : '') + '</div>' + stemHTML(q) + '<div id="ansBox">' + answerHTML(q, it.a) + '</div>' +
    '<div class="row"><button class="btn ghost" id="flag">' + (it.fl ? '🚩 Bỏ đánh dấu' : '🚩 Đánh dấu') + '</button><button class="btn big" id="nx" disabled>' + (reviewing ? 'Lưu & quay lại' : 'Trả lời & tiếp →') + '</button></div></div></div>';
  bindPassage(st);
  let a = it.a;
  const upd = () => { $('#nx').disabled = !complete(q, a); };
  if (reviewing && orig !== undefined && M.edits >= 3) { st.querySelectorAll('#ansBox button,#ansBox input,#ansBox select').forEach(x => x.disabled = true); }
  bindAnswer(st, q, () => a, v => { a = v; upd(); });
  upd();
  $('#flag').onclick = () => { it.fl = !it.fl; $('#flag').textContent = it.fl ? '🚩 Bỏ đánh dấu' : '🚩 Đánh dấu'; };
  $('#nx').onclick = () => {
    it.t += (Date.now() - M.qStart) / 1000;
    if (reviewing) { if (orig !== undefined && JSON.stringify(orig) !== JSON.stringify(a)) M.edits++; it.a = a; mockReviewScreen(); }
    else { it.a = a; mockNext(); }
  };
  if (reviewing) { $('#flag').insertAdjacentHTML('afterend', '<button class="btn ghost" id="back">← Danh sách</button>'); $('#back').onclick = () => { it.t += (Date.now() - M.qStart) / 1000; mockReviewScreen(); }; }
  st.scrollTop = 0;
}
function mockReviewScreen() {
  const M = R.M;
  setBar(1);
  $('#stage').innerHTML = '<div class="card"><h2>Xem lại phần ' + SEC[M.s].n + '</h2><p class="small muted">Còn thời gian thì có thể mở câu 🚩 để sửa. Mỗi phần được sửa tối đa 3 đáp án (đã sửa ' + M.edits + '/3).</p><div class="qnav">' +
    M.items.map((it, i) => '<button data-i="' + i + '" class="' + (it.fl ? 'fl' : '') + '">' + (i + 1) + '</button>').join('') + '</div><button class="btn big" id="endSec">Nộp phần này</button></div>';
  $('#stage').querySelectorAll('.qnav button').forEach(b => b.onclick = () => mockShow(+b.dataset.i, true));
  $('#endSec').onclick = () => { if (confirm('Nộp phần ' + SEC[M.s].n + '?')) endMockSection(); };
}
function endMockSection() {
  const M = R.M; clearInterval(R.tick);
  const resp = M.items.map(it => ({ b: it.b, ok: it.a !== undefined && grade(qOf(it.id), it.a) }));
  for (let i = M.items.length; i < M.total; i++) resp.push({ b: -1, ok: false }); // câu bỏ trống bị trừ nặng như đề thật
  const th = mle(resp, S.sec[M.s].th, 1.3);
  R.secs.push({ s: M.s, th, sc: secScore(th), items: M.items.map(it => { const ok = it.a !== undefined && grade(qOf(it.id), it.a); R.ansLog[it.id] = it.a; return { id: it.id, ok: it.a === undefined ? null : ok, t: Math.round(it.t), b: it.b }; }), miss: M.total - M.items.filter(x => x.a !== undefined).length, secsUsed: Math.round(Math.min(M.limit, (Date.now() - M.start) / 1000)) });
  R.si++;
  if (R.si >= 3) return finishMock();
  $('#runTimer').textContent = '';
  $('#stage').innerHTML = '<div class="card center"><div style="font-size:44px">☕</div><h2>Xong phần ' + SEC[M.s].n + '</h2><p class="muted">Đề thật cho 1 lần nghỉ tối đa 10 phút (sau phần 1 hoặc 2). Sẵn sàng thì bấm tiếp.</p><button class="btn big" id="goNext">Vào phần ' + (R.si + 1) + ': ' + SEC[R.order[R.si]].n + ' →</button></div>';
  $('#goNext').onclick = startMockSection;
}
function finishMock() {
  R.finished = true;
  const sc = {}; R.secs.forEach(x => sc[x.s] = x.sc); sc.total = totalScore(sc);
  // cập nhật mô hình: mỗi câu như luyện tập + kéo năng lực phần về kết quả mock
  R.secs.forEach(x => {
    x.items.forEach(it => { const q = qOf(it.id); record(q, !!it.ok, it.t, 'mock'); S.ty[q.t] = S.ty[q.t] || { th: S.sec[x.s].th, n: 0 }; elo(S.ty[q.t], it.b, !!it.ok, 0.5); });
    const o = S.sec[x.s]; const w = R.kind === 'full' ? 0.6 : 0.4; o.th = (1 - w) * o.th + w * x.th; o.n += x.items.length;
  });
  S.mocks.push({ date: today(), kind: R.kind, sc, secs: R.secs.map(x => ({ s: x.s, sc: x.sc, miss: x.miss, used: x.secsUsed, items: x.items })) });
  if (R.plan) markDone('mock');
  S.plan = null; save();
  const ts = targetSec();
  const all = R.secs.flatMap(x => x.items.map(it => Object.assign({ s: x.s }, it)));
  $('#runTimer').textContent = ''; $('#runTitle').textContent = 'Kết quả ' + (R.kind === 'full' ? 'mock test' : 'mini mock');
  $('#stage').innerHTML = '<div class="card"><h2>Kết quả ' + (R.kind === 'full' ? 'mock test' : 'mini mock') + '</h2><div class="score"><div class="big">' + sc.total + '<small>tổng ước tính</small></div><div>Mục tiêu <b>' + S.target + '</b><br><span class="small muted">' + (sc.total >= S.target ? 'Đạt mục tiêu 🎉' : 'Còn thiếu ' + (S.target - sc.total)) + '</span></div></div>' +
    R.secs.map(x => secBarHTML(x.s, x.sc, ts, x.items.filter(i => i.ok).length + '/' + x.items.length + ' đúng · ' + mmss(x.secsUsed) + (x.miss ? ' · ' + x.miss + ' câu bỏ trống' : ''))).join('') +
    '<p class="small muted">Ước tính từ ngân hàng câu tự soạn, chỉ để theo dõi xu hướng; điểm thật có thể lệch. Câu sai đã vào hàng ôn lại.</p><button class="btn big" onclick="closeRun()">Xong</button></div>' + reviewListHTML(all);
  bindReviewList();
}

/* =========================================================
   Các tab
   ========================================================= */
let TAB = 'home';
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { TAB = b.dataset.tab; render(); window.scrollTo(0, 0); });
function render() {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === TAB));
  $('#hdrTarget').textContent = '· mục tiêu ' + S.target;
  const m = $('#main');
  m.innerHTML = ({ home: viewHome, prac: viewPrac, prog: viewProg, lib: viewLib, set: viewSet }[TAB])();
  ({ home: bindHome, prac: bindPrac, prog: bindProg, lib: bindLib, set: bindSet }[TAB])();
}

/* ---- Hôm nay ---- */
function viewHome() {
  if (!S.diag && !Object.keys(S.hist).length) return '<div class="card hero"><h1>Chào anh 👋</h1><p>Web ôn <b>GMAT Focus Edition</b> tự điều chỉnh theo kết quả của anh: mục tiêu <b>' + S.target + '</b> (≈ 700–750 thang điểm cũ).</p><ol class="steps"><li>Làm <b>kiểm tra chẩn đoán</b> 21 câu (~45 phút) để biết điểm xuất phát.</li><li>Mỗi ngày web xếp sẵn: ôn câu sai đến hạn, luyện 2 dạng yếu nhất, bộ tính giờ, mock định kỳ.</li><li>Mọi câu làm xong đều cập nhật điểm ước tính và điểm yếu theo từng dạng.</li></ol><div class="row wrap"><label class="f" style="flex:1">Ngày thi dự kiến <input type="date" id="exam0" value="' + esc(S.exam) + '"></label></div><button class="btn big" id="goDiag">Bắt đầu kiểm tra chẩn đoán</button><button class="btn ghost big" id="skipDiag">Bỏ qua, luyện thử vài câu trước</button></div>' + aboutCard();
  const sc = estScores(), plan = getPlan(), ph = phase(), due = dueList().length;
  const left = plan.items.filter(x => !x.done).length;
  return '<div class="card"><div class="row between"><div class="score"><div class="big">' + (hasData() ? sc.total : '—') + '<small>điểm ước tính</small></div><div><b>Mục tiêu ' + S.target + '</b><br><span class="small muted">' + esc(ph.n) + '</span></div></div><span class="pill">🔥 ' + streak() + ' ngày</span></div>' +
    (hasData() ? ['Q', 'V', 'DI'].map(s => secBarHTML(s, sc[s], targetSec())).join('') : '') + '<p class="small muted">' + esc(ph.tip) + '</p></div>' +
    '<div class="card"><div class="row between"><h2 style="margin:0">Việc hôm nay</h2><span class="muted small">' + S.mins + ' phút</span></div><div class="tasks">' + plan.items.map((it, i) => taskHTML(it, i)).join('') + '</div>' + (left ? '' : '<div class="done-all">Xong hết việc hôm nay 🎉 Muốn làm thêm thì vào tab Luyện tập.</div>') + '</div>' +
    '<div class="card"><div class="stats"><div><b>' + due + '</b><span>câu đến hạn ôn</span></div><div><b>' + Object.keys(S.hist).length + '</b><span>câu đã làm</span></div><div><b>' + (S.log[today()] ? S.log[today()].n : 0) + '</b><span>câu hôm nay</span></div><div><b>' + S.mocks.length + '</b><span>mock</span></div></div></div>';
}
function taskHTML(it, i) {
  const m = {
    diag: ['🧭', 'Kiểm tra chẩn đoán', '21 câu, thích ứng · tìm điểm xuất phát', '45\''],
    rev: ['🔁', 'Ôn câu sai đến hạn', it.n + ' câu · lặp lại ngắt quãng', Math.round(it.n * 2.2) + '\''],
    note: ['💡', 'Chiến lược: ' + (TYPES[it.t] || {}).n, 'Đọc nhanh cách làm trước khi luyện', '5\''],
    focus: ['🎯', 'Luyện trọng tâm: ' + (TYPES[it.t] || {}).n, it.n + ' câu · độ khó vừa sức +1 nấc', Math.round(it.n * 2.6) + '\''],
    mixed: ['⏱', 'Bộ hỗn hợp tính giờ', it.n + ' câu Quant + Verbal + DI · áp lực giờ thật', '25\''],
    mock: ['🏁', it.kind === 'full' ? 'Mock test đầy đủ' : 'Mini mock', it.kind === 'full' ? '64 câu · 2 giờ 15 · thích ứng' : '31 câu · ~70 phút · thích ứng', it.kind === 'full' ? '135\'' : '66\'']
  }[it.k];
  return '<button class="task' + (it.done ? ' done' : '') + '" data-i="' + i + '"><span class="ic">' + (it.done ? '✅' : m[0]) + '</span><span class="tx"><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></span><span class="mn">' + m[3] + '</span></button>';
}
function runTask(it) {
  if (it.k === 'diag') return startDiag(true);
  if (it.k === 'rev') return startReview(it.n, { k: 'rev' });
  if (it.k === 'note') { showNote(it.t); markDone('note', it.t); return; }
  if (it.k === 'focus') return startPractice([it.t], it.n, { plan: { k: 'focus', t: it.t }, title: TYPES[it.t].n });
  if (it.k === 'mixed') return startMixed(it.n, { k: 'mixed' });
  if (it.k === 'mock') return mockSetup(it.kind, { k: 'mock' });
}
function bindHome() {
  if ($('#goDiag')) {
    $('#exam0').onchange = e => { S.exam = e.target.value; save(); };
    $('#goDiag').onclick = () => startDiag(true);
    $('#skipDiag').onclick = () => { TAB = 'prac'; render(); };
    return;
  }
  const plan = getPlan();
  document.querySelectorAll('.task[data-i]').forEach(b => b.onclick = () => runTask(plan.items[+b.dataset.i]));
}
function streak() { let n = 0, d = today(); if (!S.log[d]) d = addDays(d, -1); while (S.log[d] && S.log[d].n) { n++; d = addDays(d, -1); } return n; }

/* ---- Luyện tập ---- */
let PR = { s: 'Q', types: [], n: 10, timed: false, hard: false };
function viewPrac() {
  const ts = typesOfSec(PR.s);
  const cnt = t => BANK.qs.filter(q => q.t === t).length;
  return '<div class="card"><h2>Luyện theo dạng</h2><div class="chips">' + ['Q', 'V', 'DI'].map(s => '<button class="chip' + (PR.s === s ? ' on' : '') + '" data-s="' + s + '">' + SEC[s].n + '</button>').join('') + '</div>' +
    '<p class="small muted" style="margin:12px 0 6px">Chọn dạng (không chọn = cả phần). % là mức thành thạo ở độ khó mục tiêu.</p><div class="chips">' + ts.map(t => '<button class="chip' + (PR.types.includes(t) ? ' on' : '') + '" data-t="' + t + '">' + esc(TYPES[t].n) + ' <i class="muted">' + (hasData() ? pct(mastery(t)) : cnt(t) + ' câu') + '</i></button>').join('') + '</div>' +
    '<div class="row wrap" style="margin-top:14px"><span class="small">Số câu</span>' + [5, 10, 20].map(n => '<button class="chip' + (PR.n === n ? ' on' : '') + '" data-n="' + n + '">' + n + '</button>').join('') + '<button class="chip' + (PR.timed ? ' on' : '') + '" id="tmd">⏱ Tính giờ</button><button class="chip' + (PR.hard ? ' on' : '') + '" id="hrd">🔥 Chỉ câu khó</button></div>' +
    '<button class="btn big" id="goPrac">Bắt đầu</button></div>' +
    '<div class="card"><h3>Khác</h3><div class="tasks">' +
    '<button class="task" id="pRev"><span class="ic">🔁</span><span class="tx"><b>Ôn câu sai</b><span>' + dueList().length + ' câu đến hạn · ' + Object.keys(S.rev).length + ' câu trong hàng ôn</span></span></button>' +
    '<button class="task" id="pMix"><span class="ic">⏱</span><span class="tx"><b>Bộ hỗn hợp tính giờ</b><span>10 câu trộn 3 phần, áp lực giờ thật</span></span></button>' +
    '<button class="task" id="pMini"><span class="ic">🏁</span><span class="tx"><b>Mini mock</b><span>31 câu · ~70 phút · thích ứng</span></span></button>' +
    '<button class="task" id="pFull"><span class="ic">🏆</span><span class="tx"><b>Mock test đầy đủ</b><span>64 câu · 3 × 45 phút · chọn thứ tự phần</span></span></button>' +
    '<button class="task" id="pDiag"><span class="ic">🧭</span><span class="tx"><b>' + (S.diag ? 'Chẩn đoán lại' : 'Kiểm tra chẩn đoán') + '</b><span>21 câu thích ứng · đặt lại điểm xuất phát</span></span></button></div></div>';
}
function bindPrac() {
  document.querySelectorAll('.chip[data-s]').forEach(c => c.onclick = () => { PR.s = c.dataset.s; PR.types = []; render(); });
  document.querySelectorAll('.chip[data-t]').forEach(c => c.onclick = () => { const t = c.dataset.t; PR.types = PR.types.includes(t) ? PR.types.filter(x => x !== t) : [...PR.types, t]; render(); });
  document.querySelectorAll('.chip[data-n]').forEach(c => c.onclick = () => { PR.n = +c.dataset.n; render(); });
  $('#tmd').onclick = () => { PR.timed = !PR.timed; render(); };
  $('#hrd').onclick = () => { PR.hard = !PR.hard; render(); };
  $('#goPrac').onclick = () => startPractice(PR.types.length ? PR.types : typesOfSec(PR.s), PR.n, { timed: PR.timed, hard: PR.hard });
  $('#pRev').onclick = () => startReview();
  $('#pMix').onclick = () => startMixed(10);
  $('#pMini').onclick = () => mockSetup('mini');
  $('#pFull').onclick = () => mockSetup('full');
  $('#pDiag').onclick = () => startDiag(false);
}

/* ---- Tiến độ ---- */
function viewProg() {
  const sc = estScores(), ts = targetSec();
  let h = '<div class="card"><h2>Điểm ước tính</h2>' + (hasData() ? '<div class="score"><div class="big">' + sc.total + '<small>/805</small></div><div>Mục tiêu <b>' + S.target + '</b> · mỗi phần cần ~<b>' + ts + '</b>/90</div></div>' + ['Q', 'V', 'DI'].map(s => secBarHTML(s, sc[s], ts, S.sec[s].n + ' câu đã tính')).join('') : '<p class="muted">Làm kiểm tra chẩn đoán hoặc ít nhất 30 câu để có điểm ước tính.</p>') + '</div>';
  // lịch sử mock
  if (S.mocks.length) {
    h += '<div class="card"><h3>Mock test</h3>' + (S.mocks.length > 1 ? chartSVG({ type: 'line', x: S.mocks.map(m => m.date.slice(5)), series: [{ name: 'Tổng', data: S.mocks.map(m => m.sc.total) }], ymin: 405, ymax: 805 }) : '') +
      S.mocks.slice().reverse().map((m, i) => '<button class="linkrow" data-m="' + (S.mocks.length - 1 - i) + '"><span>' + m.date + ' · ' + (m.kind === 'full' ? 'Đầy đủ' : 'Mini') + ' · <b>' + m.sc.total + '</b></span><span>Q' + m.sc.Q + ' V' + m.sc.V + ' DI' + m.sc.DI + '</span></button>').join('') + '</div>';
  }
  // từng dạng
  h += '<div class="card"><h3>Thành thạo theo dạng</h3><p class="small muted">Thanh = khả năng làm đúng câu độ khó 4/5 (mức 655–705). Vạch = ' + pct(P(targetTh(), 1)) + ' cần cho mục tiêu.</p>';
  ['Q', 'V', 'DI'].forEach(s => {
    h += '<div style="margin-top:10px"><span class="tag t' + s + '">' + SEC[s].n + '</span></div>';
    typesOfSec(s).forEach(t => {
      const st = typeStats(t), m = mastery(t), need = P(targetTh(), 1);
      h += '<div class="mini"><span>' + esc(TYPES[t].n) + '<small>' + st.n + ' câu · đúng ' + pct(st.n ? st.c / st.n : null) + ' · TB ' + (st.n ? mmss(st.t / st.n) : '–') + '</small></span><div class="bar sm' + (m >= need ? ' ok' : m < need - 0.15 ? ' warn' : '') + '"><i style="width:' + Math.round(m * 100) + '%"></i><u style="left:' + Math.round(need * 100) + '%"></u></div><span>' + pct(m) + '</span></div>';
    });
  });
  h += '</div>';
  // lý do sai
  const rc = {}; S.errs.forEach(e => { if (e.r) rc[e.r] = (rc[e.r] || 0) + 1; });
  const tot = Object.values(rc).reduce((a, b) => a + b, 0);
  h += '<div class="card"><h3>Vì sao sai</h3>' + (tot ? Object.entries(REASONS).map(([k, v]) => '<div class="mini"><span>' + v + '</span><div class="bar sm warn"><i style="width:' + Math.round((rc[k] || 0) / tot * 100) + '%"></i></div><span>' + (rc[k] || 0) + '</span></div>').join('') + '<p class="small muted">' + reasonTip(rc) + '</p>' : '<p class="muted small">Khi làm sai, bấm lý do (hổng kiến thức, đọc sai, tính nhầm…) để web chỉ ra lỗi hay gặp nhất.</p>') + '</div>';
  // độ khó
  const bd = [1, 2, 3, 4, 5].map(d => { let n = 0, c = 0; for (const id in S.hist) { const q = qOf(id); if (q && q.d === d) { n += S.hist[id].n; c += S.hist[id].c; } } return [n, c]; });
  h += '<div class="card"><h3>Đúng theo độ khó</h3>' + bd.map(([n, c], i) => '<div class="mini"><span>' + '●'.repeat(i + 1) + '○'.repeat(4 - i) + '<small>' + n + ' lượt</small></span><div class="bar sm"><i style="width:' + (n ? Math.round(c / n * 100) : 0) + '%"></i></div><span>' + pct(n ? c / n : null) + '</span></div>').join('') + '</div>';
  // nhiệt 28 ngày
  const days = []; for (let i = 27; i >= 0; i--) days.push(addDays(today(), -i));
  h += '<div class="card"><h3>28 ngày gần đây</h3><div class="heat">' + days.map(d => { const n = S.log[d] ? S.log[d].n : 0; return '<i class="' + (n >= 25 ? 'h3' : n >= 10 ? 'h2' : n ? 'h1' : '') + '" title="' + d + ': ' + n + ' câu"></i>'; }).join('') + '</div><p class="small muted">🔥 Chuỗi ' + streak() + ' ngày</p></div>';
  return h;
}
function reasonTip(rc) {
  const top = Object.entries(rc).sort((a, b) => b[1] - a[1])[0]; if (!top) return '';
  return { gap: 'Lỗi nhiều nhất là hổng kiến thức → đọc tab Chiến lược của dạng yếu trước khi luyện.', read: 'Hay đọc sai đề → tập gạch chân câu hỏi thực sự hỏi gì (đơn vị, "NOT", "EXCEPT", tìm giá trị nào).', calc: 'Hay tính nhầm → ước lượng đáp án trước, kiểm tra lại bằng thế số.', time: 'Hay hết giờ → đặt mốc 2 phút/câu, quá 3 phút thì đoán thông minh và đi tiếp.', trap: 'Hay dính bẫy → loại đáp án "đúng nhưng không trả lời câu hỏi" và đáp án quá mạnh.' }[top[0]];
}
function typeStats(t) { let n = 0, c = 0, tt = 0; for (const id in S.hist) { const q = qOf(id); if (q && q.t === t) { const h = S.hist[id]; n += h.n; c += h.c; tt += (h.t || 0) * h.n; } } return { n, c, t: tt }; }
function bindProg() {
  document.querySelectorAll('.linkrow[data-m]').forEach(b => b.onclick = () => {
    const m = S.mocks[+b.dataset.m];
    openModal('<div class="row between"><h3 style="margin:0">Mock ' + m.date + ' · ' + m.sc.total + '</h3><button class="btn sm ghost" onclick="closeModal()">Đóng</button></div>' + m.secs.map(x => '<h3>' + SEC[x.s].n + ' ' + x.sc + '</h3>' + x.items.map((it, i) => { const q = qOf(it.id); return q ? '<button class="linkrow" data-q="' + it.id + '"><span>' + (it.ok ? '✅' : '❌') + ' ' + (i + 1) + '. ' + esc(TYPES[q.t].n) + '</span><span>' + mmss(it.t) + '</span></button>' : ''; }).join('')).join(''));
    $('#modal').querySelectorAll('.linkrow[data-q]').forEach(r => r.onclick = () => showQuestionModal(r.dataset.q));
  });
}

/* ---- Chiến lược ---- */
function aboutCard() {
  return '<div class="card note">' + safe(BANK.notes._about || '') + '</div>';
}
function viewLib() {
  let h = aboutCard();
  ['Q', 'V', 'DI'].forEach(s => {
    h += '<div class="card"><h3><span class="tag t' + s + '">' + SEC[s].n + '</span> Chiến lược theo dạng</h3>' + Object.keys(TYPES).filter(t => TYPES[t].s === s).map(t => '<button class="linkrow" data-note="' + t + '"><span>' + esc(TYPES[t].n) + '</span><span>' + (S.read[t] ? 'đã đọc ' + S.read[t].slice(5) : '') + ' ›</span></button>').join('') + '</div>';
  });
  return h;
}
function showNote(t) {
  S.read[t] = today(); save();
  openModal('<div class="row between"><h2 style="margin:0">' + esc(TYPES[t].n) + '</h2><button class="btn sm ghost" onclick="closeModal()">Đóng</button></div><div class="note">' + safe(BANK.notes[t] || 'Chưa có ghi chú.') + '</div><button class="btn big" id="noteGo">Luyện 5 câu dạng này</button>');
  $('#noteGo').onclick = () => { closeModal(); startPractice([t], 5, { title: TYPES[t].n }); };
}
function bindLib() { document.querySelectorAll('.linkrow[data-note]').forEach(b => b.onclick = () => { showNote(b.dataset.note); }); }

/* ---- Cài đặt ---- */
function viewSet() {
  const cnt = s => BANK.qs.filter(q => secOf(q) === s).length;
  return '<div class="card"><h2>Mục tiêu & lịch</h2>' +
    '<label class="f">Điểm mục tiêu (GMAT Focus)<select id="sTarget">' + [615, 645, 655, 675, 685, 695, 705, 715, 735].map(v => '<option' + (v === S.target ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>' +
    '<p class="small muted" style="margin-top:-4px">Quy đổi: 700 thang cũ ≈ 645–655 Focus; 750 cũ ≈ 705 Focus.</p>' +
    '<label class="f">Ngày thi<input type="date" id="sExam" value="' + esc(S.exam) + '"></label>' +
    '<label class="f">Thời gian học mỗi ngày<select id="sMins">' + [30, 45, 60, 90, 120, 150].map(v => '<option value="' + v + '"' + (v === S.mins ? ' selected' : '') + '>' + v + ' phút</option>').join('') + '</select></label></div>' +
    '<div class="card"><h2>Ngân hàng câu hỏi</h2><p class="small">' + BANK.qs.length + ' câu · Quant ' + cnt('Q') + ' · Verbal ' + cnt('V') + ' · DI ' + cnt('DI') + '<br><span class="muted">Bản ' + esc(BANK.ver) + ' · ' + BANK.packs.length + ' gói trên web' + (S.extra.length ? ' + ' + S.extra.length + ' gói tự thêm' : '') + '</span></p>' +
    '<p class="small muted">Web luôn tải bản câu hỏi mới nhất mỗi lần mở. Muốn có thêm câu đúng dạng anh đang yếu: bấm nút dưới để chép lệnh, dán vào Claude/ChatGPT, rồi dán kết quả vào ô "Thêm câu hỏi".</p>' +
    '<div class="row wrap"><button class="btn ghost" id="aiPrompt">📋 Chép lệnh nhờ AI soạn câu theo điểm yếu</button><button class="btn ghost" id="addQs">➕ Thêm câu hỏi (JSON)</button></div>' +
    (S.extra.length ? S.extra.map((p, i) => '<div class="row between small"><span>Gói tự thêm #' + (i + 1) + ' · ' + (p.questions || []).length + ' câu</span><button class="btn sm ghost danger" data-del="' + i + '">Xoá</button></div>').join('') : '') + '</div>' +
    '<div class="card"><h2>Sao lưu</h2><p class="small muted">Tiến độ lưu trong trình duyệt của máy này. Đổi máy thì tải file sao lưu rồi nạp ở máy mới.</p><div class="row wrap"><button class="btn ghost" id="bk">⬇ Tải file sao lưu</button><button class="btn ghost" id="rs">⬆ Nạp file sao lưu</button><input type="file" id="rsf" accept=".json,application/json" hidden></div><button class="btn ghost danger" id="reset" style="margin-top:8px">Xoá toàn bộ tiến độ</button></div>';
}
function bindSet() {
  $('#sTarget').onchange = e => { S.target = +e.target.value; S.plan = null; save(); render(); };
  $('#sExam').onchange = e => { S.exam = e.target.value; S.plan = null; save(); };
  $('#sMins').onchange = e => { S.mins = +e.target.value; S.plan = null; save(); };
  $('#aiPrompt').onclick = () => { const t = aiPrompt(); navigator.clipboard.writeText(t).then(() => toast('Đã chép lệnh. Dán vào Claude/ChatGPT nhé.'), () => openModal('<h3>Chép đoạn này</h3><textarea readonly>' + esc(t) + '</textarea><button class="btn big" onclick="closeModal()">Đóng</button>')); };
  $('#addQs').onclick = () => {
    openModal('<h3>Thêm câu hỏi</h3><p class="small muted">Dán JSON dạng {"passages":[…],"questions":[…]} (hoặc chỉ mảng câu hỏi), hoặc chọn file .json.</p><textarea id="addTx" placeholder="{ &quot;questions&quot;: [ … ] }"></textarea><div class="row"><input type="file" id="addF" accept=".json,application/json"></div><button class="btn big" id="addGo">Thêm vào ngân hàng</button>');
    $('#addF').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => $('#addTx').value = t); };
    $('#addGo').onclick = () => {
      let j; const raw = $('#addTx').value.trim().replace(/^```(json)?/, '').replace(/```$/, '');
      try { j = JSON.parse(raw); } catch (e) { return toast('JSON lỗi: ' + esc(e.message), 4000); }
      if (Array.isArray(j)) j = { questions: j };
      j.questions = (j.questions || []).map((q, i) => Object.assign({}, q, { id: q.id ? 'x_' + q.id : 'x_' + Date.now().toString(36) + i }));
      j.passages = (j.passages || []).map(p => Object.assign({}, p, { id: 'x_' + p.id }));
      j.questions.forEach(q => { if (q.p) q.p = 'x_' + q.p; });
      const r = addPack(j, 'tự thêm');
      if (!r.added) return toast('Không có câu hợp lệ (' + r.bad + ' câu lỗi định dạng).', 4000);
      S.extra.push({ passages: j.passages, questions: j.questions.filter(validQ) }); save(); closeModal(); render();
      toast('Đã thêm ' + r.added + ' câu' + (r.bad ? ', bỏ ' + r.bad + ' câu lỗi' : '') + '.');
    };
  };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm('Xoá gói này?')) { S.extra.splice(+b.dataset.del, 1); save(); location.reload(); } });
  $('#bk').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'gmat-sao-luu-' + today() + '.json'; a.click(); };
  $('#rs').onclick = () => $('#rsf').click();
  $('#rsf').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const s = JSON.parse(t); if (!s.v || !s.sec) throw 0; localStorage.setItem(KEY, t); location.reload(); } catch (x) { toast('File sao lưu không hợp lệ'); } }); };
  $('#reset').onclick = () => { if (confirm('Xoá toàn bộ tiến độ? Không hoàn tác được.')) { localStorage.removeItem(KEY); location.reload(); } };
}
function aiPrompt() {
  const weak = weakTypes().slice(0, 3);
  return 'Bạn là chuyên gia luyện thi GMAT Focus Edition. Hãy soạn 10 câu hỏi MỚI, tự viết (không chép đề chính thức GMAC/Official Guide), độ khó mức 655–705, tập trung vào các dạng: ' + weak.map(t => t + ' (' + TYPES[t].n + ')').join(', ') + '.\n' +
    'Trả về DUY NHẤT một JSON hợp lệ theo định dạng:\n' +
    '{"passages":[{"id":"p1","title":"...","html":"<p>đoạn văn (cho RC) …</p>"}],\n "questions":[\n' +
    ' {"id":"a1","t":"<mã dạng>","d":4,"f":"mc","q":"đề bài (HTML được)","ch":["A","B","C","D","E"],"a":2,"e":"giải thích bằng tiếng Việt"},\n' +
    ' {"id":"a2","t":"di_ds","d":4,"f":"ds","q":"câu hỏi","s1":"điều kiện 1","s2":"điều kiện 2","a":0,"e":"…"},\n' +
    ' {"id":"a3","t":"di_ta","d":4,"f":"yn","q":"đề","table":{"cols":["...",".."],"rows":[["..",1]]},"cols":["Yes","No"],"rows":[{"t":"mệnh đề","a":0}],"e":"…"},\n' +
    ' {"id":"a4","t":"di_tpa","d":4,"f":"tpa","q":"đề","cols":["Cột 1","Cột 2"],"opts":["lựa chọn 1","…"],"a":[0,3],"e":"…"},\n' +
    ' {"id":"a5","t":"di_gi","d":4,"f":"gi","q":"đề","chart":{"type":"bar|line|scatter","x":["nhãn"],"series":[{"name":"..","data":[1,2]}]},"text":"Câu có chỗ trống {0} và {1}","blanks":[{"o":["..",".."],"a":1}],"e":"…"}]}\n' +
    'Quy ước: "a" là chỉ số đáp án đúng tính từ 0; với ds: 0=chỉ (1) đủ, 1=chỉ (2) đủ, 2=cả hai mới đủ, 3=mỗi cái đều đủ, 4=không đủ; với yn: a=0 là cột đầu (Yes/True). Câu RC/MSR có thêm "p":"id đoạn văn". Mã dạng hợp lệ: ' + Object.keys(TYPES).join(', ') + '. d từ 1 (dễ) đến 5 (rất khó). Kiểm tra kỹ đáp án và tính toán trước khi trả lời.';
}

/* ---------- Khởi động ---------- */
(async function init() {
  try { await loadBank(); }
  catch (e) { $('#main').innerHTML = '<div class="card">Không tải được ngân hàng câu hỏi (' + esc(e.message) + '). Kiểm tra mạng rồi tải lại trang.</div>'; return; }
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
