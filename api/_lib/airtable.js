const BASE_URL = 'https://api.airtable.com/v0';

const headers = () => ({
  Authorization: `Bearer ${process.env.AIRTABLE_API_KEY}`,
  'Content-Type': 'application/json',
});

const baseId = () => process.env.AIRTABLE_BASE_ID;
const contactsTable = () => process.env.AIRTABLE_CONTACTS_TABLE_ID;
const eventsTable = () => process.env.AIRTABLE_EVENTS_TABLE_ID;

/**
 * Get a contact record by ID
 */
async function getContact(recordId) {
  const res = await fetch(
    `${BASE_URL}/${baseId()}/${contactsTable()}/${recordId}`,
    { headers: headers() }
  );
  if (!res.ok) {
    throw new Error(`Failed to get contact ${recordId}: ${res.status}`);
  }
  return res.json();
}

/**
 * Update fields on a contact record
 */
async function updateContact(recordId, fields) {
  const res = await fetch(
    `${BASE_URL}/${baseId()}/${contactsTable()}/${recordId}`,
    {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ fields }),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to update contact ${recordId}: ${res.status}`);
  }
  return res.json();
}

/**
 * Create a tracking event record
 */
async function createEvent(fields) {
  const res = await fetch(
    `${BASE_URL}/${baseId()}/${eventsTable()}`,
    {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ fields }),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to create event: ${res.status}`);
  }
  return res.json();
}

/**
 * Extract tracking ID from the URL path
 * Handles: /pixel/recXXXXX or /click/recXXXXX
 */
function extractTrackingId(url) {
  const match = url.match(/\/(pixel|click|unsubscribe)\/(rec[a-zA-Z0-9]+)/);
  return match ? match[2] : null;
}

/**
 * Extract client info from request headers
 */
function getClientInfo(req) {
  return {
    userAgent: (req.headers['user-agent'] || 'unknown').substring(0, 500),
    ip:
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      'unknown',
  };
}

module.exports = {
  getContact,
  updateContact,
  createEvent,
  extractTrackingId,
  getClientInfo,
};
