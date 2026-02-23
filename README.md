# Email Tracker — Vercel Deployment

Lightweight open & click tracking server for your DIY cold email system.

## Endpoints

| Endpoint | Purpose | Response |
|---|---|---|
| `GET /pixel/{trackingId}` | Open tracking | 1x1 transparent GIF |
| `GET /click/{trackingId}?url={encoded_url}` | Click tracking | 302 redirect |
| `GET /api` | Health check | JSON status |

## Deployment

### 1. Install Vercel CLI

```bash
npm i -g vercel
```

### 2. Deploy

```bash
cd email-tracker
vercel
```

Follow the prompts — select your Vercel account and accept defaults.

### 3. Set Environment Variables

```bash
vercel env add AIRTABLE_API_KEY        # your Airtable personal access token
vercel env add AIRTABLE_BASE_ID        # appmyFzAHQseaPtcB
vercel env add AIRTABLE_CONTACTS_TABLE_ID   # tblh9ZkTJeEtWYDcr
vercel env add AIRTABLE_EVENTS_TABLE_ID     # tblv5JFjSgMXJ7z5s
```

When prompted for environment, select **Production**, **Preview**, and **Development**.

### 4. Redeploy with env vars

```bash
vercel --prod
```

### 5. Test

```bash
# Health check
curl https://your-project.vercel.app/api

# Test pixel (should return a tiny GIF)
curl -I https://your-project.vercel.app/pixel/recTEST123

# Test click (should 302 redirect)
curl -I "https://your-project.vercel.app/click/recTEST123?url=https%3A%2F%2Fgoogle.com"
```

## Airtable Personal Access Token

Create one at [airtable.com/create/tokens](https://airtable.com/create/tokens):

- **Scopes:** `data.records:read`, `data.records:write`
- **Access:** Your "Email Campaign" base

## Custom Domain (Recommended)

For better deliverability, add a custom subdomain like `track.nexaautomation.com`:

1. In Vercel dashboard → your project → Settings → Domains
2. Add `track.nexaautomation.com`
3. Add the CNAME record to your DNS: `track` → `cname.vercel-dns.com`
4. Update your tracking URLs in Make.com to use the custom domain
