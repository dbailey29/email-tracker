const {
  getContact,
  updateContact,
  createEvent,
  extractTrackingId,
  getClientInfo,
} = require('./_lib/airtable');

// 1x1 transparent GIF (43 bytes)
const TRANSPARENT_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

// No-cache headers to prevent email clients caching the pixel
const PIXEL_HEADERS = {
  'Content-Type': 'image/gif',
  'Content-Length': TRANSPARENT_GIF.length,
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

module.exports = async function handler(req, res) {
  // Always return the pixel immediately, regardless of tracking success
  // This prevents broken images in email clients
  const sendPixel = () => {
    Object.entries(PIXEL_HEADERS).forEach(([key, value]) => {
      res.setHeader(key, value);
    });
    res.status(200).send(TRANSPARENT_GIF);
  };

  const trackingId = extractTrackingId(req.url);

  if (!trackingId) {
    return sendPixel();
  }

  // Fire-and-forget: log the event without blocking the pixel response
  try {
    const { userAgent, ip } = getClientInfo(req);
    const now = new Date().toISOString();

    // Run both requests in parallel
    const [contact] = await Promise.all([
      getContact(trackingId),
      createEvent({
        'Event Summary': `Open — ${now}`,
        Contact: [trackingId],
        'Event Type': { name: 'Open' },
        Timestamp: now,
        'User Agent': userAgent,
        'IP Address': ip,
      }),
    ]);

    const currentOpens = contact.fields?.Opens || 0;

    // Only upgrade status if not already at a higher engagement level
    const currentStatus = contact.fields?.Status?.name;
    const shouldUpgradeStatus =
      currentStatus === 'Sent' || currentStatus === 'Pending';

    await updateContact(trackingId, {
      Opens: currentOpens + 1,
      'Last Opened': now,
      ...(shouldUpgradeStatus && { Status: { name: 'Opened' } }),
    });
  } catch (err) {
    // Log error but don't fail — the pixel must always be returned
    console.error('Open tracking error:', err.message);
  }

  sendPixel();
};
