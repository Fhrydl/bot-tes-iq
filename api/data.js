const { listSubmissions } = require('../lib/supabase');

const BOT_SECRET = process.env.WEBHOOK_SECRET || 'rahasiaku123';

module.exports = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const secret = req.headers['x-bot-secret'] || url.searchParams.get('secret');
  if (secret !== BOT_SECRET) return res.status(401).json({ ok: false, error: 'Unauthorized' });

  const limit = Math.min(parseInt(url.searchParams.get('limit') || '50', 10), 200);
  const r = await listSubmissions(limit);
  return res.status(r.status).json(r);
};
