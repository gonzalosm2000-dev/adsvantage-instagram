// Resumen semanal por Telegram: lo publicado en los últimos 7 días, lo que sale en los próximos 7 y cuánto contenido queda.
const fs = require('fs');
const path = require('path');
const { avisar } = require('./telegram');
const raiz = path.resolve(__dirname, '..');
const estado = JSON.parse(fs.readFileSync(path.join(raiz, 'estado', 'publicadas.json'), 'utf8'));
const dirT = path.join(raiz, 'tandas');
const todas = [];
for (const t of (fs.existsSync(dirT) ? fs.readdirSync(dirT) : []).sort()) {
  const f = path.join(dirT, t, 'publicaciones.json');
  if (fs.existsSync(f)) for (const p of JSON.parse(fs.readFileSync(f, 'utf8'))) todas.push(p);
}
const hoy = process.env.HOY || new Date().toISOString().slice(0, 10);
const mas = d => new Date(Date.parse(hoy) + d * 864e5).toISOString().slice(0, 10);
const fmt = f => new Date(f + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const titulo = p => (p.slides[0].title || p.id).replace(/\s+/g, ' ');
const hechas = todas.filter(p => p.fecha >= mas(-7) && p.fecha < hoy);
const prox = todas.filter(p => p.fecha >= hoy && p.fecha < mas(7));
const futuras = todas.filter(p => p.fecha >= hoy);
const ultima = futuras.length ? futuras[futuras.length - 1].fecha : null;
const dias = ultima ? Math.round((Date.parse(ultima) - Date.parse(hoy)) / 864e5) : 0;
let t = '📊 Resumen semanal del Instagram de Ads Vantage\n\n';
t += 'Última semana:\n' + (hechas.length ? hechas.map(p => {
  const e = estado[p.id];
  const ico = !e ? '❔' : e.estado === 'publicada' ? '✅' : '⏭️';
  return `${ico} ${fmt(p.fecha)} · ${titulo(p)}${e && e.enlace ? ' · ' + e.enlace : ''}`;
}).join('\n') : '— nada') + '\n\n';
t += 'Próxima semana:\n' + (prox.length ? prox.map(p => `🗓️ ${fmt(p.fecha)} ${p.hora || '13:30'} · ${titulo(p)}`).join('\n') : '— nada programado') + '\n\n';
t += ultima ? `Hay contenido hasta el ${fmt(ultima)} (${dias} días). ${dias < 21 ? 'Esta semana se prepara una tanda nueva.' : ''}` : '⚠️ No queda contenido programado.';
avisar(t.trim());
