module.exports = async function handler(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'email-tracker',
    endpoints: {
      pixel: '/pixel/{trackingId} — open tracking (returns 1x1 GIF)',
      click: '/click/{trackingId}?url={encoded_url} — click tracking (302 redirect)',
    },
    timestamp: new Date().toISOString(),
  });
};
