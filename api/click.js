const {
  getContact,
  updateContact,
  createEvent,
  extractTrackingId,
  getClientInfo,
} = require('./_lib/airtable');

module.exports = async function handler(req, res) {
  const trackingId = extractTrackingId(req.url);

  // Get the destination URL from query param
  const destinationUrl = req.query?.url;

  if (!destinationUrl) {
    return res.status(400).json({
      error: 'Missing destination URL. Format: /click/{trackingId}?url=https://...',
    });
  }

  let decodedUrl;
  try {
    decodedUrl = decodeURIComponent(destinationUrl);
  } catch {
    return res.status(400).json({ error: 'Invalid URL encoding' });
  }

  // Validate URL to prevent open redirect abuse
  try {
    const parsed = new URL(decodedUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Only HTTP/HTTPS URLs are allowed' });
    }
  } catch {
    return res.status(400).json({ error: 'Invalid destination URL' });
  }

  // Log the click event BEFORE redirecting (Vercel kills the function after response)
  if (trackingId) {
    try {
      await logClick(trackingId, decodedUrl, req);
    } catch (err) {
      console.error('Click tracking error:', err.message);
    }
  }

  // Redirect after logging is complete
  res.writeHead(302, { Location: decodedUrl });
  res.end();
};

async function logClick(trackingId, linkUrl, req) {
  const { userAgent, ip } = getClientInfo(req);
  const now = new Date().toISOString();

  // Run event creation and contact lookup in parallel
  const [contact] = await Promise.all([
    getContact(trackingId),
    createEvent({
      'Event Summary': `Click — ${linkUrl.substring(0, 80)}`,
      Contact: [trackingId],
      'Event Type': 'Click',
      Timestamp: now,
      'Link URL': linkUrl,
      'User Agent': userAgent,
      'IP Address': ip,
    }),
  ]);

  const currentClicks = contact.fields?.Clicks || 0;

  // Click is higher engagement than Open — always upgrade status
  const currentStatus = contact.fields?.Status?.name;
  const shouldUpgradeStatus =
    currentStatus === 'Sent' ||
    currentStatus === 'Pending' ||
    currentStatus === 'Opened';

  await updateContact(trackingId, {
    Clicks: currentClicks + 1,
    'Last Clicked': now,
    ...(shouldUpgradeStatus && { Status: 'Clicked' }),
  });
}
