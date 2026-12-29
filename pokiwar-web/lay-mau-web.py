# Lấy đúng 1 file mẫu web trong gói 1,3 GB của Godot bằng cách tải từng đoạn.
import sys, io, zipfile, urllib.request
class R(io.RawIOBase):
    def __init__(s, u):
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'Range': 'bytes=0-0'})); s.u = r.url; s.n = int(r.headers['Content-Range'].split('/')[1]); s.p = 0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o + (0, s.p, s.n)[w]; return s.p
    def readinto(s, b):
        if s.p >= s.n: return 0
        e = min(s.p + len(b), s.n) - 1
        d = urllib.request.urlopen(urllib.request.Request(s.u, headers={'Range': f'bytes={s.p}-{e}'})).read(); b[:len(d)] = d; s.p += len(d); return len(d)
z = zipfile.ZipFile(io.BufferedReader(R(sys.argv[1]), 1 << 20))
zipfile.ZipFile(io.BytesIO(z.read('templates/web_nothreads_release.zip'))).extractall(sys.argv[2]); print('ok mau web')
