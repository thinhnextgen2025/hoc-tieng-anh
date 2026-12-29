// Lấy link tải trực tiếp từ trang Gofile của tác giả (tài khoản khách), ghi ra gofile.cfg cho curl -K
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(); let link;
  p.on('response', async r => { if (/api\.gofile\.io\/contents/.test(r.url())) try { link = JSON.parse(await r.text()).data.link } catch {} });
  await p.goto('https://gofile.io/d/9kKLvf8C', { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 30 && !link; i++) await p.waitForTimeout(1000);
  const ck = (await c.cookies()).filter(k => /gofile/.test(k.domain)).map(k => k.name + '=' + k.value).join('; ');
  if (link) fs.writeFileSync('gofile.cfg', `url = "${link}"\nheader = "Cookie: ${ck}"\n`, { mode: 0o600 });
  console.log(link ? 'ok' : 'khong lay duoc link'); await b.close(); process.exit(link ? 0 : 1);
})();
