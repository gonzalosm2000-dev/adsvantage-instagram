// Manda un aviso por Telegram si hay TELEGRAM_TOKEN y TELEGRAM_CHAT. Si no, solo lo escribe en el registro.
async function avisar(texto) {
  console.log('[aviso]', texto);
  const { TELEGRAM_TOKEN: t, TELEGRAM_CHAT: c } = process.env;
  if (!t || !c) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: c, text: texto, disable_web_page_preview: false })
    });
    const j = await r.json();
    if (!j.ok) console.error('Telegram no aceptó el aviso:', j.description); else console.log('Aviso entregado en Telegram.');
  } catch (e) { console.error('No se pudo avisar por Telegram:', e.message); }
}
module.exports = { avisar };
if (require.main === module) avisar(process.argv.slice(2).join(' '));
