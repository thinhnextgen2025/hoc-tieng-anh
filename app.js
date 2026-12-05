'use strict';
/* ========== Dữ liệu ========== */
const LV = ['', 'A1', 'A2', 'B1', 'B2', 'C1'];
const LVN = ['', 'Mới bắt đầu', 'Sơ cấp', 'Trung cấp', 'Trung cao cấp', 'Cao cấp'];
const SK = { vocab: 'Từ vựng', grammar: 'Ngữ pháp', listen: 'Nghe', speak: 'Nói', read: 'Đọc', write: 'Viết' };
const SKI = { vocab: '🔤', grammar: '🧩', listen: '🎧', speak: '🎤', read: '📖', write: '✍️' };

const VOCAB = [];
for (const lv in VOCAB_RAW) for (const topic in VOCAB_RAW[lv])
  VOCAB_RAW[lv][topic].trim().split('\n').forEach(line => {
    const [w, vi, ex] = line.split('|');
    VOCAB.push({ id: 'v:' + w.trim(), w: w.trim(), vi: vi.trim(), ex: ex.trim(), lv: +lv, topic });
  });
const VMAP = Object.fromEntries(VOCAB.map(v => [v.id, v]));
GRAMMAR.forEach(g => g.qs = g.q.trim().split('\n').map(l => { const p = l.split('|'); return { q: p[0], o: [p[1], p[2], p[3]], e: p[4] || '' }; }));
const GMAP = Object.fromEntries(GRAMMAR.map(g => [g.id, g]));
READING.forEach(r => r.qs = r.q.trim().split('\n').map(l => { const p = l.split('|'); return { q: p[0], o: p.slice(1) }; }));
const RMAP = Object.fromEntries(READING.map(r => [r.id, r]));
const WMAP = Object.fromEntries(WRITING.map(w => [w.id, w]));

/* ========== Lưu trữ ========== */
const KEY = 'hoc_tieng_anh_v1';
function def() {
  return {
    v: 1, created: today(), level: 0, settings: { newPerDay: 8, rate: 0.9, voice: '', mins: 30 },
    cards: {}, known: {}, gram: {}, read: {}, write: {}, sent: {},
    skills: { vocab: null, grammar: null, listen: null, speak: null, read: null, write: null },
    log: {}, plan: null, rot: { w: 0, q: 0 }, lastDone: {}
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) { const d = def(); return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings), skills: Object.assign(d.skills, s.skills) }); } } catch (e) { }
  return def();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Không lưu được tiến độ: ' + e.message); } }

/* ========== Tiện ích ========== */
const $ = s => document.querySelector(s);
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(ds, n) { const [y, m, d] = ds.split('-').map(Number); return today(new Date(y, m - 1, d + n)); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(a, n) { return shuffle(a).slice(0, n); }
function pct(x) { return x == null ? '–' : Math.round(x * 100) + '%'; }
function toast(msg, ms) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms || 2600); }

/* Chuẩn hoá để so sánh câu */
function norm(s) {
  return s.toLowerCase().replace(/[’‘]/g, "'").replace(/%/g, ' percent')
    .replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would')
    .replace(/\b(\d+)\s*(a\.?m\.?|p\.?m\.?)/g, (m, n, x) => n + ' ' + x.replace(/\./g, ''))
    .replace(/[^a-z0-9' \-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}
const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, fifty: 50, hundred: 100 };
function wtok(s) { return norm(s).split(' ').filter(Boolean).map(w => NUMW[w] != null ? String(NUMW[w]) : w); }
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
// So từng từ của câu gốc với câu người học (LCS), trả về đánh dấu + điểm
function compare(target, said) {
  const T = target.split(/\s+/).filter(Boolean), tn = T.map(w => wtok(w).join(' ')), sn = wtok(said);
  const tt = tn.map(x => x.split(' ')[0] || '');
  const m = tt.length, n = sn.length, L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  const eq = (a, b) => a === b || (a.length > 4 && lev(a, b) <= 1);
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = eq(tt[i], sn[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Array(m).fill(false); let i = 0, j = 0;
  while (i < m && j < n) { if (eq(tt[i], sn[j])) { hit[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  tt.forEach((w, k) => { if (!w) hit[k] = true; });
  const score = hit.filter(Boolean).length / Math.max(1, m);
  const html = T.map((w, k) => `<span class="${hit[k] ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ');
  return { score, html };
}

/* ========== Đọc & nghe giọng nói ========== */
let VOICES = [];
function loadVoices() { if (!('speechSynthesis' in window)) return; VOICES = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() { return VOICES.find(v => v.name === S.settings.voice) || VOICES.find(v => /en-US/i.test(v.lang) && /Google|Samantha|Microsoft (Aria|Jenny|Guy)/i.test(v.name)) || VOICES.find(v => /en-US/i.test(v.lang)) || VOICES[0]; }
function say(text, rate) {
  if (!('speechSynthesis' in window)) { toast('Trình duyệt này không đọc được tiếng Anh. Hãy dùng Chrome hoặc Safari.'); return; }
  speechSynthesis.cancel();
  const parts = text.length > 180 ? text.match(/[^.!?\n]+[.!?]?/g).map(s => s.trim()).filter(Boolean) : [text];
  const v = pickVoice();
  parts.forEach(p => { const u = new SpeechSynthesisUtterance(p); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = rate || S.settings.rate; speechSynthesis.speak(u); });
}
window.say = say;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listenMic({ target, continuous, onUpdate, onEnd, onError }) {
  if (!SR) return null;
  const r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = !!continuous; r.maxAlternatives = 3;
  let fin = '';
  r.onresult = e => {
    let inter = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) {
        let best = res[0].transcript;
        if (target) { let bs = -1; for (let a = 0; a < res.length; a++) { const s = compare(target, res[a].transcript).score; if (s > bs) { bs = s; best = res[a].transcript; } } }
        fin += best + ' ';
      } else inter += res[0].transcript;
    }
    onUpdate && onUpdate((fin + inter).trim());
  };
  r.onerror = e => onError && onError(e.error);
  r.onend = () => onEnd && onEnd(fin.trim());
  try { r.start(); } catch (e) { onError && onError(e.message); return null; }
  return r;
}

/* ========== Lặp lại ngắt quãng (SM-2 rút gọn) ========== */
function grade(id, q) {
  const c = S.cards[id] || { ef: 2.5, ivl: 0, reps: 0, lapses: 0, seen: 0 };
  c.seen = (c.seen || 0) + 1;
  if (q < 3) { c.reps = 0; c.ivl = 1; c.lapses++; }
  else { c.reps++; c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.ivl * c.ef); if (q === 5) c.ivl = Math.round(c.ivl * 1.3) || 1; }
  c.ef = Math.max(1.3, Math.min(3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  c.due = addDays(today(), c.ivl); c.last = today(); S.cards[id] = c;
}
function skill(k, score) { const o = S.skills[k]; S.skills[k] = o == null ? score : o * 0.75 + score * 0.25; }
function logXP(k, n) { const d = today(); const L = S.log[d] || (S.log[d] = { xp: 0 }); L.xp += n; L[k] = (L[k] || 0) + 1; }
function streak() { let n = 0, d = today(); if (!(S.log[d] && S.log[d].xp)) d = addDays(d, -1); while (S.log[d] && S.log[d].xp) { n++; d = addDays(d, -1); } return n; }

/* ========== Lập kế hoạch ngày ========== */
function learnedWord(v) { return S.cards[v.id] || S.known[v.id]; }
function weakest() {
  const ks = Object.keys(SK); const untested = ks.filter(k => S.skills[k] == null && k !== 'vocab');
  if (untested.length) return untested[0];
  return ks.reduce((a, b) => S.skills[a] <= S.skills[b] ? a : b);
}
function pickNewWords(n) {
  const L = S.level; let out = [];
  for (let lv = L; lv <= 5 && out.length < n; lv++) out = out.concat(VOCAB.filter(v => v.lv === lv && !learnedWord(v)).slice(0, n - out.length));
  if (out.length < n) out = out.concat(VOCAB.filter(v => v.lv < L && !learnedWord(v)).slice(0, n - out.length));
  return out.map(v => v.id);
}
function pickGrammar() {
  const L = S.level, ok = g => S.gram[g.id] && S.gram[g.id].best >= 0.8;
  const c = GRAMMAR.filter(g => g.lv === L && !ok(g))[0] || GRAMMAR.filter(g => g.lv < L && !ok(g) && !S.cards['g:' + g.id]).pop() || GRAMMAR.filter(g => g.lv === L + 1 && !ok(g) && L < 5 && levelReady().vocab >= 0.6)[0];
  return c ? c.id : null;
}
function sentencePool(mode) {
  const L = S.level, d = today(); let pool = [];
  VOCAB.forEach(v => { if (v.lv <= L && (S.cards[v.id] || v.lv < L)) pool.push(v.ex); });
  for (let lv = Math.max(1, L - 1); lv <= L; lv++) (PHRASES[lv] || []).forEach(p => { pool.push(p); if (mode === 'speak') pool.push(p); });
  if (pool.length < 10) VOCAB.filter(v => v.lv === L).forEach(v => pool.push(v.ex));
  pool = [...new Set(pool)].filter(s => !(S.sent[s] && S.sent[s] > addDays(d, -7)));
  return pool;
}
function pickSentences(n, mode) {
  let pool = sentencePool(mode);
  if (pool.length < n) pool = [...new Set(VOCAB.filter(v => v.lv <= Math.max(1, S.level)).map(v => v.ex).concat(PHRASES[Math.max(1, S.level)]))];
  return pick(pool, n);
}
function pickReading() {
  const L = S.level;
  const r = READING.find(r => r.lv === L && !S.read[r.id]) || READING.filter(r => r.lv < L && !S.read[r.id]).pop() ||
    READING.filter(r => r.lv <= L && S.read[r.id] && S.read[r.id].score < 0.7).sort((a, b) => S.read[a.id].date < S.read[b.id].date ? -1 : 1)[0] ||
    (L < 5 && READING.find(r => r.lv === L + 1 && !S.read[r.id])) ||
    READING.filter(r => r.lv <= L).sort((a, b) => (S.read[a.id] || {}).date < (S.read[b.id] || {}).date ? -1 : 1)[0];
  return r ? r.id : null;
}
function pickWriting() {
  const L = S.level;
  const w = WRITING.find(w => w.lv === L && !S.write[w.id]) || WRITING.filter(w => w.lv < L && !S.write[w.id]).pop();
  if (w) return w.id;
  const at = WRITING.filter(w => w.lv === L); return at[(S.rot.w++) % at.length].id;
}
function buildPlan(force) {
  const d = today();
  if (S.plan && S.plan.date === d && !force) return S.plan;
  const L = S.level, weak = weakest();
  const due = Object.entries(S.cards).filter(([id, c]) => c.due <= d).sort((a, b) => a[1].due < b[1].due ? -1 : a[1].lapses > b[1].lapses ? -1 : 1).map(x => x[0]);
  const tasks = [];
  if (due.length) tasks.push({ k: 'review', ids: due.slice(0, 40), more: Math.max(0, due.length - 40) });
  const nNew = S.settings.newPerDay + (weak === 'vocab' ? 3 : 0) - (due.length > 40 ? 3 : 0);
  const nw = pickNewWords(Math.max(3, nNew)); if (nw.length) tasks.push({ k: 'new', ids: nw });
  const g = pickGrammar(); if (g) tasks.push({ k: 'grammar', id: g });
  tasks.push({ k: 'listen', items: pickSentences(weak === 'listen' ? 8 : 5, 'listen') });
  const qs = SPEAKQ[L]; tasks.push({ k: 'speak', items: pickSentences(weak === 'speak' ? 6 : 4, 'speak'), q: qs[(S.rot.q++) % qs.length] });
  const r = pickReading(); if (r) tasks.push({ k: 'read', id: r });
  const w = pickWriting(); if (w) tasks.push({ k: 'write', id: w });
  // Kỹ năng yếu nhất lên ngay sau phần ôn
  const map = { vocab: 'new', grammar: 'grammar', listen: 'listen', speak: 'speak', read: 'read', write: 'write' };
  const wi = tasks.findIndex(t => t.k === map[weak]);
  if (wi > 1) { const [t] = tasks.splice(wi, 1); tasks.splice(due.length ? 1 : 0, 0, t); }
  tasks.forEach(t => t.weak = (t.k === map[weak]));
  const gt = tasks.find(t => t.k === 'grammar'), rv = tasks.find(t => t.k === 'review');
  if (gt && rv) { rv.ids = rv.ids.filter(id => id !== 'g:' + gt.id); if (!rv.ids.length) tasks.splice(tasks.indexOf(rv), 1); }
  // Gói vừa thời gian mỗi ngày: bỏ bớt kỹ năng vừa luyện gần nhất (vẫn giữ kỹ năng yếu và ít nhất 2 kỹ năng)
  const budget = S.settings.mins || 30, tot = () => tasks.reduce((a, t) => a + taskInfo(t).min, 0);
  const opt = () => tasks.filter(t => ['listen', 'speak', 'read', 'write'].includes(t.k) && !t.weak);
  while (tot() > budget && opt().length > 1) {
    const o = opt().sort((a, b) => (S.lastDone[b.k] || '') < (S.lastDone[a.k] || '') ? -1 : 1)[0];
    tasks.splice(tasks.indexOf(o), 1);
  }
  S.plan = { date: d, tasks, weak }; save(); return S.plan;
}
function taskInfo(t) {
  switch (t.k) {
    case 'review': return { ic: '🔁', name: 'Ôn tập', sk: 'vocab', min: Math.max(2, Math.ceil(t.ids.length * 0.3)), det: `${t.ids.length} mục đến hạn ôn hôm nay` + (t.more ? ` (còn ${t.more} mục để mai)` : '') };
    case 'new': return { ic: '🔤', name: 'Từ mới', sk: 'vocab', min: Math.ceil(t.ids.length * 0.6), det: t.ids.map(id => VMAP[id].w).join(', ') };
    case 'grammar': { const g = GMAP[t.id]; return { ic: '🧩', name: 'Ngữ pháp', sk: 'grammar', min: 4, det: `${g.t} (${LV[g.lv]})` }; }
    case 'listen': return { ic: '🎧', name: 'Nghe chép', sk: 'listen', min: t.items.length, det: `${t.items.length} câu ${S.level <= 2 ? 'nghe điền từ' : 'nghe và chép lại'}` };
    case 'speak': return { ic: '🎤', name: 'Luyện nói', sk: 'speak', min: t.items.length + 1, det: `${t.items.length} câu nói theo + 1 câu trả lời tự do` };
    case 'read': { const r = RMAP[t.id]; return { ic: '📖', name: 'Đọc hiểu', sk: 'read', min: 5, det: `“${r.t}” (${LV[r.lv]})` + (S.read[t.id] ? ' · đọc lại' : '') }; }
    case 'write': { const w = WMAP[t.id]; return { ic: '✍️', name: 'Viết', sk: 'write', min: 7, det: `${w.t} (${w.min}+ từ)` }; }
  }
}

/* ========== Lên trình ========== */
function levelReady(L) {
  L = L || S.level;
  const vs = VOCAB.filter(v => v.lv === L), gs = GRAMMAR.filter(g => g.lv === L), rs = READING.filter(r => r.lv === L);
  return {
    vocab: vs.filter(v => learnedWord(v)).length / vs.length, vN: vs.filter(v => learnedWord(v)).length, vT: vs.length,
    gram: gs.filter(g => S.gram[g.id] && S.gram[g.id].best >= 0.7).length / gs.length, gN: gs.filter(g => S.gram[g.id] && S.gram[g.id].best >= 0.7).length, gT: gs.length,
    read: rs.filter(r => S.read[r.id] && S.read[r.id].score >= 0.6).length / rs.length, rN: rs.filter(r => S.read[r.id] && S.read[r.id].score >= 0.6).length, rT: rs.length
  };
}
function checkLevelUp() {
  if (S.level >= 5) return;
  const r = levelReady();
  if (r.vocab >= 0.85 && r.gram >= 1 && r.read >= 0.99) {
    S.level++; save();
    setTimeout(() => modal(`<div class="big">🎉</div><h2>Lên trình ${LV[S.level]}!</h2><p>Anh đã học đủ từ vựng, ngữ pháp và bài đọc của trình ${LV[S.level - 1]}. Từ mai bài học sẽ ở trình <b>${LV[S.level]} – ${LVN[S.level]}</b>.</p><button class="btn" onclick="closeModal()">Tuyệt!</button>`), 400);
  }
}

/* ========== Giao diện chính ========== */
let TAB = 'home';
function render() {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === TAB));
  const m = $('#main');
  if (!S.level) { m.innerHTML = welcomeHTML(); return; }
  m.innerHTML = TAB === 'home' ? homeHTML() : TAB === 'prog' ? progHTML() : TAB === 'lib' ? libHTML() : setHTML();
  if (TAB === 'set') bindSettings();
  if (TAB === 'lib') bindLib();
}
function go(tab) { TAB = tab; render(); window.scrollTo(0, 0); }
window.go = go;

function welcomeHTML() {
  return `<div class="card hero">
  <h1>Học tiếng Anh mỗi ngày</h1>
  <p>Web tự lên lộ trình cho anh: mỗi ngày mở ra là có sẵn <b>bài mới</b> và <b>bài ôn</b> đủ 4 kỹ năng nghe – nói – đọc – viết, kèm từ vựng và ngữ pháp. Học tới đâu web nhớ tới đó, chỗ nào yếu sẽ được ôn nhiều hơn.</p>
  <ol class="steps"><li>Làm bài kiểm tra xếp trình (khoảng 5 phút, có phần nghe, nhớ bật loa).</li><li>Mỗi ngày bấm <b>Bắt đầu học</b>, làm lần lượt từng phần (mặc định khoảng 30 phút, đổi được trong Cài đặt).</li><li>Xem <b>Tiến độ</b> để biết mình đã học gì, còn yếu gì.</li></ol>
  <button class="btn big" onclick="startPlacement()">Làm bài kiểm tra xếp trình</button>
  <button class="btn ghost" onclick="setLevel(1)">Tôi mới bắt đầu, học từ đầu (A1)</button>
  <p class="muted small">Tiến độ lưu ngay trên trình duyệt của máy này. Có thể sao lưu và chuyển sang máy khác trong phần Cài đặt.</p></div>`;
}
window.setLevel = function (l) { S.level = l; S.plan = null; save(); render(); };

function homeHTML() {
  const p = buildPlan(), st = streak(), xp = (S.log[today()] || {}).xp || 0;
  const done = p.tasks.filter(t => t.done).length, all = p.tasks.length;
  const mins = p.tasks.filter(t => !t.done).reduce((a, t) => a + taskInfo(t).min, 0);
  const lr = levelReady(); const next = p.tasks.find(t => !t.done);
  const hr = new Date().getHours(), hi = hr < 11 ? 'Chào buổi sáng' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  return `<div class="card top">
   <div class="row between"><div><div class="muted small">${hi}</div><h2 style="margin:2px 0">Hôm nay học gì?</h2></div>
   <div class="lvbadge" title="Trình độ hiện tại">${LV[S.level]}<small>${LVN[S.level]}</small></div></div>
   <div class="stats"><div><b>🔥 ${st}</b><span>ngày liên tục</span></div><div><b>⭐ ${xp}</b><span>điểm hôm nay</span></div><div><b>${done}/${all}</b><span>phần đã xong</span></div></div>
   <div class="bar"><i style="width:${all ? done / all * 100 : 0}%"></i></div>
   ${next ? `<button class="btn big" onclick="runTask(${p.tasks.indexOf(next)})">${done ? 'Học tiếp' : 'Bắt đầu học'} · còn khoảng ${mins} phút</button>` : `<div class="done-all">🎉 Xong bài hôm nay! Mai quay lại để ôn đúng lúc sắp quên nhé.</div>`}
  </div>
  <div class="tasks">${p.tasks.map((t, i) => { const f = taskInfo(t); return `<button class="task ${t.done ? 'done' : ''}" onclick="runTask(${i})">
     <span class="ic">${t.done ? '✅' : f.ic}</span><span class="tx"><b>${f.name}${t.weak ? ' <em class="tag">ưu tiên · kỹ năng yếu</em>' : ''}</b><span>${esc(f.det)}</span></span>
     <span class="mn">${t.done ? (t.score != null ? pct(t.score) : 'xong') : '~' + f.min + "'"}</span></button>`; }).join('')}</div>
  ${!next ? `<div class="card"><h3>Muốn học thêm?</h3><div class="row wrap">
     <button class="btn ghost" onclick="extra('new')">+5 từ mới</button><button class="btn ghost" onclick="extra('weak')">Ôn từ hay sai</button>
     <button class="btn ghost" onclick="extra('listen')">Nghe thêm 5 câu</button><button class="btn ghost" onclick="extra('speak')">Nói thêm</button></div></div>` : ''}
  <div class="card"><h3>Đường lên ${S.level < 5 ? LV[S.level + 1] : 'đỉnh'}</h3>
   ${S.level < 5 ? `${mini('Từ vựng ' + LV[S.level], lr.vN, lr.vT, 0.85)}${mini('Ngữ pháp ' + LV[S.level], lr.gN, lr.gT, 1)}${mini('Bài đọc ' + LV[S.level], lr.rN, lr.rT, 1)}
   <p class="muted small">Đủ 85% từ vựng, qua hết chủ điểm ngữ pháp (≥70%) và các bài đọc (≥60%) là tự lên trình.</p>` : '<p>Anh đang ở trình cao nhất của web. Tiếp tục ôn đều để giữ phong độ.</p>'}</div>`;
}
function mini(lbl, n, t, need) { return `<div class="mini"><span>${lbl}</span><div class="bar sm"><i style="width:${n / t * 100}%"></i><u style="left:${need * 100}%"></u></div><span class="muted">${n}/${t}</span></div>`; }

window.extra = function (k) {
  const p = S.plan; let t;
  if (k === 'new') t = { k: 'new', ids: pickNewWords(5) };
  if (k === 'weak') { const ids = Object.entries(S.cards).filter(([id, c]) => id.startsWith('v:')).sort((a, b) => (b[1].lapses - a[1].lapses) || (a[1].ef - b[1].ef)).slice(0, 12).map(x => x[0]); if (!ids.length) return toast('Chưa có từ nào để ôn.'); t = { k: 'review', ids, practice: true }; }
  if (k === 'listen') t = { k: 'listen', items: pickSentences(5, 'listen') };
  if (k === 'speak') t = { k: 'speak', items: pickSentences(4, 'speak'), q: pick(SPEAKQ[S.level], 1)[0] };
  if (!t || (t.ids && !t.ids.length)) return toast('Hết bài để thêm rồi!');
  t.extra = true; p.tasks.push(t); save(); runTask(p.tasks.length - 1);
};

function progHTML() {
  const vs = VOCAB.filter(learnedWord), mastered = Object.entries(S.cards).filter(([id, c]) => id.startsWith('v:') && c.ivl >= 21).length;
  const learning = Object.keys(S.cards).filter(id => id.startsWith('v:')).length;
  const weakW = Object.entries(S.cards).filter(([id, c]) => id.startsWith('v:') && (c.lapses >= 2 || (c.lapses >= 1 && c.ef < 2.2))).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, 15);
  const weakG = GRAMMAR.filter(g => S.gram[g.id] && S.gram[g.id].last < 0.7);
  const todoG = GRAMMAR.filter(g => g.lv <= S.level && !(S.gram[g.id] && S.gram[g.id].best >= 0.7));
  const ws = weakest();
  const days = []; for (let i = 34; i >= 0; i--) { const d = addDays(today(), -i); days.push([d, (S.log[d] || {}).xp || 0]); }
  const totalDays = Object.values(S.log).filter(l => l.xp).length;
  const upcoming = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(today(), i); return [i, Object.values(S.cards).filter(c => i === 0 ? c.due <= d : c.due === d).length]; });
  return `<div class="card"><h2>Tiến độ của anh</h2>
   <div class="stats"><div><b>${LV[S.level]}</b><span>${LVN[S.level]}</span></div><div><b>${vs.length}</b><span>từ đã học</span></div><div><b>${mastered}</b><span>từ nhớ chắc</span></div><div><b>${totalDays}</b><span>ngày đã học</span></div></div></div>
  <div class="card"><h3>Kỹ năng</h3>${Object.keys(SK).map(k => `<div class="mini"><span>${SKI[k]} ${SK[k]}</span><div class="bar sm ${k === ws ? 'warn' : ''}"><i style="width:${(S.skills[k] || 0) * 100}%"></i></div><span>${pct(S.skills[k])}</span></div>`).join('')}
   <p class="small">Yếu nhất: <b>${SK[ws]}</b>. Kế hoạch mỗi ngày tự tăng bài ${SK[ws].toLowerCase()} và đưa lên làm trước.</p></div>
  <div class="card"><h3>Cần học thêm</h3>
   ${weakW.length ? `<p class="small muted">Từ hay quên (bấm để nghe):</p><div class="chips">${weakW.map(([id]) => `<button class="chip" onclick="say(${jsq(VMAP[id].w)})">${esc(VMAP[id].w)} <i>${esc(VMAP[id].vi)}</i></button>`).join('')}</div>` : '<p class="small muted">Chưa có từ nào hay quên. Tốt lắm!</p>'}
   ${weakG.length ? `<p class="small muted">Ngữ pháp làm lần gần nhất dưới 70%:</p>${weakG.map(g => `<button class="linkrow" onclick="practiceGrammar('${g.id}')">🧩 ${g.t} <span>${pct(S.gram[g.id].last)} · luyện lại ›</span></button>`).join('')}` : ''}
   ${todoG.length ? `<p class="small muted">Chủ điểm ngữ pháp chưa qua ở trình hiện tại trở xuống: ${todoG.length}</p>` : ''}</div>
  <div class="card"><h3>Lịch ôn 7 ngày tới</h3><div class="cal7">${upcoming.map(([i, n]) => `<div><b>${n}</b><span>${i === 0 ? 'Hôm nay' : i === 1 ? 'Mai' : '+' + i}</span></div>`).join('')}</div>
   <p class="small muted">Mỗi từ, câu, chủ điểm được hẹn ôn lại đúng lúc sắp quên: nhớ tốt thì giãn ra (1, 3, 7, 18… ngày), quên thì ôn lại sớm.</p></div>
  <div class="card"><h3>35 ngày gần đây</h3><div class="heat">${days.map(([d, x]) => `<i title="${d}: ${x} điểm" class="h${x === 0 ? 0 : x < 30 ? 1 : x < 80 ? 2 : 3}"></i>`).join('')}</div></div>
  <div class="card"><h3>Đã học theo trình</h3>${[1, 2, 3, 4, 5].map(l => { const r = levelReady(l); return `<div class="mini"><span>${LV[l]} <small class="muted">${r.vN}/${r.vT} từ · ${r.gN}/${r.gT} NP · ${r.rN}/${r.rT} bài đọc</small></span><div class="bar sm"><i style="width:${(r.vocab * 0.5 + r.gram * 0.3 + r.read * 0.2) * 100}%"></i></div><span>${pct(r.vocab * 0.5 + r.gram * 0.3 + r.read * 0.2)}</span></div>`; }).join('')}</div>`;
}

let LIBF = { lv: 0, q: '' };
function libHTML() {
  const st = v => S.known[v.id] ? ['Đã biết', 'k'] : !S.cards[v.id] ? ['Chưa học', 'n'] : S.cards[v.id].ivl >= 21 ? ['Nhớ chắc', 'm'] : ['Đang học', 'l'];
  const list = VOCAB.filter(v => (!LIBF.lv || v.lv === LIBF.lv) && (!LIBF.q || (v.w + ' ' + v.vi).toLowerCase().includes(LIBF.q.toLowerCase())));
  return `<div class="card"><h2>Thư viện</h2>
   <div class="row wrap"><input id="libq" placeholder="Tìm từ hoặc nghĩa…" value="${esc(LIBF.q)}"><select id="liblv"><option value="0">Mọi trình</option>${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${LIBF.lv === l ? 'selected' : ''}>${LV[l]}</option>`).join('')}</select></div></div>
  <div class="card"><h3>Ngữ pháp</h3>${GRAMMAR.filter(g => !LIBF.lv || g.lv === LIBF.lv).map(g => `<button class="linkrow" onclick="practiceGrammar('${g.id}')"><span><em class="lv">${LV[g.lv]}</em> ${g.t}</span><span>${S.gram[g.id] ? pct(S.gram[g.id].best) : 'chưa học'} ›</span></button>`).join('')}</div>
  <div class="card"><h3>Từ vựng (${list.length})</h3><div class="wlist">${list.map(v => { const s = st(v); return `<div class="w"><button class="spk" onclick="say(${jsq(v.w)})">🔊</button><div><b>${esc(v.w)}</b> <em class="lv">${LV[v.lv]}</em> <span class="muted">${esc(v.vi)}</span><div class="small muted">${esc(v.ex)}</div></div><span class="st st-${s[1]}">${s[0]}</span></div>`; }).join('')}</div></div>`;
}
function bindLib() {
  $('#libq').oninput = e => { LIBF.q = e.target.value; const p = e.target.selectionStart; render(); const i = $('#libq'); i.focus(); i.setSelectionRange(p, p); };
  $('#liblv').onchange = e => { LIBF.lv = +e.target.value; render(); };
}
window.practiceGrammar = function (id) { const p = buildPlan(); p.tasks.push({ k: 'grammar', id, extra: true }); save(); runTask(p.tasks.length - 1); };

function setHTML() {
  return `<div class="card"><h2>Cài đặt</h2>
   <label>Số từ mới mỗi ngày <select id="snew">${[5, 8, 10, 12, 15].map(n => `<option ${S.settings.newPerDay === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label>Thời gian học mỗi ngày <select id="smins">${[15, 20, 30, 45, 60].map(n => `<option value="${n}" ${S.settings.mins === n ? 'selected' : ''}>${n} phút</option>`).join('')}</select></label>
   <label>Tốc độ đọc <select id="srate">${[[0.7, 'Rất chậm'], [0.8, 'Chậm'], [0.9, 'Vừa'], [1, 'Bình thường']].map(([r, n]) => `<option value="${r}" ${S.settings.rate == r ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label>Giọng đọc <select id="svoice"><option value="">Tự chọn</option>${VOICES.map(v => `<option ${S.settings.voice === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
   <button class="btn ghost" onclick="say('Hello! This is how I sound. Nice to meet you.')">🔊 Nghe thử</button>
   <label>Trình độ <select id="slv">${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${S.level === l ? 'selected' : ''}>${LV[l]} – ${LVN[l]}</option>`).join('')}</select></label>
   <p class="small muted">Micro: ${SR ? 'trình duyệt hỗ trợ nhận giọng nói ✅' : 'trình duyệt này không nhận giọng nói. Phần nói sẽ chuyển sang tự chấm. Nên dùng Chrome (Android, máy tính) hoặc Safari (iPhone).'}</p></div>
  <div class="card"><h3>Sao lưu / chuyển máy</h3><p class="small muted">Tiến độ chỉ nằm trên trình duyệt này. Muốn học trên máy khác: bấm Tải bản sao lưu, gửi file sang máy kia rồi bấm Nạp bản sao lưu.</p>
   <div class="row wrap"><button class="btn ghost" onclick="exportData()">⬇ Tải bản sao lưu</button><label class="btn ghost">⬆ Nạp bản sao lưu<input type="file" id="imp" accept=".json" hidden></label></div></div>
  <div class="card"><h3>Làm lại</h3><div class="row wrap"><button class="btn ghost" onclick="startPlacement()">Làm lại bài xếp trình</button><button class="btn ghost danger" onclick="resetAll()">Xoá hết tiến độ</button></div></div>`;
}
function bindSettings() {
  $('#snew').onchange = e => { S.settings.newPerDay = +e.target.value; save(); toast('Áp dụng từ kế hoạch ngày mai'); };
  $('#smins').onchange = e => { S.settings.mins = +e.target.value; S.plan = null; save(); toast('Đã lập lại kế hoạch hôm nay'); };
  $('#srate').onchange = e => { S.settings.rate = +e.target.value; save(); };
  $('#svoice').onchange = e => { S.settings.voice = e.target.value; save(); say('Hello, nice to meet you.'); };
  $('#slv').onchange = e => { S.level = +e.target.value; S.plan = null; save(); toast('Đã đổi trình, kế hoạch hôm nay được lập lại'); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const o = JSON.parse(t); if (!o.v || !o.cards) throw 0; S = Object.assign(def(), o); save(); toast('Đã nạp tiến độ'); go('home'); }).catch(() => toast('File không đúng định dạng')); };
}
window.exportData = function () { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'hoc-tieng-anh-' + today() + '.json'; a.click(); };
window.resetAll = function () { modal(`<h3>Xoá hết tiến độ?</h3><p>Mọi từ đã học, điểm, lịch ôn sẽ mất. Nên tải bản sao lưu trước.</p><div class="row"><button class="btn ghost" onclick="closeModal()">Thôi</button><button class="btn danger" onclick="S=def();save();closeModal();go('home')">Xoá</button></div>`); };

function modal(html) { $('#modal').innerHTML = `<div class="mbox">${html}</div>`; $('#modal').classList.add('show'); }
window.closeModal = function () { $('#modal').classList.remove('show'); };
window.modal = modal;

/* ========== Khung làm bài ========== */
let RUN = null;
function openRun(title) {
  RUN = { start: Date.now() }; $('#run').classList.add('show'); document.body.classList.add('lock');
  $('#runTitle').textContent = title; setProg(0); $('#stage').innerHTML = '';
}
function setProg(x) { $('#runBar').style.width = Math.round(x * 100) + '%'; }
function closeRun() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (RUN && RUN.rec) try { RUN.rec.abort(); } catch (e) { }
  $('#run').classList.remove('show'); document.body.classList.remove('lock'); RUN = null; render();
}
window.closeRun = closeRun;
function stage(html) { const s = $('#stage'); s.innerHTML = html; s.scrollTop = 0; return s; }
function finishTask(t, score, sk) {
  t.done = true; if (score != null) t.score = score; S.lastDone[t.k] = today(); save(); checkLevelUp();
  const p = S.plan, next = p && p.tasks.find(x => !x.done);
  const msg = score == null ? '' : score >= 0.9 ? 'Xuất sắc! 🎯' : score >= 0.7 ? 'Tốt lắm! 👍' : score >= 0.5 ? 'Khá ổn, mai ôn tiếp nhé.' : 'Chưa tốt lắm, web sẽ cho ôn lại phần này sớm.';
  stage(`<div class="center"><div class="big">${score == null || score >= 0.7 ? '✅' : '💪'}</div><h2>Xong phần ${taskInfo(t).name.toLowerCase()}</h2>
   ${score != null ? `<p class="score">${pct(score)}</p><p>${msg}</p>` : ''}
   ${next ? `<button class="btn big" id="nx">Phần tiếp: ${taskInfo(next).name} ›</button>` : '<p>🎉 Đã xong toàn bộ bài hôm nay!</p>'}
   <button class="btn ghost" onclick="closeRun()">Về trang chính</button></div>`);
  setProg(1);
  if (next) $('#nx').onclick = () => runTask(p.tasks.indexOf(next));
}
window.runTask = function (i) {
  const t = S.plan.tasks[i]; if (!t) return;
  if (t.done && t.k === 'review') t.practice = true;
  openRun(taskInfo(t).ic + ' ' + taskInfo(t).name);
  ({ review: flowReview, new: flowNew, grammar: flowGrammar, listen: flowListen, speak: flowSpeak, read: flowRead, write: flowWrite })[t.k](t);
};

/* Câu hỏi trắc nghiệm */
function mcq({ head, opts, correct, explain, onDone, audio }) {
  const o = shuffle(opts.map((x, i) => ({ x, ok: i === correct })));
  const s = stage(`${head}<div class="opts">${o.map((a, i) => `<button class="opt" data-i="${i}">${esc(a.x)}</button>`).join('')}</div><div id="fb"></div>`);
  if (audio) setTimeout(() => say(audio), 250);
  s.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const ok = o[+b.dataset.i].ok;
    s.querySelectorAll('.opt').forEach((x, i) => { x.disabled = true; if (o[i].ok) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    $('#fb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}">${ok ? 'Đúng rồi!' : 'Chưa đúng.'} ${explain ? esc(explain) : ''}</div><button class="btn big" id="cont">Tiếp ›</button>`;
    $('#cont').onclick = () => onDone(ok); $('#cont').focus();
  });
}
/* Câu hỏi gõ đáp án */
function typeQ({ head, answer, onDone, audio, placeholder }) {
  const s = stage(`${head}<input id="ans" class="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${placeholder || 'Gõ tiếng Anh…'}"><div id="fb"></div><div class="row"><button class="btn ghost" id="idk">Không biết</button><button class="btn big" id="chk">Kiểm tra</button></div>`);
  const inp = $('#ans'); setTimeout(() => inp.focus(), 50); if (audio) setTimeout(() => say(audio), 250);
  const check = (give) => {
    const a = norm(inp.value), b = norm(answer); const d = lev(a, b);
    const q = give ? 0 : a === b ? 4 : (b.length > 4 && d <= 1) ? 3 : 0;
    inp.disabled = true; $('#chk').style.display = 'none'; $('#idk').style.display = 'none';
    $('#fb').innerHTML = `<div class="fb ${q ? 'good' : 'bad'}">${q === 4 ? 'Đúng rồi!' : q === 3 ? 'Gần đúng, chú ý chính tả:' : 'Đáp án:'} <b>${esc(answer)}</b></div><button class="btn big" id="cont">Tiếp ›</button>`;
    $('#cont').onclick = () => onDone(q); $('#cont').focus();
  };
  $('#chk').onclick = () => check(false); $('#idk').onclick = () => check(true);
  inp.onkeydown = e => { if (e.key === 'Enter' && !inp.disabled) check(false); };
}
const jsq = t => esc(JSON.stringify(t));
const spk = (t, slow) => `<button class="spk big" onclick="say(${jsq(t)}${slow ? ',0.65' : ''})">${slow ? '🐢' : '🔊'}</button>`;

/* Từ mới */
function flowNew(t) {
  const words = t.ids.map(id => VMAP[id]); let i = 0; const learn = [];
  const showCard = () => {
    if (i >= words.length) return quiz();
    const v = words[i]; setProg(i / words.length * 0.4);
    stage(`<div class="center"><div class="muted small">Từ ${i + 1}/${words.length} · ${LV[v.lv]} · ${esc(v.topic)}</div>
     <div class="word">${esc(v.w)}</div><div class="row center-row">${spk(v.w)}${spk(v.w, 1)}</div>
     <div class="vi">${esc(v.vi)}</div><div class="ex">${esc(v.ex)} ${spk(v.ex)}</div>
     <div class="row"><button class="btn ghost" id="kn">Biết rồi, bỏ qua</button><button class="btn big" id="nx">Đã nhớ ›</button></div></div>`);
    setTimeout(() => say(v.w), 200);
    $('#nx').onclick = () => { learn.push(v); i++; showCard(); };
    $('#kn').onclick = () => { S.known[v.id] = 1; save(); i++; showCard(); };
  };
  const quiz = () => {
    if (!learn.length) { logXP('vocab', 2); return finishTask(t, null); }
    const err = {}; const q = [];
    shuffle(learn).forEach(v => q.push({ v, m: 'mc' })); shuffle(learn).forEach(v => q.push({ v, m: 'type' }));
    let k = 0, ok = 0;
    const step = () => {
      if (k >= q.length) {
        learn.forEach(v => grade(v.id, err[v.id] ? 3 : 4));
        const sc = ok / q.length; skill('vocab', sc); logXP('vocab', learn.length * 3); return finishTask(t, sc);
      }
      setProg(0.4 + k / q.length * 0.6); const { v, m } = q[k];
      const done = good => { if (!good) err[v.id] = 1; else ok++; k++; step(); };
      if (m === 'mc') {
        const others = pick(VOCAB.filter(x => x.id !== v.id && Math.abs(x.lv - v.lv) <= 1), 3).map(x => x.vi);
        mcq({ head: `<p class="muted small">Chọn nghĩa đúng</p><div class="word">${esc(v.w)} ${spk(v.w)}</div>`, opts: [v.vi, ...others], correct: 0, onDone: done, audio: v.w });
      } else typeQ({ head: `<p class="muted small">Gõ từ tiếng Anh có nghĩa</p><div class="vi big">${esc(v.vi)}</div><div class="hint">${esc(v.ex.replace(new RegExp(v.w.split(' ')[0].slice(0, Math.max(3, v.w.split(' ')[0].length - 2)) + '\\w*', 'i'), '____'))}</div>`, answer: v.w, onDone: qq => done(qq >= 3) });
    };
    step();
  };
  showCard();
}

/* Ôn tập */
function flowReview(t) {
  const queue = t.ids.slice(); const graded = {}; let k = 0, tot = 0, ok = 0; const n0 = queue.length;
  const step = () => {
    if (k >= queue.length) {
      const sc = tot ? ok / tot : 1; logXP('vocab', n0 * 2); save(); return finishTask(t, sc);
    }
    setProg(Math.min(1, k / queue.length)); const id = queue[k]; const again = graded[id] != null;
    const done = q => {
      tot++; if (q >= 3) ok++;
      if (!again) { if (!t.practice) grade(id, q); else if (q < 3) grade(id, q); graded[id] = q; if (q < 3) queue.push(id); }
      const kind = id[0]; skill(kind === 'v' ? 'vocab' : kind === 'g' ? 'grammar' : 'listen', q >= 3 ? 1 : 0);
      k++; save(); step();
    };
    const tag = again ? '<p class="tag2">Làm lại câu sai</p>' : '';
    if (id.startsWith('v:')) {
      const v = VMAP[id], c = S.cards[id] || { reps: 0 }; if (!v) { k++; return step(); }
      const modes = c.reps < 2 ? ['mc', 'listen'] : ['type', 'type', 'listenType', 'mc'];
      const m = again ? 'type' : pick(modes, 1)[0];
      if (m === 'mc') mcq({ head: `${tag}<p class="muted small">Nghĩa của từ này là gì?</p><div class="word">${esc(v.w)} ${spk(v.w)}</div>`, opts: [v.vi, ...pick(VOCAB.filter(x => x.id !== id && Math.abs(x.lv - v.lv) <= 1), 3).map(x => x.vi)], correct: 0, onDone: g => done(g ? 4 : 1) });
      else if (m === 'listen') mcq({ head: `${tag}<p class="muted small">Nghe và chọn nghĩa</p><div class="center">${spk(v.w)}${spk(v.w, 1)}</div>`, audio: v.w, opts: [v.vi, ...pick(VOCAB.filter(x => x.id !== id && Math.abs(x.lv - v.lv) <= 1), 3).map(x => x.vi)], correct: 0, onDone: g => done(g ? 4 : 1) });
      else if (m === 'listenType') typeQ({ head: `${tag}<p class="muted small">Nghe và gõ lại từ</p><div class="center">${spk(v.w)}${spk(v.w, 1)}</div>`, audio: v.w, answer: v.w, onDone: q => done(q ? q : 1) });
      else typeQ({ head: `${tag}<p class="muted small">Gõ từ tiếng Anh</p><div class="vi big">${esc(v.vi)}</div>`, answer: v.w, onDone: q => done(q ? q : 1) });
    } else if (id.startsWith('g:')) {
      const g = GMAP[id.slice(2)]; if (!g) { k++; return step(); }
      const qs = pick(g.qs, 2); let r = 0, j = 0;
      const gq = () => {
        if (j >= qs.length) return done(r === 2 ? 4 : r === 1 ? 3 : 1);
        const x = qs[j]; mcq({ head: `${tag}<p class="muted small">Ôn ngữ pháp: ${g.t}</p><div class="sent">${esc(x.q).replace('___', '<u>&nbsp;?&nbsp;</u>')}</div>`, opts: x.o, correct: 0, explain: x.e, onDone: g2 => { if (g2) r++; j++; gq(); } });
      }; gq();
    } else if (id.startsWith('s:')) {
      const s = id.slice(2); dictation(s, 3, sc => done(sc >= 0.9 ? 4 : sc >= 0.7 ? 3 : 1), tag);
    } else { k++; step(); }
  };
  step();
}

/* Ngữ pháp */
function flowGrammar(t) {
  const g = GMAP[t.id];
  stage(`<div class="muted small">${LV[g.lv]} · Ngữ pháp</div><h2>${g.t}</h2><div class="explain">${g.x}</div>
   <p class="muted small">Ví dụ:</p><ul class="exs">${g.qs.slice(0, 3).map(x => `<li>${esc(x.q.replace('___', x.o[0]))} ${spk(x.q.replace('___', x.o[0]))}</li>`).join('')}</ul>
   <button class="btn big" id="go">Làm bài tập (${g.qs.length} câu) ›</button>`);
  $('#go').onclick = () => {
    const qs = shuffle(g.qs); let j = 0, r = 0;
    const step = () => {
      if (j >= qs.length) {
        const sc = r / qs.length; const o = S.gram[g.id] || { best: 0, tries: 0 };
        S.gram[g.id] = { best: Math.max(o.best, sc), last: sc, tries: o.tries + 1, date: today() };
        grade('g:' + g.id, sc >= 0.8 ? 4 : sc >= 0.6 ? 3 : 1); skill('grammar', sc); logXP('grammar', 10);
        if (sc < 0.8) t.retry = true;
        return finishTask(t, sc);
      }
      setProg(j / qs.length); const x = qs[j];
      mcq({ head: `<p class="muted small">Câu ${j + 1}/${qs.length} · Chọn đáp án đúng</p><div class="sent">${esc(x.q).replace('___', '<u>&nbsp;?&nbsp;</u>')}</div>`, opts: x.o, correct: 0, explain: x.e, onDone: ok => { if (ok) r++; j++; step(); } });
    };
    step();
  };
}

/* Nghe chép chính tả */
function dictation(sent, lvl, cb, tag) {
  const words = sent.split(' ');
  if (lvl <= 2) {
    const cands = words.map((w, i) => [w.replace(/[^A-Za-z']/g, ''), i]).filter(([w]) => w.length >= 3);
    const [gw, gi] = cands.length ? pick(cands, 1)[0] : [words[0], 0];
    const shown = words.map((w, i) => i === gi ? w.replace(gw, '_____') : w).join(' ');
    typeQ({ head: `${tag || ''}<p class="muted small">Nghe và điền từ còn thiếu</p><div class="center">${spk(sent)}${spk(sent, 1)}</div><div class="sent">${esc(shown)}</div>`, audio: sent, answer: gw, onDone: q => cb(q >= 3 ? 1 : 0) });
    return;
  }
  const s = stage(`${tag || ''}<p class="muted small">Nghe và chép lại cả câu (nghe bao nhiêu lần cũng được)</p><div class="center">${spk(sent)}${spk(sent, 1)}</div>
    <textarea id="ans" class="ans" rows="2" autocapitalize="off" spellcheck="false" placeholder="Gõ câu anh nghe được…"></textarea><div id="fb"></div><div class="row"><button class="btn big" id="chk">Kiểm tra</button></div>`);
  setTimeout(() => say(sent), 250);
  $('#chk').onclick = () => {
    const r = compare(sent, $('#ans').value); $('#ans').disabled = true; $('#chk').style.display = 'none';
    $('#fb').innerHTML = `<div class="fb ${r.score >= 0.8 ? 'good' : 'bad'}">Đúng ${pct(r.score)} số từ</div><div class="diff">${r.html}</div><p class="small muted">Chữ đỏ là chỗ anh nghe sót hoặc viết sai.</p><button class="btn big" id="cont">Tiếp ›</button>`;
    $('#cont').onclick = () => cb(r.score);
  };
}
function flowListen(t) {
  let j = 0, sum = 0;
  const step = () => {
    if (j >= t.items.length) { const sc = sum / t.items.length; skill('listen', sc); logXP('listen', 10); return finishTask(t, sc); }
    setProg(j / t.items.length); const s = t.items[j];
    dictation(s, S.level, sc => {
      sum += sc; S.sent[s] = today();
      if (sc < 0.8) grade('s:' + s, 1); else if (S.cards['s:' + s]) grade('s:' + s, 4);
      j++; save(); step();
    }, `<div class="muted small">Câu ${j + 1}/${t.items.length}</div>`);
  };
  step();
}

/* Luyện nói */
function micBtn() { return SR ? `<button class="mic" id="mic">🎤<span>Bấm để nói</span></button>` : ''; }
function flowSpeak(t) {
  let j = 0, sum = 0;
  const step = () => {
    if (j >= t.items.length) return freeQ();
    setProg(j / (t.items.length + 1)); const s = t.items[j]; let best = 0, tries = 0;
    stage(`<div class="muted small">Câu ${j + 1}/${t.items.length} · Nghe rồi nói theo, càng giống càng tốt</div>
     <div class="sent big">${esc(s)}</div><div class="row center-row">${spk(s)}${spk(s, 1)}</div>
     ${SR ? micBtn() + '<div id="heard" class="heard"></div>' : '<p class="small muted">Trình duyệt này không nhận giọng nói. Hãy nghe, nói to theo 2–3 lần rồi tự chấm.</p><div class="row"><button class="btn ghost" data-s="0.4">Còn vấp</button><button class="btn ghost" data-s="0.7">Tạm được</button><button class="btn" data-s="1">Trôi chảy</button></div>'}
     <div id="fb"></div><div class="row"><button class="btn ghost" id="skip">Bỏ qua</button><button class="btn big" id="nx" ${SR ? 'disabled' : 'style="display:none"'}>Tiếp ›</button></div>`);
    setTimeout(() => say(s), 250);
    const next = sc => { sum += sc; S.sent[s] = today(); if (sc < 0.6) grade('s:' + s, 1); j++; save(); step(); };
    $('#skip').onclick = () => next(best);
    $('#nx').onclick = () => next(best);
    document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => next(+b.dataset.s));
    if (SR) $('#mic').onclick = () => {
      const mic = $('#mic'); if (RUN.rec) { RUN.rec.stop(); return; }
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      mic.classList.add('on'); mic.querySelector('span').textContent = 'Đang nghe… bấm để dừng';
      RUN.rec = listenMic({
        target: s, onUpdate: x => $('#heard').textContent = x,
        onEnd: x => {
          RUN.rec = null; mic.classList.remove('on'); mic.querySelector('span').textContent = 'Nói lại';
          if (!x) { $('#fb').innerHTML = '<div class="fb bad">Chưa nghe thấy gì. Kiểm tra micro rồi thử lại.</div>'; return; }
          tries++; const r = compare(s, x); best = Math.max(best, r.score);
          $('#fb').innerHTML = `<div class="fb ${r.score >= 0.8 ? 'good' : 'bad'}">Khớp ${pct(r.score)}${r.score >= 0.9 ? ' · rất tốt!' : r.score >= 0.7 ? ' · khá tốt' : ' · nghe lại chỗ đỏ rồi thử lần nữa'}</div><div class="diff">${r.html}</div>`;
          $('#nx').disabled = false;
        },
        onError: e => { RUN.rec = null; mic.classList.remove('on'); mic.querySelector('span').textContent = 'Bấm để nói'; $('#fb').innerHTML = `<div class="fb bad">${e === 'not-allowed' ? 'Anh cần cho phép web dùng micro (biểu tượng ổ khoá trên thanh địa chỉ).' : 'Không nhận được giọng nói (' + esc(e) + '). Thử lại.'}</div>`; $('#nx').disabled = false; }
      });
    };
  };
  const freeQ = () => {
    setProg(t.items.length / (t.items.length + 1));
    const [q, hint, starter] = t.q.split('|'); const target = 10 + S.level * 12; let text = '';
    stage(`<div class="muted small">Trả lời tự do · nói khoảng ${target}+ từ</div><div class="sent big">${esc(q)}</div><div class="row center-row">${spk(q)}</div>
     <p class="small">💡 ${esc(hint)}<br><span class="muted">Mở đầu gợi ý: <i>${esc(starter)}</i></span></p>
     ${SR ? micBtn() + '<div id="heard" class="heard"></div>' : '<textarea id="ans" class="ans" rows="4" placeholder="Trình duyệt không nhận giọng nói: hãy nói to câu trả lời, rồi gõ tóm tắt vào đây"></textarea>'}
     <div id="fb"></div><button class="btn big" id="nx">Xong ›</button>`);
    setTimeout(() => say(q), 250);
    if (SR) $('#mic').onclick = () => {
      const mic = $('#mic'); if (RUN.rec) { RUN.rec.stop(); return; }
      mic.classList.add('on'); mic.querySelector('span').textContent = 'Đang nghe… bấm để dừng';
      const base = text;
      RUN.rec = listenMic({ continuous: true, onUpdate: x => { $('#heard').textContent = (base + ' ' + x).trim(); }, onEnd: x => { RUN.rec = null; text = (base + ' ' + x).trim(); $('#heard').textContent = text; mic.classList.remove('on'); mic.querySelector('span').textContent = 'Nói tiếp'; }, onError: () => { RUN.rec = null; mic.classList.remove('on'); } });
    };
    $('#nx').onclick = () => {
      if (RUN.rec) { RUN.rec.stop(); }
      text = SR ? $('#heard').textContent.trim() : $('#ans').value;
      const n = wtok(text).length; const links = (text.match(/\b(because|so|but|however|then|first|also|for example|although|therefore|as a result|in my opinion)\b/gi) || []).length;
      const sc = Math.min(1, n / target) * 0.8 + Math.min(1, links / 2) * 0.2;
      const shadow = sum / Math.max(1, t.items.length); const total = t.items.length ? shadow * 0.6 + sc * 0.4 : sc;
      skill('speak', total); logXP('speak', 12);
      stage(`<h3>Câu trả lời của anh</h3><div class="heard">${esc(text) || '<i>(trống)</i>'}</div>
       <p>${n} từ / mục tiêu ${target} · ${links} từ nối${links < 2 ? ' (nên dùng thêm because, however, for example…)' : ''}</p>
       <p class="small muted">Muốn được sửa chi tiết: bấm nút dưới để chép, dán vào Claude hoặc ChatGPT.</p>
       <button class="btn ghost" id="cp">📋 Chép lời nhờ AI sửa</button> <button class="btn big" id="fin">Hoàn thành ›</button>`);
      $('#cp').onclick = () => copyText(`I'm learning English (level ${LV[S.level]}). Question: "${q}". My spoken answer (speech-to-text): "${text}". Please correct my mistakes, explain briefly in Vietnamese, and give a better natural version.`);
      $('#fin').onclick = () => finishTask(t, total);
    };
  };
  step();
}
function copyText(s) { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast('Đã chép. Dán vào Claude để được sửa.')).catch(() => { modal(`<p>Chép đoạn này:</p><textarea class="ans" rows="6">${esc(s)}</textarea><button class="btn" onclick="closeModal()">Đóng</button>`); }); }

/* Đọc hiểu */
function flowRead(t) {
  const r = RMAP[t.id];
  const words = VOCAB.filter(v => v.lv <= r.lv + 1).sort((a, b) => b.w.length - a.w.length);
  let html = esc(r.p);
  const used = new Set();
  words.forEach(v => {
    if (used.size > 25 || ['yet', 'still', 'mean', 'right', 'free', 'close', 'order', 'check', 'stock'].includes(v.w) && v.lv < r.lv) return;
    const re = new RegExp(`\\b(${v.w.replace(/[-]/g, '\\-')}(?:s|es|ed|d|ing)?)\\b(?![^<]*>)`, 'i');
    if (re.test(html)) { html = html.replace(re, `<span class="gl" data-id="${esc(v.id)}">$1</span>`); used.add(v.id); }
  });
  const s = stage(`<div class="muted small">${LV[r.lv]} · Đọc hiểu · bấm vào từ gạch chân để xem nghĩa</div><h2>${esc(r.t)}</h2>
   <div class="row">${spk(r.p)}<span class="small muted">Nghe cả bài</span></div><div class="passage">${html.replace(/\n/g, '<br>')}</div><div id="gloss"></div>
   <button class="btn big" id="go">Trả lời ${r.qs.length} câu hỏi ›</button>`);
  s.querySelectorAll('.gl').forEach(el => el.onclick = () => {
    const v = VMAP[el.dataset.id]; const learned = learnedWord(v);
    $('#gloss').innerHTML = `<div class="glbox"><b>${esc(v.w)}</b> ${spk(v.w)} — ${esc(v.vi)}<div class="small muted">${esc(v.ex)}</div>${learned ? '' : `<button class="btn ghost sm" id="addw">+ Thêm vào từ cần học</button>`}</div>`;
    say(v.w);
    if (!learned) $('#addw').onclick = () => { grade(v.id, 2); save(); toast('Đã thêm, mai sẽ ôn từ này'); $('#addw').remove(); };
  });
  $('#go').onclick = () => {
    let j = 0, ok = 0;
    const step = () => {
      if (j >= r.qs.length) {
        const sc = ok / r.qs.length; S.read[r.id] = { score: Math.max(sc, (S.read[r.id] || {}).score || 0), last: sc, date: today() };
        skill('read', sc); logXP('read', 12); return finishTask(t, sc);
      }
      setProg(j / r.qs.length); const x = r.qs[j];
      mcq({ head: `<details class="peek"><summary>Xem lại bài đọc</summary><div class="passage small">${esc(r.p).replace(/\n/g, '<br>')}</div></details><p class="muted small">Câu ${j + 1}/${r.qs.length}</p><div class="sent">${esc(x.q)}</div>`, opts: x.o, correct: 0, onDone: g => { if (g) ok++; j++; step(); } });
    };
    step();
  };
}

/* Viết */
const RULES = [
  [/\bi\b/g, 'Chữ "I" (tôi) luôn viết hoa.', m => m === 'i'],
  [/\bi am agree\b|\bi'm agree\b/gi, 'Không dùng "am" với agree: viết "I agree".'],
  [/\bdiscuss about\b/gi, '"discuss" không cần "about": discuss the plan.'],
  [/\bmore (better|worse|bigger|cheaper|higher|lower|faster)\b/gi, 'Không dùng "more" với so sánh -er.'],
  [/\b(he|she|it) (have|go|want|like|need|work|make|say)\b/gi, 'Ngôi he/she/it ở hiện tại đơn: động từ thêm -s (has, goes, wants…).', (m, s, i) => !/\b(did|does|do|didn't|doesn't|can|could|will|would|should|must|might|may|let|make|made|help|helped|to|not|that|why|where|what|when|how)\s+$/i.test(s.slice(Math.max(0, i - 14), i))],
  [/\b(informations|advices|equipments|furnitures|feedbacks|peoples|staffs|homeworks)\b/gi, 'Danh từ này không đếm được / đã là số nhiều, không thêm -s.'],
  [/\bexplain me\b/gi, 'Viết "explain to me".'],
  [/\b(can|must|should|will|could|would) to\b/gi, 'Sau động từ khuyết thiếu không dùng "to".'],
  [/\bdidn'?t (went|saw|came|did|had|made|got|bought|sent|took)\b/gi, 'Sau didn\'t dùng động từ nguyên mẫu (didn\'t go).'],
  [/\bsince \d+ (years|months|days|weeks)\b/gi, 'Khoảng thời gian dùng "for" (for 5 years); "since" + mốc (since 2020).'],
  [/\b(return back|repeat again)\b/gi, 'Thừa từ: chỉ cần "return" / "repeat".'],
  [/\bdepend of\b/gi, 'Viết "depend on".'],
  [/\bmarried with\b/gi, 'Viết "married to".'],
  [/\ba (?=[aeio]\w)/gi, 'Trước từ bắt đầu bằng nguyên âm dùng "an".', (m, s, i) => !/^a (one|euro|use|user|uni)/i.test(s.slice(i, i + 8))],
  [/\b(very much like)\b/gi, 'Nên viết "like … very much" hoặc "really like".'],
  [/\b(look forward to) (meet|see|hear|work)\b/gi, 'look forward to + V-ing (hearing, meeting).'],
  [/\b(enjoy|finish|avoid|suggest|mind) to \w+/gi, 'Động từ này đi với V-ing, không đi với to V.'],
  [/ {2,}/g, 'Thừa khoảng trắng.'],
  [/ ,|\s\./g, 'Không để khoảng trắng trước dấu câu.']
];
function localCheck(text) {
  const out = [];
  RULES.forEach(([re, msg, f]) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) { if (!f || f(m[0], text, m.index)) out.push({ off: m.index, len: m[0].length, msg, frag: m[0] }); if (!re.global) break; } });
  text.split(/(?<=[.!?])\s+/).forEach(sn => { const i = text.indexOf(sn); if (sn && /^[a-z]/.test(sn)) out.push({ off: i, len: 1, msg: 'Đầu câu phải viết hoa.', frag: sn.slice(0, 12) + '…' }); });
  if (text.trim() && !/[.!?]["')]?\s*$/.test(text.trim())) out.push({ off: text.length - 1, len: 1, msg: 'Cuối bài thiếu dấu chấm.', frag: text.trim().slice(-12) });
  return out;
}
async function ltCheck(text) {
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 9000);
    const r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ text, language: 'en-US' }) });
    clearTimeout(tm); if (!r.ok) return null; const j = await r.json();
    return j.matches.map(m => ({ off: m.offset, len: m.length, msg: m.message, frag: text.substr(m.offset, m.length), rep: (m.replacements || []).slice(0, 3).map(x => x.value) }));
  } catch (e) { return null; }
}
function flowWrite(t) {
  const w = WMAP[t.id]; const prev = (S.write[w.id] || []).slice(-1)[0];
  stage(`<div class="muted small">${LV[w.lv]} · Viết · tối thiểu ${w.min} từ</div><h2>${esc(w.t)}</h2><p>${esc(w.vi)}</p>
   <p class="small">💡 Nên dùng: ${w.k.map(k => `<code>${esc(k)}</code>`).join(' ')}</p>
   <textarea id="ans" class="ans write" rows="9" spellcheck="true" placeholder="Viết bằng tiếng Anh…">${prev && prev.text ? esc(prev.text) : ''}</textarea>
   <div class="row between"><span id="wc" class="small muted">0 từ</span><span class="small muted">Tự lưu nháp</span></div>
   <div class="row"><button class="btn ghost" id="mdl">Xem bài mẫu</button><button class="btn big" id="chk">Chấm bài ›</button></div><div id="mdlbox"></div>`);
  const ta = $('#ans'), wc = () => { $('#wc').textContent = wtok(ta.value).length + ' từ'; };
  const dk = 'draft_' + w.id; if (!ta.value && localStorage.getItem(dk)) ta.value = localStorage.getItem(dk);
  ta.oninput = () => { wc(); localStorage.setItem(dk, ta.value); }; wc();
  let peeked = false;
  $('#mdl').onclick = () => { peeked = true; $('#mdlbox').innerHTML = `<div class="model"><b>Bài mẫu</b> ${spk(w.m)}<p>${esc(w.m).replace(/\n/g, '<br>')}</p><p class="small muted">Đọc tham khảo rồi tự viết theo ý mình, đừng chép nguyên văn.</p></div>`; };
  $('#chk').onclick = async () => {
    const text = ta.value.trim(); const n = wtok(text).length;
    if (n < 5) return toast('Viết thêm một chút đã anh nhé');
    $('#chk').disabled = true; $('#chk').textContent = 'Đang chấm…';
    let issues = localCheck(text); const lt = await ltCheck(text);
    if (lt) { lt.forEach(m => { if (!issues.some(x => Math.abs(x.off - m.off) < 2)) issues.push(m); }); }
    issues.sort((a, b) => a.off - b.off);
    const used = w.k.filter(k => text.toLowerCase().includes(k.toLowerCase().replace(/\.\.\./g, '')));
    const sents = text.split(/[.!?]+/).filter(x => x.trim()).length;
    const lenS = Math.min(1, n / w.min), errS = Math.max(0, 1 - issues.length / Math.max(3, n / 8)), keyS = used.length / w.k.length;
    let sc = lenS * 0.35 + errS * 0.45 + keyS * 0.2; if (peeked) sc *= 0.9;
    S.write[w.id] = (S.write[w.id] || []).concat([{ date: today(), words: n, score: sc, text }]).slice(-5);
    skill('write', sc); logXP('write', 15); localStorage.removeItem(dk); save();
    let marked = '', pos = 0; issues.forEach(m => { if (m.off < pos) return; marked += esc(text.slice(pos, m.off)) + `<mark title="${esc(m.msg)}">${esc(text.substr(m.off, m.len)) || '␣'}</mark>`; pos = m.off + m.len; }); marked += esc(text.slice(pos));
    stage(`<h2>Kết quả: ${pct(sc)}</h2>
     <div class="stats"><div><b>${n}</b><span>từ (cần ${w.min})</span></div><div><b>${sents}</b><span>câu</span></div><div><b>${issues.length}</b><span>lỗi phát hiện</span></div><div><b>${used.length}/${w.k.length}</b><span>cụm nên dùng</span></div></div>
     <div class="passage">${marked.replace(/\n/g, '<br>')}</div>
     ${issues.length ? `<h3>Lỗi cần sửa</h3><ol class="issues">${issues.slice(0, 20).map(m => `<li><b>${esc(m.frag)}</b>: ${esc(m.msg)}${m.rep && m.rep.length ? ` → <i>${m.rep.map(esc).join(', ')}</i>` : ''}</li>`).join('')}</ol>` : '<p class="fb good">Không phát hiện lỗi ngữ pháp, chính tả cơ bản.</p>'}
     <p class="small muted">${lt ? 'Đã kiểm tra bằng bộ quy tắc của web và LanguageTool.' : 'Đã kiểm tra bằng bộ quy tắc của web (không kết nối được LanguageTool nên có thể sót lỗi chính tả).'} Muốn sửa sâu về cách diễn đạt, chép bài nhờ AI.</p>
     <div class="model"><b>Bài mẫu để so sánh</b> ${spk(w.m)}<p>${esc(w.m).replace(/\n/g, '<br>')}</p></div>
     <div class="row wrap"><button class="btn ghost" id="cp">📋 Chép lời nhờ AI sửa</button><button class="btn ghost" id="again">Viết lại</button><button class="btn big" id="fin">Hoàn thành ›</button></div>`);
    $('#cp').onclick = () => copyText(`I'm learning English (level ${LV[S.level]}). Task: ${w.t} – ${w.vi}\nMy text:\n"""${text}"""\nPlease: 1) list my grammar/vocabulary mistakes with short explanations in Vietnamese, 2) rewrite it naturally at ${LV[Math.min(5, S.level + 1)]} level, 3) give me 3 useful phrases to remember.`);
    $('#again').onclick = () => { localStorage.setItem(dk, text); flowWrite(t); };
    $('#fin').onclick = () => finishTask(t, sc);
  };
}

/* ========== Bài kiểm tra xếp trình ========== */
window.startPlacement = function () {
  openRun('📝 Kiểm tra xếp trình');
  const N = 18; let L = 2, k = 0, upStreak = 0; const res = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0], 5: [0, 0] }; const byType = { vocab: [0, 0], grammar: [0, 0], listen: [0, 0] };
  const usedV = new Set(), usedG = new Set();
  stage(`<div class="center"><h2>Kiểm tra xếp trình</h2><p>${N} câu, câu sau khó hay dễ tuỳ câu trước anh làm đúng hay sai. Có câu nghe nên bật loa nhé.</p><p class="small muted">Không biết thì chọn bừa, đừng tra từ điển để web xếp đúng trình.</p>${spk('Hello! Can you hear me clearly?')}<p class="small muted">Bấm loa để thử âm thanh</p><button class="btn big" id="go">Bắt đầu ›</button></div>`);
  const ask = () => {
    if (k >= N) return result();
    setProg(k / N); const type = ['vocab', 'grammar', 'listen'][k % 3];
    const done = ok => {
      res[L][1]++; byType[type][1]++; if (ok) { res[L][0]++; byType[type][0]++; }
      if (ok) { upStreak++; if (upStreak >= (L <= 2 ? 1 : 2) && L < 5) { L++; upStreak = 0; } } else { upStreak = 0; if (L > 1) L--; }
      k++; ask();
    };
    const head = `<div class="muted small">Câu ${k + 1}/${N}</div>`;
    if (type === 'vocab') {
      const v = pick(VOCAB.filter(x => x.lv === L && !usedV.has(x.id)), 1)[0]; usedV.add(v.id);
      mcq({ head: head + `<p class="muted small">Nghĩa của từ:</p><div class="word">${esc(v.w)}</div>`, opts: [v.vi, ...pick(VOCAB.filter(x => x.lv === L && x.id !== v.id), 3).map(x => x.vi)], correct: 0, onDone: done });
    } else if (type === 'grammar') {
      const pool = GRAMMAR.filter(g => g.lv === L).flatMap(g => g.qs.map(q => [g.id, q])).filter(([id, q]) => !usedG.has(q.q));
      const [gid, q] = pick(pool, 1)[0]; usedG.add(q.q);
      mcq({ head: head + `<p class="muted small">Chọn đáp án đúng:</p><div class="sent">${esc(q.q).replace('___', '<u>&nbsp;?&nbsp;</u>')}</div>`, opts: q.o, correct: 0, onDone: done });
    } else {
      const vs = pick(VOCAB.filter(x => x.lv === L), 4); const target = vs[0].ex;
      mcq({ head: head + `<p class="muted small">Nghe và chọn câu anh nghe được:</p><div class="center">${spk(target)}${spk(target, 1)}</div>`, audio: target, opts: vs.map(v => v.ex), correct: 0, onDone: done });
    }
  };
  const result = () => {
    let lv = 1; for (let l = 1; l <= 5; l++) { const [c, n] = res[l]; if (n >= 2 && c / n >= 0.6) lv = l; else if (n >= 2 && l > lv) break; }
    S.level = lv; S.plan = null;
    const r = x => x[1] ? x[0] / x[1] : null; S.skills.vocab = r(byType.vocab); S.skills.grammar = r(byType.grammar); S.skills.listen = r(byType.listen);
    // Từ ở trình thấp hơn coi như đã quen: không bắt học lại, chỉ ôn nếu sai
    save();
    setProg(1);
    stage(`<div class="center"><div class="big">🎯</div><h2>Trình độ của anh: ${LV[lv]}</h2><p><b>${LVN[lv]}</b></p>
     <div class="stats"><div><b>${pct(r(byType.vocab))}</b><span>Từ vựng</span></div><div><b>${pct(r(byType.grammar))}</b><span>Ngữ pháp</span></div><div><b>${pct(r(byType.listen))}</b><span>Nghe</span></div></div>
     <p class="small">Lộ trình bắt đầu ở ${LV[lv]}. Nói, đọc, viết sẽ được đánh giá dần qua bài hằng ngày. Thấy dễ hay khó quá có thể đổi trình trong Cài đặt.</p>
     <button class="btn big" onclick="closeRun();go('home')">Xem bài hôm nay ›</button></div>`);
  };
  $('#go').onclick = ask;
};

/* ========== Khởi động ========== */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => go(b.dataset.tab));
$('#runClose').onclick = closeRun;
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.plan && S.plan.date !== today() && !RUN) render(); });
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
