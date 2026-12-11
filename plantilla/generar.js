// Genera las imágenes (1080 x 1350) de una tanda de Instagram de Ads Vantage.
// Uso: node plantilla/generar.js tandas/2026-12 [--jpg] [id]
// Lee <tanda>/publicaciones.json y deja las imágenes en <tanda>/imagenes/<id>/NN.png (o .jpg con --jpg,
// que es lo que pide Instagram). Usa Chrome sin ventana; para JPG hace falta ImageMagick.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const jpg = args.includes('--jpg');
const [tandaArg, solo] = args.filter(a => a !== '--jpg');
const tanda = path.resolve(tandaArg || '.');
const posts = JSON.parse(fs.readFileSync(path.join(tanda, 'publicaciones.json'), 'utf8'));
const logoUri = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo-horizontal.png')).toString('base64');
const linux = process.platform !== 'win32';
const chrome = process.env.CHROME || (linux ? 'google-chrome' : ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const css = `
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:#0A0A0A;color:#fff;font-family:Inter,sans-serif;position:relative;
  background-image:radial-gradient(900px 700px at 100% 0%,rgba(232,201,138,.16),transparent 60%),
  radial-gradient(700px 600px at 0% 100%,rgba(184,138,62,.10),transparent 60%)}
.top{position:absolute;top:70px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center}
.top img{height:58px}
.cnt{font:600 30px Inter;color:#8a8a8a}
.main{position:absolute;left:90px;right:90px;top:210px;bottom:190px;display:flex;flex-direction:column;justify-content:center}
.gold{background:linear-gradient(135deg,#E8C98A,#B88A3E);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .08em .06em 0}
.kicker{font:700 40px Sora,sans-serif;margin-bottom:40px}
h1{font:800 104px/1.04 Sora,sans-serif;letter-spacing:-.02em}
h2{font:800 76px/1.08 Sora,sans-serif;letter-spacing:-.015em;margin-bottom:44px}
.sub{font:400 44px/1.35 Inter;color:#bdbdbd;margin-top:50px}
.num{font:800 230px/1 Sora,sans-serif;margin-bottom:30px}
.txt{font:400 46px/1.42 Inter;color:#d4d4d4}
.line{width:140px;height:6px;border-radius:3px;background:linear-gradient(90deg,#E8C98A,#B88A3E);margin-bottom:50px}
.bottom{position:absolute;left:90px;right:90px;bottom:80px;display:flex;justify-content:space-between;align-items:center;font:600 32px Inter;color:#8a8a8a}
.swipe{font:700 36px Sora}
.btn{display:inline-block;margin-top:64px;padding:34px 56px;border-radius:999px;background:linear-gradient(135deg,#E8C98A,#B88A3E);color:#0A0A0A;font:800 42px Sora;align-self:flex-start}
.contact{margin-top:44px;font:500 36px Inter;color:#bdbdbd}
`;

function slideHtml(s, i, total) {
  let body;
  if (s.t === 'portada') {
    const big = s.title.length > 48 ? ' style="font-size:90px"' : '';
    body = `<div class="main"><div class="kicker gold">${esc(s.kicker)}</div><h1${big}>${esc(s.title)}</h1><p class="sub">${esc(s.sub)}</p></div>
      <div class="bottom"><span>@adsvantage.es</span><span class="swipe gold">Desliza →</span></div>`;
  } else if (s.t === 'punto') {
    body = `<div class="main"><div class="num gold">${esc(s.n)}</div><h2>${esc(s.title)}</h2><p class="txt">${esc(s.text)}</p></div>
      <div class="bottom"><span>@adsvantage.es</span><span></span></div>`;
  } else {
    body = `<div class="main"><div class="line"></div><h1 style="font-size:92px">${esc(s.title)}</h1><p class="txt" style="margin-top:44px">${esc(s.text)}</p>
      <span class="btn">Escríbenos un mensaje</span><p class="contact">info@adsvantage.es · adsvantage.es</p></div>`;
  }
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@700;800&display=block" rel="stylesheet">
<style>${css}</style></head><body>
<div class="top"><img src="${logoUri}" alt=""><span class="cnt">${i + 1}/${total}</span></div>${body}</body></html>`;
}

for (const p of posts) {
  if (solo && p.id !== solo) continue;
  const out = path.join(tanda, 'imagenes', p.id);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  p.slides.forEach((s, i) => {
    const html = path.join(tmp, `${p.id}-${i}.html`);
    fs.writeFileSync(html, slideHtml(s, i, p.slides.length));
    const name = String(i + 1).padStart(2, '0');
    const png = path.join(jpg ? tmp : out, name + '.png');
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      ...(linux ? ['--no-sandbox'] : []), '--window-size=1080,1350', '--virtual-time-budget=6000',
      `--screenshot=${png}`, 'file://' + (linux ? '' : '/') + html.replace(/\\/g, '/')], { stdio: 'ignore' });
    if (jpg) execFileSync('convert', [png, '-quality', '92', path.join(out, name + '.jpg')]);
  });
  console.log('Hecho:', p.id, p.slides.length, 'diapositivas');
}
