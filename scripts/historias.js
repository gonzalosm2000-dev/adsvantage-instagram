// Sube como historias de Instagram las imágenes de destacadas/ (para las historias destacadas del perfil).
// Se lanza a mano desde Actions («Subir historias destacadas»). Orden: de la 4 a la 1, para que Servicios quede la última.
// Las destacadas en sí se crean en la app del móvil (la API de Instagram no deja).
const fs = require('fs');
const path = require('path');
const { avisar } = require('./telegram');

const raiz = path.resolve(__dirname, '..');
const REPO = process.env.REPO || 'gonzalosm2000-dev/adsvantage-instagram';
const API = 'https://graph.facebook.com/' + (process.env.IG_API || 'v23.0');
const IG_USER = process.env.IG_USER_ID || '17841427654049929';
const TOKEN = process.env.IG_TOKEN;
const DRY = process.env.DRY_RUN === '1';

async function api(ruta, params, metodo = 'POST') {
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  const r = metodo === 'GET' ? await fetch(API + ruta + '?' + body) : await fetch(API + ruta, { method: 'POST', body });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`${ruta}: ${j.error ? j.error.message : r.status}`);
  return j;
}

async function esperarListo(id) {
  for (let i = 0; i < 30; i++) {
    const j = await api('/' + id, { fields: 'status_code' }, 'GET');
    if (j.status_code === 'FINISHED') return;
    if (j.status_code === 'ERROR' || j.status_code === 'EXPIRED') throw new Error('Instagram no pudo procesar ' + id);
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error('Instagram tarda demasiado en procesar ' + id);
}

(async () => {
  const fotos = fs.readdirSync(path.join(raiz, 'destacadas')).filter(f => f.endsWith('.jpg')).sort().reverse();
  if (!TOKEN && !DRY) throw new Error('Falta IG_TOKEN');
  const hechas = [];
  for (const f of fotos) {
    const url = `https://raw.githubusercontent.com/${REPO}/main/destacadas/${f}`;
    if (DRY) { console.log('[PRUEBA] Subiría la historia', url); continue; }
    const m = await api('/' + IG_USER + '/media', { image_url: url, media_type: 'STORIES' });
    await esperarListo(m.id);
    await api('/' + IG_USER + '/media_publish', { creation_id: m.id });
    console.log('Historia subida:', f);
    hechas.push(f.replace(/^\d-historia-|\.jpg$/g, ''));
  }
  if (hechas.length) await avisar('✅ Historias subidas a @adsvantage.es: ' + hechas.join(', ') + '. Ahora crea las destacadas desde la app.');
})().catch(async e => { console.error(e); await avisar('❌ Historias de Instagram: ' + e.message); process.exit(1); });
