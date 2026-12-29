// Cổng web: trang đăng nhập + file game + chuyển /v1 về máy chủ game nội bộ.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';
const W=path.resolve(process.env.WEB||'web'),R=path.resolve(process.env.PROJECT),PW=process.env.WEB_PASSWORD,PORT=+process.env.WEB_PORT||8090,API=+process.env.API_PORT||8080;
if(!PW){console.error('Thieu WEB_PASSWORD');process.exit(1)}
const tree=JSON.parse(fs.readFileSync(W+'/files.json'));const allowed=new Set();for(const d in tree)for(const f in tree[d]){const e=tree[d][f];allowed.add(typeof e==='number'?(d?d+'/':'')+f:e[1])};
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.wasm':'application/wasm','.json':'application/json','.pck':'application/octet-stream','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const key=crypto.createHmac('sha256',PW).update('pokiwar').digest('hex');const eq=(a,b)=>{a=crypto.createHash('sha256').update(a).digest();b=crypto.createHash('sha256').update(b).digest();return crypto.timingSafeEqual(a,b)};
const gz=new Map();let fails=0;setInterval(()=>{fails=0},60000).unref();
const login=e=>`<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Pokiwar</title><body style="font:17px system-ui;background:#0b1020;color:#fff;display:grid;place-content:center;height:90vh"><form method=post action=/login><p>Mật khẩu vào trang</p><input type=password name=p autofocus style="font-size:17px;padding:8px"> <button style="font-size:17px;padding:8px">Vào</button><p>${e}</p></form>`;
http.createServer((q,s)=>{const u=new URL(q.url,'http://x');let p;try{p=decodeURIComponent(u.pathname)}catch{return s.writeHead(400).end()}
if(p==='/login'&&q.method==='POST'){let b='';q.on('data',c=>{b+=c;if(b.length>2000)q.destroy()});q.on('end',()=>{if(fails<20&&eq(new URLSearchParams(b).get('p')||'',PW)){s.writeHead(303,{Location:'/','Set-Cookie':`pk=${key}; Path=/; HttpOnly; SameSite=Lax; Max-Age=7776000`+(q.headers['x-forwarded-proto']==='https'?'; Secure':'')}).end()}else{fails++;s.writeHead(401,{'Content-Type':T['.html']}).end(login('Sai mật khẩu.'))}});return}
// Link bấm là vào: /vao?p=<mật khẩu> đặt cookie rồi chuyển về trang chính.
if(p==='/vao'){if(fails<20&&eq(u.searchParams.get('p')||'',PW))return s.writeHead(303,{Location:'/','Referrer-Policy':'no-referrer','Cache-Control':'no-store','Set-Cookie':`pk=${key}; Path=/; HttpOnly; SameSite=Lax; Max-Age=7776000`+(q.headers['x-forwarded-proto']==='https'?'; Secure':'')}).end();fails++;return s.writeHead(401,{'Content-Type':T['.html']}).end(login('Link sai hoặc đã cũ.'))}
const ck=/(?:^|; )pk=([0-9a-f]+)/.exec(q.headers.cookie||'');if(!ck||!eq(ck[1],key))return s.writeHead(401,{'Content-Type':T['.html']}).end(login(''));
if(/^\/(v1|admin|health)(\/|$)/.test(p)){const h={...q.headers};delete h.cookie;const r=http.request({host:'127.0.0.1',port:API,path:q.url,method:q.method,headers:h},a=>{s.writeHead(a.statusCode,a.headers);a.pipe(s)});r.on('error',()=>s.writeHead(502).end());q.pipe(r);return}
let f,long=false;if(p.startsWith('/res/')){const k=p.slice(5);if(!allowed.has(k))return s.writeHead(404).end();f=R+'/'+k;long=true}else{const k=p==='/'?'index.html':p.slice(1);if(!/^[\w.]+$/.test(k)||!fs.existsSync(W+'/'+k))return s.writeHead(404).end();f=W+'/'+k}
const x=path.extname(f),st=fs.statSync(f),et=`"${st.size}-${+st.mtime}"`,h={'Content-Type':T[x]||'application/octet-stream',ETag:et,'Cache-Control':long?'private, max-age=31536000, immutable':'no-cache'};
if(q.headers['if-none-match']===et)return s.writeHead(304,h).end();
if(!long&&/gzip/.test(q.headers['accept-encoding']||'')){let b=gz.get(et+f);if(!b){b=zlib.gzipSync(fs.readFileSync(f));gz.set(et+f,b)}return s.writeHead(200,{...h,'Content-Encoding':'gzip','Content-Length':b.length}).end(b)}
s.writeHead(200,{...h,'Content-Length':st.size});fs.createReadStream(f).pipe(s)}).listen(PORT,'127.0.0.1',()=>console.log('web',PORT));
