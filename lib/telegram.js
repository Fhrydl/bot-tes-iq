const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function callTelegram(method, body, isForm = false) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    ...(isForm
      ? { body }
      : {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })
  });
  return res.json();
}

async function sendMessage(chatId, text, extra = {}) {
  return callTelegram('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra
  });
}

async function sendPhoto(chatId, photoBuffer, filename, caption) {
  const form = new FormData();
  form.append('chat_id', chatId);
  form.append('photo', new Blob([photoBuffer], { type: 'image/jpeg' }), filename);
  if (caption) form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  return callTelegram('sendPhoto', form, true);
}

async function sendLocation(chatId, latitude, longitude) {
  return callTelegram('sendLocation', { chat_id: chatId, latitude, longitude });
}

async function setWebhook(url, secretToken) {
  return callTelegram('setWebhook', {
    url,
    secret_token: secretToken,
    allowed_updates: ['message']
  });
}

module.exports = { sendMessage, sendPhoto, sendLocation, setWebhook };
