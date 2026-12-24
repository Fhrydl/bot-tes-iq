const { insertSubmission } = require('../lib/supabase');

const BOT_SECRET = process.env.WEBHOOK_SECRET || 'rahasiaku123';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://bot-tes-iq.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Bot-Secret');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  if (req.headers['x-bot-secret'] !== BOT_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { userName, photo, location, deviceInfo, createdAt } = body;

    const record = {
      user_name: userName || 'Tanpa Nama'
    };

    if (photo) record.photo_base64 = photo;

    if (location) {
      record.latitude = location.latitude ?? null;
      record.longitude = location.longitude ?? null;
      record.accuracy = location.accuracy ?? null;
    }

    if (deviceInfo) record.device_info = deviceInfo;

    // Pertahankan waktu asli dari pesan Telegram jika valid
    if (createdAt) {
      const d = new Date(createdAt);
      if (!isNaN(d.getTime())) record.created_at = d.toISOString();
    }

    const ins = await insertSubmission(record);
    if (!ins.ok) {
      throw new Error('Supabase insert failed: ' + JSON.stringify(ins.data));
    }

    const id = Array.isArray(ins.data) ? ins.data[0]?.id : ins.data?.id;
    return res.status(200).json({ ok: true, id });
  } catch (err) {
    console.error('Import error:', err);
    return res.status(500).json({ ok: false, error: err.message || String(err) });
  }
};
