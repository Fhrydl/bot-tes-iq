const { setWebhook } = require('../lib/telegram');

const BOT_SECRET = process.env.WEBHOOK_SECRET || 'rahasiaku123';
const PRODUCTION_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'https://bot-tes-iq.vercel.app';

module.exports = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const secret = url.searchParams.get('secret');
  if (secret !== BOT_SECRET) return res.status(401).json({ ok: false, error: 'Unauthorized' });

  const webhookUrl = `${PRODUCTION_URL}/api/webhook`;
  const result = await setWebhook(webhookUrl, BOT_SECRET);

  return res.status(200).json({
    ok: result.ok === true,
    webhookUrl,
    telegramResponse: result
  });
};
