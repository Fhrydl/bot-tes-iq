module.exports = (req, res) => {
  res.status(200).json({
    ok: true,
    service: 'bot-tes-iq',
    timestamp: new Date().toISOString()
  });
};
