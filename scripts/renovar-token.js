// Renueva el permiso de Instagram (dura 60 días) y lo guarda de nuevo en el secreto IG_TOKEN del repo.
// Lo lanza GitHub Actions cada semana. Necesita IG_TOKEN y GH_PAT (token de GitHub con permiso para escribir secretos).
const { execFileSync } = require('child_process');
const { avisar } = require('./telegram');
(async () => {
  const r = await fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(process.env.IG_TOKEN));
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error(j.error ? j.error.message : 'respuesta ' + r.status);
  execFileSync('gh', ['secret', 'set', 'IG_TOKEN', '--repo', process.env.GITHUB_REPOSITORY], {
    input: j.access_token, env: { ...process.env, GH_TOKEN: process.env.GH_PAT }, stdio: ['pipe', 'inherit', 'inherit']
  });
  console.log('Permiso de Instagram renovado; caduca en', Math.round(j.expires_in / 86400), 'días.');
})().catch(async e => { await avisar('❌ Instagram: no se pudo renovar el permiso: ' + e.message + '. Hay que generar uno nuevo antes de 60 días.'); process.exit(1); });
