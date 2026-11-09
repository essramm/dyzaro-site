# dyzaro.com — static copy

Static export of the Dyzaro WordPress site, hosted on Vercel.

- `dyzaro-config.js` — the email address that receives contact/newsletter submissions, and Stripe Payment Links for the Payments page.
- `dyzaro-static.js` — replaces WordPress-only features (Contact Form 7, newsletter, PHP Stripe checkout).
- `vercel.json` — redirects for old URLs, caching.

Edit a page's `index.html`, commit, and Vercel redeploys automatically.
