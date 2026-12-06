// Chuyển các trang .dc.html (trong source/) sang HTML thuần ở thư mục gốc.
// Chạy: node scripts/build.js
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'source'), OUT = path.join(__dirname, '..');
const pages = { 'Main.dc.html': 'index.html', 'DongSoc.dc.html': 'dong-soc.html', 'CamNang.dc.html': 'cam-nang.html', 'DanhMuc.dc.html': 'danh-muc.html' };
const blobs = {
  '0428be5349c6e777f4c40f243e040a71': 'assets/zalo.png',
  '81981e6daf82aea4beefbb7f972caf4f': 'assets/messenger.png',
  '515112a5e94248c076bb281050b697c8': 'assets/facebook.png',
  'b4440d78c742907b2d41ffad83cda347': 'assets/tiktok.png',
};
const get = (scope, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
function expand(html, scope) {
  // sc-for (có thể lồng nhau)
  const openRe = /<sc-for\s+list="\{\{([^}]+)\}\}"\s+as="(\w+)"[^>]*>/;
  let m;
  while ((m = openRe.exec(html))) {
    let depth = 1, i = m.index + m[0].length;
    const tagRe = /<(\/?)sc-for\b[^>]*>/g; tagRe.lastIndex = i;
    let t;
    while ((t = tagRe.exec(html))) { depth += t[1] ? -1 : 1; if (!depth) break; }
    const inner = html.slice(i, t.index);
    const list = get(scope, m[1].trim()) || [];
    const out = list.map(item => expand(inner, { ...scope, [m[2]]: item })).join('');
    html = html.slice(0, m.index) + out + html.slice(t.index + t[0].length);
  }
  return html.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, p) => { const v = get(scope, p); return v == null ? '' : String(v); });
}
for (const [src, dst] of Object.entries(pages)) {
  let raw = fs.readFileSync(path.join(SRC, src), 'utf8');
  const title = (raw.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Shop sóc bay Úc miền Bắc';
  const helmet = (raw.match(/<helmet>([\s\S]*?)<\/helmet>/) || [])[1] || '';
  let body = raw.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1];
  const code = raw.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  class DCLogic {}
  const Component = new Function('DCLogic', code + '\nreturn Component;')(DCLogic);
  const c = new Component(); c.props = {}; c.state = {};
  const vals = c.renderVals();
  // Bỏ khối hiện số điện thoại (không cần khi dùng tel: thật)
  body = body.replace(/<sc-if[\s\S]*?<\/sc-if>/g, '');
  // Nút điện thoại -> link tel:
  body = body.replace(/<button type="button" onClick="\{\{togglePhone\}\}"[^>]*?style="([^"]*)">([\s\S]*?)<\/button>/,
    (_, style, inner) => `<a href="tel:0369400858" aria-label="Gọi 0369 400 858" style="${style}">${inner}</a>`);
  body = expand(body, vals);
  body = body.replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => blobs[id] || _);
  for (const [s, d] of Object.entries(pages)) body = body.split(`href="${s}"`).join(`href="${d}"`);
  const doc = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Shop sóc bay Úc miền Bắc</title>
${helmet.trim()}
<style>html{scroll-behavior:smooth}img{max-width:100%}button{font-family:inherit}</style>
</head>
<body>
${body.trim()}
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, dst), doc);
  console.log(dst, doc.length, 'bytes; leftover holes:', (doc.match(/\{\{|<sc-|onClick|_blob/g) || []).length);
}
