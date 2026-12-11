// Escribe el comentario de vista previa de una tanda para el pull request (se lee bien en el móvil).
// Uso: node scripts/vista-previa.js <tanda> <rama>   -> imprime Markdown
const fs = require('fs');
const path = require('path');
const [tanda, rama] = process.argv.slice(2);
const REPO = process.env.REPO || 'gonzalosm2000-dev/adsvantage-instagram';
const posts = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tandas', tanda, 'publicaciones.json'), 'utf8'));
const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const img = (id, i) => `https://raw.githubusercontent.com/${REPO}/${rama}/tandas/${tanda}/imagenes/${id}/${String(i).padStart(2, '0')}.jpg`;

let md = `## 📸 Tanda ${tanda}: ${posts.length} publicaciones\n\n` +
  `**Para aprobar:** baja del todo y pulsa **Merge pull request** → **Confirm merge**. Desde ese momento se publican solas en su día.\n\n` +
  `**Para pedir cambios:** escribe aquí un comentario o díselo a Claude («cambia la 3…»). No pulses Merge hasta que esté bien.\n\n---\n`;
posts.forEach((p, n) => {
  const [y, m, d] = p.fecha.split('-').map(Number);
  const dia = dias[new Date(y, m - 1, d).getDay()];
  md += `\n### ${n + 1}. ${dia} ${d} ${meses[m - 1]} · ${p.hora || '13:30'}\n**${p.slides[0].title}** · _${p.pilar}_\n\n`;
  md += p.slides.map((_, i) => `<img src="${img(p.id, i + 1)}" width="${i ? 110 : 330}">`).join(' ') + '\n\n';
  md += `<details><summary>Texto del pie</summary>\n\n${p.pie}\n\n${p.hashtags}\n</details>\n\n---\n`;
});
process.stdout.write(md);
