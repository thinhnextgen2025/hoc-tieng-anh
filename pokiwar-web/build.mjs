// Biến bộ mã nguồn Pokiwar Offline đã giải nén thành bản web.
// node build.mjs <Pokiverse_Project> <godot linux> <thư mục web_nothreads_release đã giải nén>
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
const [R, GODOT, TPL] = process.argv.slice(2).map(x => path.resolve(x)), here = import.meta.dirname, WEB = here + '/web', TMP = here + '/tam';
fs.mkdirSync(TMP, { recursive: true });
const size = p => fs.statSync(path.join(R, p)).size, has = p => fs.existsSync(path.join(R, p)), text = p => fs.readFileSync(path.join(R, p), 'utf8');
const IMG = /\.(webp|png|jpg)$/, all = [];
(function walk(d) { for (const e of fs.readdirSync(path.join(R, d), { withFileTypes: true })) { const p = d ? d + '/' + e.name : e.name; if (p === '.godot') continue; e.isDirectory() ? walk(p) : all.push(p) } })('');
const lit = new Set(); for (const p of all) if (p.endsWith('.gd')) for (const m of text(p).matchAll(/load\("res:\/\/([^"]+)"/g)) lit.add(m[1]);
const pack = {}, tree = {}, put = (p, v) => { (tree[path.dirname(p) === '.' ? '' : path.dirname(p)] ??= {})[path.basename(p)] = v };
const inPack = p => { pack[p] = path.join(R, p) }, patched = (p, s) => { const f = TMP + '/' + p.replaceAll('/', '__'); fs.writeFileSync(f, s); pack[p] = f };
const vram = [], have = new Set(all);
for (const p of all) {
  if (p.endsWith('.import')) {
    const src = p.slice(0, -7), t = text(p);
    if (/"vram_texture": true/.test(t)) { vram.push([src, t]); continue }
    inPack(p); const q = /^path="res:\/\/([^"]+)"/m.exec(t)?.[1]; if (!q) continue;
    if (lit.has(src) || !IMG.test(src)) inPack(q); else put(q, size(q));
    if (src.endsWith('.webp') && !have.has(src)) put(src, [size(q) - 56, q, 56]);
  } else if (IMG.test(p)) put(p, size(p));
  else if (!have.has(p + '.import')) inPack(p);
}
// Ảnh nén kiểu card màn hình PC (điện thoại không đọc được): nén lại webp, tự dựng .ctex lúc chơi.
async function one([p, t]) {
  const f = path.join(R, p), mark = f + '.xong'; let b = fs.readFileSync(f);
  if (!fs.existsSync(mark)) { const n = await sharp(b).webp({ quality: 82, alphaQuality: 90 }).toBuffer(); if (n.length < b.length) { fs.writeFileSync(f + '.t', n); fs.renameSync(f + '.t', f); b = n } fs.writeFileSync(mark, '') }
  const { width: w, height: h } = await sharp(b).metadata(), q = `.godot/imported/${path.basename(p)}-${crypto.createHash('md5').update('res://' + p).digest('hex')}.ctex`;
  put(p, b.length); put(q, [b.length + 56, p, -56, w, h]);
  const s = t.replace(/^path\.bptc="[^"]*"/m, `path="res://${q}"`).replace('"imported_formats": ["s3tc_bptc"],\n', '').replace('"vram_texture": true', '"vram_texture": false').replace('.bptc.ctex', '.ctex').replace('compress/mode=2', 'compress/mode=0');
  if (!s.includes('path="res://')) throw Error('import la: ' + p); patched(p + '.import', s);
}
for (let i = 0; i < vram.length; i += 8) await Promise.all(vram.slice(i, i + 8).map(one));
for (const p of ['.godot/global_script_class_cache.cfg', '.godot/uid_cache.bin', '.godot/scene_groups_cache.cfg']) inPack(p);
for (const p in pack) if (p.endsWith('.xong')) delete pack[p];
function edit(p, find, make) { const s = text(p); if (s.split(find).length !== 2) throw Error('khong tim thay cho sua: ' + p); patched(p, s.replace(find, () => make(find))) }
edit('net/api.gd', '\tvar url: = String(ProjectSettings.get_setting("pokiwar/api_base_url", "http://127.0.0.1:8080"))', f => f + '\n\tif OS.has_feature("web"): url = String(JavaScriptBridge.eval("location.origin", true))');
edit('dev08/world.gd', '\tvar win: = get_window()\n\tvar usable', f => '\tif OS.has_feature("web"):\n\t\tget_window().content_scale_size = Vector2i(1632, 1080)\n\t\treturn\n' + f);
edit('dev15/auth/login.gd', '\temail.grab_focus.call_deferred()', f => '\tif OS.has_feature("web"):\n\t\temail.text = "player@local.dev"\n\t\t(find_child("Password", true, false) as LineEdit).text = "12345678"\n\t\treturn\n' + f);
fs.writeFileSync(TMP + '/pack.json', JSON.stringify(pack)); fs.writeFileSync(WEB + '/files.json', JSON.stringify(tree));
const r = spawnSync(GODOT, ['--headless', '--path', here + '/dong-goi', '-s', 'pack.gd', '--', TMP + '/pack.json', WEB + '/game.pck'], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stdout, r.stderr); process.exit(1) }
for (const f of ['godot.wasm', 'godot.audio.worklet.js', 'godot.audio.position.worklet.js']) fs.copyFileSync(TPL + '/' + f, WEB + '/' + f);
const js = fs.readFileSync(TPL + '/godot.js', 'utf8'), a = 'Module["initFS"]=GodotFS.init;'; if (js.split(a).length !== 2) throw Error('godot.js khac ban 4.7.2');
fs.writeFileSync(WEB + '/godot.js', js.replace(a, 'Module["initFS"]=function(p){return Promise.resolve(GodotFS.init(p)).then(v=>{globalThis.__lazyInstall(FS);return v})};'));
fs.rmSync(TMP, { recursive: true });
console.log('xong:', Object.keys(pack).length, 'file trong goi,', Object.values(tree).reduce((s, x) => s + Object.keys(x).length, 0), 'anh tai dan, game.pck', Math.round(fs.statSync(WEB + '/game.pck').size / 1e6), 'MB');
