const { createClient } = require('@supabase/supabase-js');

const BOT_TOKEN = process.env.BOT_TOKEN;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

function parseText(text) {
  const grab = (re) => {
    const m = text.match(re);
    return m ? m[1].trim() : '';
  };
  return {
    nama: grab(/NAMA LENGKAP:\s*\n?\s*([^\n]+)/i),
    platform: grab(/Platform:\s*([^\n]+)/i),
    layar: grab(/Layar:\s*([^\n]+)/i),
    bahasa: grab(/Bahasa:\s*([^\n]+)/i),
    timezone: grab(/Zona Waktu:\s*([^\n]+)/i),
    user_agent: grab(/PERANGKAT:\s*\n?\s*(Mozilla\/[^\n]+)/i),
    lat: grab(/Lat:\s*([-\d.]+)/i),
    lng: grab(/Lng:\s*([-\d.]+)/i),
    akurasi_m: grab(/Akurasi:\s*([\d.]+)/i),
    maps_url: grab(/(https:\/\/maps\.google\.com\/\?q=[^\s]+)/i),
    waktu_pengujian: grab(/WAKTU PENGUJIAN:\s*\n?\s*([^\n]+)/i),
  };
}

async function downloadPhoto(fileId) {
  const getFileRes = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${fileId}`
  );
  const getFileData = await getFileRes.json();
  if (!getFileData.ok) throw new Error('getFile gagal');

  const filePath = getFileData.result.file_path;
  const fileRes = await fetch(
    `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`
  );
  const buffer = Buffer.from(await fileRes.arrayBuffer());

  const fileName = `foto_${Date.now()}_${fileId}.jpg`;
  const { error } = await supabase.storage
    .from('foto')
    .upload(fileName, buffer, { contentType: 'image/jpeg' });
  if (error) throw error;

  const { data } = supabase.storage.from('foto').getPublicUrl(fileName);
  return data.publicUrl;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  if (
    WEBHOOK_SECRET &&
    req.headers['x-telegram-bot-api-secret-token'] !== WEBHOOK_SECRET
  ) {
    return res.status(403).send('Forbidden');
  }

  const update = req.body;
  const msg = update.message || update.edited_message || {};
  const text = msg.caption || msg.text || '';
  const photos = msg.photo || [];
  const chatId = msg.chat?.id;

  if (!text && photos.length === 0) return res.status(200).send('OK');

  const parsed = parseText(text);
  let fotoUrl = null;

  try {
    if (photos.length > 0) {
      const fileId = photos[photos.length - 1].file_id;
      fotoUrl = await downloadPhoto(fileId);
    }

    await supabase.from('tes_iq').insert({
      ...parsed,
      foto_url: fotoUrl,
      chat_id: chatId,
    });

    return res.status(200).send('OK');
  } catch (err) {
    console.error(err);
    return res.status(500).send('Error');
  }
};
