// Publica en Instagram la publicación que toque (como mucho una por ejecución).
// La lanza GitHub Actions cada 30 min. Solo mira las tandas que ya están en main (= aprobadas).
// Variables: IG_TOKEN (obligatoria salvo en prueba), DRY_RUN=1 (no publica), TELEGRAM_TOKEN y TELEGRAM_CHAT (avisos),
// REPO (usuario/repo, para las URL de las imágenes), RAMA (por defecto main), IG_API (versión de la API), IG_USER_ID (cuenta de Instagram).
const fs = require('fs');
const path = require('path');
const { avisar } = require('./telegram');

const raiz = path.resolve(__dirname, '..');
const estadoFile = path.join(raiz, 'estado', 'publicadas.json');
const estado = JSON.parse(fs.readFileSync(estadoFile, 'utf8'));
const DRY = process.env.DRY_RUN === '1';
const REPO = process.env.REPO || 'gonzalosm2000-dev/adsvantage-instagram';
const RAMA = process.env.RAMA || 'main';
const API = 'https://graph.facebook.com/' + (process.env.IG_API || 'v23.0');
// Cuenta @adsvantage.es (permiso permanente de un usuario del sistema del porfolio de Meta «Ads Vantage»)
const IG_USER = process.env.IG_USER_ID || '17841427654049929';
const TOKEN = process.env.IG_TOKEN;
const MARGEN_H = 20; // si se pasó la hora hace más de esto, no se publica (se avisa)

// Hora de Madrid -> instante real (tiene en cuenta horario de verano e invierno)
function madrid(fecha, hora) {
  const [y, m, d] = fecha.split('-').map(Number);
  const [hh, mm] = hora.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(guess)).map(x => [x.type, x.value]));
  const offset = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - guess;
  return new Date(guess - offset);
}

async function api(ruta, params, metodo = 'POST') {
  const url = new URL(API + ruta);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  const r = metodo === 'GET'
    ? await fetch(url + '?' + body)
    : await fetch(url, { method: 'POST', body });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`${ruta}: ${j.error ? j.error.message : r.status}`);
  return j;
}

async function esperarListo(id) {
  for (let i = 0; i < 30; i++) {
    const j = await api('/' + id, { fields: 'status_code' }, 'GET');
    if (j.status_code === 'FINISHED') return;
    if (j.status_code === 'ERROR' || j.status_code === 'EXPIRED') throw new Error('Instagram no pudo procesar la imagen ' + id);
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error('Instagram tarda demasiado en procesar ' + id);
}

async function publicar(tanda, p) {
  const n = p.slides.length;
  const urls = Array.from({ length: n }, (_, i) =>
    `https://raw.githubusercontent.com/${REPO}/${RAMA}/tandas/${tanda}/imagenes/${p.id}/${String(i + 1).padStart(2, '0')}.jpg`);
  for (const [i, u] of urls.entries()) {
    const f = path.join(raiz, 'tandas', tanda, 'imagenes', p.id, String(i + 1).padStart(2, '0') + '.jpg');
    if (!fs.existsSync(f)) throw new Error('Falta la imagen ' + f);
  }
  const caption = p.pie + '\n\n' + p.hashtags;
  if (DRY) {
    console.log('[PRUEBA] Publicaría', p.id, 'con', n, 'imágenes:\n' + urls.join('\n')); return 'prueba';
  }
  const hijos = [];
  for (const u of urls) {
    const j = await api('/' + IG_USER + '/media', { image_url: u, is_carousel_item: 'true' });
    hijos.push(j.id);
  }
  for (const h of hijos) await esperarListo(h);
  const car = await api('/' + IG_USER + '/media', { media_type: 'CAROUSEL', children: hijos.join(','), caption });
  await esperarListo(car.id);
  const pub = await api('/' + IG_USER + '/media_publish', { creation_id: car.id });
  const info = await api('/' + pub.id, { fields: 'permalink' }, 'GET').catch(() => ({}));
  return info.permalink || pub.id;
}

// Historia «Nueva publicación» (imagenes/<id>/historia.jpg, la hace plantilla/generar.js).
// Si falla, no pasa nada grave: el carrusel ya está publicado y solo se avisa.
async function historia(tanda, p) {
  const f = path.join(raiz, 'tandas', tanda, 'imagenes', p.id, 'historia.jpg');
  if (!fs.existsSync(f)) return 'sin imagen';
  const url = `https://raw.githubusercontent.com/${REPO}/${RAMA}/tandas/${tanda}/imagenes/${p.id}/historia.jpg`;
  if (DRY) { console.log('[PRUEBA] Subiría la historia', url); return 'prueba'; }
  const m = await api('/' + IG_USER + '/media', { image_url: url, media_type: 'STORIES' });
  await esperarListo(m.id);
  await api('/' + IG_USER + '/media_publish', { creation_id: m.id });
  return 'ok';
}

(async () => {
  if (TOKEN) { const c = await api('/' + IG_USER, { fields: 'username' }, 'GET'); console.log('Permiso de Instagram OK: cuenta @' + c.username); }
  if (!DRY && !TOKEN) { console.log('Aún no hay permiso de Instagram (IG_TOKEN): no se publica nada.'); return; }
  const ahora = process.env.AHORA ? new Date(process.env.AHORA) : new Date();
  const dirT = path.join(raiz, 'tandas');
  const tandas = (fs.existsSync(dirT) ? fs.readdirSync(dirT) : []).filter(t => fs.existsSync(path.join(raiz, 'tandas', t, 'publicaciones.json'))).sort();
  const pendientes = [];
  for (const t of tandas) {
    for (const p of JSON.parse(fs.readFileSync(path.join(raiz, 'tandas', t, 'publicaciones.json'), 'utf8'))) {
      if (estado[p.id]) continue;
      const cuando = madrid(p.fecha, p.hora || '13:30');
      if (cuando <= ahora) pendientes.push({ t, p, cuando });
    }
  }
  pendientes.sort((a, b) => a.cuando - b.cuando);
  let cambiado = false;
  for (const { t, p, cuando } of pendientes) {
    if ((ahora - cuando) / 36e5 > MARGEN_H) {
      estado[p.id] = { estado: 'saltada', fecha: ahora.toISOString() };
      cambiado = true;
      await avisar(`⚠️ Instagram: no se publicó a tiempo «${p.slides[0].title}» (${p.fecha}) y se ha saltado.`);
      continue;
    }
    try {
      const enlace = await publicar(t, p);
      estado[p.id] = { estado: DRY ? 'prueba' : 'publicada', fecha: ahora.toISOString(), enlace };
      cambiado = !DRY;
      let h = '';
      try {
        const r = await historia(t, p);
        if (r === 'ok') h = '\n📱 Y su historia «Nueva publicación».';
      } catch (e) {
        console.error(e);
        h = `\n⚠️ La historia no se pudo subir: ${e.message}`;
      }
      if (!DRY) await avisar(`✅ Publicado en Instagram: «${p.slides[0].title}»\n${enlace}${h}`);
    } catch (e) {
      console.error(e);
      await avisar(`❌ Instagram: falló «${p.slides[0].title}»: ${e.message}. Se reintenta en 30 min.`);
      process.exitCode = 1;
    }
    break; // una por ejecución
  }
  if (cambiado) fs.writeFileSync(estadoFile, JSON.stringify(estado, null, 2) + '\n');
  if (!pendientes.length) console.log('Nada que publicar ahora.');
})().catch(async e => { console.error(e); await avisar('❌ Instagram: ' + e.message); process.exit(1); });
