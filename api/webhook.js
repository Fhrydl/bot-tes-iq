const { sendMessage } = require('../lib/telegram');
const { listSubmissions } = require('../lib/supabase');

const BOT_SECRET = process.env.WEBHOOK_SECRET || 'rahasiaku123';

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  // Telegram mengirim secret token di header ini
  if (req.headers['x-telegram-bot-api-secret-token'] !== BOT_SECRET) {
    return res.status(401).end();
  }

  const update = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const message = update?.message;
  if (!message) return res.status(200).end();

  const chatId = message.chat.id;
  const text = (message.text || '').trim();

  try {
    if (text === '/start' || text === '/help') {
      await sendMessage(chatId,
        `👋 <b>Bot Tes IQ</b>\n\n` +
        `Perintah:\n` +
        `/data - 10 data terbaru\n` +
        `/stats - statistik singkat`
      );
    } else if (text === '/data') {
      const r = await listSubmissions(10);
      if (!r.ok) throw new Error('Supabase error');
      const rows = r.data || [];
      if (!rows.length) {
        await sendMessage(chatId, 'Belum ada data.');
      } else {
        let out = `📋 <b>10 Data Terbaru</b>\n\n`;
        rows.forEach((row, i) => {
          out += `${i + 1}. <b>${escapeHtml(row.user_name)}</b>\n`;
          out += `   IQ: ${row.quiz_iq ?? '-'} | Benar: ${row.quiz_score ?? '-'}/${row.quiz_total ?? '-'} | Paket: ${row.quiz_package ?? '-'}\n`;
          out += `   ${new Date(row.created_at).toLocaleString('id-ID')}\n`;
          if (row.latitude && row.longitude) {
            out += `   📍 https://maps.google.com/?q=${row.latitude},${row.longitude}\n`;
          }
          out += `\n`;
        });
        await sendMessage(chatId, out.trim());
      }
    } else if (text === '/stats') {
      const r = await listSubmissions(200);
      const rows = r.data || [];
      const total = rows.length;
      const withIq = rows.filter(x => x.quiz_iq != null);
      const avgIq = withIq.length
        ? Math.round(withIq.reduce((a, b) => a + b.quiz_iq, 0) / withIq.length)
        : 0;
      await sendMessage(chatId,
        `📊 <b>Statistik</b>\n\nTotal: ${total}\nSelesai kuis: ${withIq.length}\nRata-rata IQ: ${avgIq}`
      );
    }
  } catch (err) {
    console.error('Webhook error:', err);
    await sendMessage(chatId, `⚠️ Error: ${escapeHtml(err.message)}`).catch(() => {});
  }

  return res.status(200).end();
};
