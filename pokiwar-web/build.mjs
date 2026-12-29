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
// Bản nhẹ cho điện thoại: ảnh còn nửa mỗi chiều (1/4 bộ nhớ). Đầu file .ctex vẫn ghi cỡ gốc nên game vẽ đúng chỗ.
const NHE = path.join(R, '..', 'nhe'), light = structuredClone(tree), lightPack = {};
async function half(q, v) {
  const out = path.join(NHE, q);
  if (!fs.existsSync(out)) {
    let head, body;
    if (typeof v === 'number') { const b = fs.readFileSync(path.join(R, q)); head = Buffer.from(b.subarray(0, 56)); body = b.subarray(56) }
    else { body = fs.readFileSync(path.join(R, v[1])); head = Buffer.alloc(56); head.write('GST2'); [1, v[3], v[4], 0x0D000000, 0xFFFFFFFF, 0, 0, 0, 2].forEach((x, i) => head.writeUInt32LE(x, 4 + i * 4)); head.writeUInt32LE(5, 48) }
    if (head.toString('latin1', 0, 4) !== 'GST2' || head.readUInt32LE(36) !== 2 || head.readUInt32LE(44) !== 0 || body.toString('latin1', 0, 4) !== 'RIFF') return null;
    const w = head.readUInt32LE(8), h = head.readUInt32LE(12); if (Math.max(w, h) <= 256) return null;
    const w2 = Math.max(1, Math.round(w / 2)), h2 = Math.max(1, Math.round(h / 2));
    // Alpha phải còn nguyên kiểu: ảnh gốc có alpha thì ảnh nhỏ cũng có.
    const n = await sharp(body).resize(w2, h2, { fit: 'fill', kernel: 'lanczos3' }).webp({ quality: 84, alphaQuality: 92, effort: 3 }).toBuffer();
    head.writeUInt16LE(w2, 40); head.writeUInt16LE(h2, 42); head.writeUInt32LE(n.length, 52);
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out + '.t', Buffer.concat([head, n])); fs.renameSync(out + '.t', out);
  }
  return fs.statSync(out).size;
}
{
  const D = '.godot/imported', jobs = Object.entries(tree[D]).map(([f, v]) => [D + '/' + f, v, true]);
  for (const p in pack) if (p.endsWith('.ctex')) jobs.push([p, size(p), false]);
  const run = async () => { for (let j; (j = jobs.pop());) { const n = await half(j[0], j[1]); if (n === null) continue; if (j[2]) light[D][path.basename(j[0])] = [n, 'NHE/' + j[0], 0]; else lightPack[j[0]] = path.join(NHE, j[0]) } };
  await Promise.all([run(), run(), run(), run()]);
}
// Chỗ game đọc điểm ảnh từ texture: trả về ảnh đúng cỡ gốc.
patched('web_anh.gd', `extends RefCounted
static func of(t, alpha_only := false) -> Image:
	if t is AtlasTexture:
		if t.atlas == null: return null
		var whole := of(t.atlas, alpha_only)
		return whole.get_region(Rect2i(t.region)) if whole != null else null
	var im: Image = t.get_image()
	if im == null or im.is_empty(): return im
	if im.is_compressed() and im.decompress() != OK: return im
	if alpha_only: im.convert(Image.FORMAT_LA8)
	var full := Vector2i(t.get_size())
	if im.get_size() != full: im.resize(full.x, full.y, Image.INTERPOLATE_BILINEAR)
	return im
`);
const reads = ['boss_stance.gd', 'galaxy_player.gd', 'battle_items.gd', 'earth/earth_visual_actor.gd', 'earth/unified_visual.gd', 'earth/ui/map_presence.gd', 'dev08/pet_window.gd', 'dev08/city.gd', 'dev08/win_popup.gd', 'dev08/city/glory_preview.gd', 'elemental/visual_fit.gd', 'dev11/gems.gd'];
const alphaOnly = new Set(['boss_stance.gd', 'galaxy_player.gd', 'dev08/pet_window.gd', 'dev08/city.gd', 'elemental/visual_fit.gd']);
for (const p of reads) { const t = text(p), n = t.replace(/\b(\w+)\.get_image\(\)/g, (_, v) => `preload("res://web_anh.gd").of(${v}${alphaOnly.has(p) ? ', true' : ''})`); if (n === t) throw Error('khong thay get_image: ' + p); patched(p, n) }
function edit(p, find, make) { const s = text(p); if (s.split(find).length !== 2) throw Error('khong tim thay cho sua: ' + p); patched(p, s.replace(find, () => make(find))) }
edit('net/api.gd', '\tvar url: = String(ProjectSettings.get_setting("pokiwar/api_base_url", "http://127.0.0.1:8080"))', f => f + '\n\tif OS.has_feature("web"): url = String(JavaScriptBridge.eval("location.origin", true))');
edit('dev08/world.gd', '\tvar win: = get_window()\n\tvar usable', f => '\tif OS.has_feature("web"):\n\t\tget_window().content_scale_size = Vector2i(1632, 1080)\n\t\treturn\n' + f);
edit('dev15/auth/login.gd', '\temail.grab_focus.call_deferred()', f => '\tif OS.has_feature("web"):\n\t\temail.text = "player@local.dev"\n\t\t(find_child("Password", true, false) as LineEdit).text = "12345678"\n\t\treturn\n' + f);
edit('elemental/shin_motion.gdshader', 'all(equal(vec2(textureSize(TEXTURE, 0)), atlas_px))', () => 'all(lessThan(abs(1.0 / TEXTURE_PIXEL_SIZE - atlas_px), vec2(2.0)))');
fs.writeFileSync(WEB + '/files-nhe.json', JSON.stringify(light)); fs.writeFileSync(TMP + '/pack-nhe.json', JSON.stringify({ ...pack, ...lightPack }));
fs.writeFileSync(TMP + '/pack.json', JSON.stringify(pack)); fs.writeFileSync(WEB + '/files.json', JSON.stringify(tree));
for (const k of ['', '-nhe']) {
  const r = spawnSync(GODOT, ['--headless', '--path', here + '/dong-goi', '-s', 'pack.gd', '--', `${TMP}/pack${k}.json`, `${WEB}/game${k}.pck`], { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stdout, r.stderr); process.exit(1) }
}
for (const f of ['godot.wasm', 'godot.audio.worklet.js', 'godot.audio.position.worklet.js']) fs.copyFileSync(TPL + '/' + f, WEB + '/' + f);
const js = fs.readFileSync(TPL + '/godot.js', 'utf8'), a = 'Module["initFS"]=GodotFS.init;'; if (js.split(a).length !== 2) throw Error('godot.js khac ban 4.7.2');
fs.writeFileSync(WEB + '/godot.js', js.replace(a, 'Module["initFS"]=function(p){return Promise.resolve(GodotFS.init(p)).then(v=>{globalThis.__heap=()=>HEAPU8.length;globalThis.__lazyInstall(FS);return v})};').replace('1+.2/cutDown', '1+.06/cutDown'));
fs.rmSync(TMP, { recursive: true });
console.log('xong:', Object.keys(pack).length, 'file trong goi,', Object.values(tree).reduce((s, x) => s + Object.keys(x).length, 0), 'anh tai dan, game.pck', Math.round(fs.statSync(WEB + '/game.pck').size / 1e6), 'MB');
