# TOPINDIATOURS bilingual website

Static rendered Japanese and English travel site with a small Node.js inquiry API. The repository uses Node.js built-ins only. Copy and page generation is centralized in `src/content.js`, `src/catalog.js`, and `src/site.js`; styles are shared in `assets/`.

## Build and staging

The repository includes a GitHub Actions workflow for the static public preview at `https://tulesh67.github.io/topindiatours/`. It publishes the Japanese and English pages under `/ja/` and `/en/`, with the repository prefix included in links, canonical URLs and the sitemap. A successful first deployment may require GitHub Pages to be enabled with **GitHub Actions** as the publishing source in repository Settings.

GitHub Pages serves static files only. Inquiry forms therefore validate in the browser but cannot email submissions on Pages by themselves. Configure a Node-capable staging host with the email environment variables below, or connect an approved form service/serverless endpoint before treating inquiries as operational. Payment checkout remains inactive.

Set the public site origin before building so canonical links, hreflang tags and the sitemap use the approved domain:

```powershell
$env:SITE_URL = 'https://approved-domain.example'
npm run build
npm start
```

The `.example` value above is illustrative only. Replace it with the Topindiatours domain before building a staging release. The server listens on port 4173 by default. Deploy the generated `dist/` folder and `server/` runtime to a Node-capable staging host. Do not deploy to production before client staging approval.

For a local preview on Windows, double-click `Open TOPINDIATOURS.cmd`. It starts the local Node server if needed and opens the Japanese homepage. Use `http://localhost:4173/en/` for English. Opening `dist/index.html` directly as a file does not work because the site uses server routes and the inquiry API.

The build generates 20 core localized pages, 32 destination detail pages and 14 travel guide articles in `/ja/` and `/en/`, plus the locale chooser at the root. `SITE_URL` must be set to the approved domain before producing the final staging build so sitemap and canonical/hreflang metadata use the actual origin.

## Currency administration

Edit `config/site-settings.json` before rebuilding:

```json
{
  "defaultCurrency": "INR",
  "inrToJpyRate": 0,
  "rateUpdatedAt": "YYYY-MM-DD"
}
```

Replace the example zero and date with an approved manually maintained rate and its update date. Leave the rate null until approved. All INR-to-JPY display calculations are centralized in `src/site-client.js`. Package amounts remain withheld until client supplied prices are entered as INR amount data.

## Inquiry email setup

The server validates JSON submissions, applies same-origin checks, a honeypot and a per-IP rate limit, then sends the inquiry using the Resend API. Configure these server-only environment variables on the staging host:

- `RESEND_API_KEY`
- `INQUIRY_TO` (the client approved notification address)
- `EMAIL_FROM` (a sender identity verified with the email provider)
- Optional `PORT`

The browser never receives the email API key. Without all three email settings, the API returns a configuration error and the localized form displays that email delivery is not ready. The API can be changed to another provider behind `sendInquiry` without changing the forms. No payment checkout is enabled; future Razorpay, Stripe or PayPal work should be a separate server-side integration after merchant credentials and scope are supplied.

## Client approval items

The SOW assigns the client logo, company story, contact information, package prices/inclusions, approved itinerary, photos/videos, domain/hosting and review feedback to the client. No Topindiatours contact details or Safepath letterhead contacts are used as customer-facing contact information. Testimonials are omitted. Destination summaries and package themes are clearly marked for review. Package duration, hotel, transport and price details remain pending approval. Visa and safety information points travellers to government sources and still requires editorial review.

Before staging sign-off, add the approved brand assets and copy, verify all Japanese translations with the client proofreading team, configure the domain, currency rate and email service, then run `npm run build` and `npm start`. Verify all 66 localized routes, each of the three inquiry types, mobile and desktop layouts, page metadata, keyboard interaction and the actual provider delivery using staging credentials. The email delivery handoff cannot pass end-to-end until client/provider credentials are supplied.
