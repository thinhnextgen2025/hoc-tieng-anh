// Ảnh game không nạp trước: mỗi file chỉ tải khi game mở tới.
globalThis.__lazyInstall = function (FS) {
  const tree = globalThis.__files, MAX = (globalThis.__nhe ? 12 : 48) * 1048576;
  const cache = new Map(); let held = 0;
  globalThis.__lazyStats = { n: 0, bytes: 0, ms: 0, fail: [], paths: [] };
  function get(path, size) {
    let b = cache.get(path);
    if (b) { cache.delete(path); cache.set(path, b); return b; }
    const t = performance.now(), st = globalThis.__lazyStats;
    for (let k = 0; k < 3 && !b; k++) {
      try {
        const x = new XMLHttpRequest();
        x.open('GET', '/res/' + path.split('/').map(encodeURIComponent).join('/'), false);
        x.overrideMimeType('text/plain; charset=x-user-defined'); x.send();
        if (x.status === 200) { const s = x.responseText; b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); }
      } catch (e) {}
    }
    st.n++; st.paths.push(path); st.ms += performance.now() - t;
    if (!b) { st.fail.push(path); return new Uint8Array(size); }
    st.bytes += b.length; cache.set(path, b); held += b.length;
    for (const [k, v] of cache) { if (held <= MAX || k === path) break; cache.delete(k); held -= v.length; }
    return b;
  }
  // size | [size, nguồn, 56] = ảnh webp nằm sau 56 byte đầu của .ctex | [size, nguồn, -56, w, h] = tự dựng .ctex từ webp
  function make(path, e) {
    if (typeof e === 'number') return get(path, e);
    if (e[2] === 0) return get(e[1], e[0]);
    if (e[2] > 0) return get(e[1], e[0] + 56).subarray(56);
    const src = get(e[1], e[0] - 56), b = new Uint8Array(e[0]), v = new DataView(b.buffer);
    b.set([71, 83, 84, 50]);
    [1, e[3], e[4], 0x0D000000, 0xFFFFFFFF, 0, 0, 0, 2].forEach((x, i) => v.setUint32(4 + i * 4, x, true));
    v.setUint16(40, e[3], true); v.setUint16(42, e[4], true); v.setUint32(44, 0, true); v.setUint32(48, 5, true); v.setUint32(52, src.length, true);
    b.set(src, 56); return b;
  }
  for (const dir in tree) {
    FS.mkdirTree('/' + dir);
    for (const f in tree[dir]) {
      const e = tree[dir][f], size = typeof e === 'number' ? e : e[0], path = (dir ? dir + '/' : '') + f;
      const node = FS.create('/' + path, 0o444);
      Object.defineProperty(node, 'contents', { get: () => make(path, e), set() {} });
      Object.defineProperty(node, 'usedBytes', { get: () => size, set() {} });
    }
  }
  FS.chdir('/');
};
