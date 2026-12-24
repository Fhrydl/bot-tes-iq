const { setWebhook } = require('../lib/telegram');

const BOT_SECRET = process.env.WEBHOOK_SECRET || 'rahasiaku123';

module.exports = async (req, res) => {
  const secret = req.query?.secret || new URL(req.url, `http://${req.headers.host}`).searchParams.get('secret');
  if (secret !== BOT_SECRET) return res.status(401).json({ ok: false, error: 'Unauthorized' });

  const host = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://bot-tes-iq.vercel.app';
  const webhookUrl = `${host}/api/webhook`;

  const result = await setWebhook(webhookUrl, BOT_SECRET);
  return res.status(200).json({ ok: true, webhookUrl, telegramResponse: result });
};
