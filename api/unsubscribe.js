const {
  updateContact,
  extractTrackingId,
} = require('./_lib/airtable');

module.exports = async function handler(req, res) {
  const trackingId = extractTrackingId(req.url);

  if (!trackingId) {
    res.setHeader('Content-Type', 'text/html');
    return res.status(400).send(confirmationPage('Something went wrong', 'Invalid unsubscribe link.'));
  }

  try {
    await updateContact(trackingId, {
      'Sequence Status': 'Unsubscribed',
      'Next Send Date': null,
    });

    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(confirmationPage(
      'You\'ve been unsubscribed',
      'You won\'t receive any more emails from us. Sorry for the inconvenience.'
    ));
  } catch (err) {
    console.error('Unsubscribe error:', err.message);
    res.setHeader('Content-Type', 'text/html');
    res.status(500).send(confirmationPage('Something went wrong', 'Please try again or contact us directly.'));
  }
};

function confirmationPage(title, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f5f5f5; }
    .card { background: white; padding: 48px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); text-align: center; max-width: 400px; }
    h1 { font-size: 22px; color: #333; margin: 0 0 12px; }
    p { font-size: 15px; color: #666; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`;
}
