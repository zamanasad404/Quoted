# Quoted — PWA
Daily motivation you can keep, share, and print — built as a production-ready React + Vite Progressive Web App.

- **Target users:** Mobile users needing motivation/a sense of something greater.
- **Accessibility:** Large touch targets, high contrast, supports prefers-reduced-motion, WCAG-inspired semantics.
- **Monetization:** PayPal one-time purchase to unlock Pro (hi-res exports & bonus packs).
- **Offline:** Core features work offline. IndexedDB stores data locally.

## Tech
- React 18 + Vite
- IndexedDB (tiny wrapper in `src/utils/idb.js`)
- Custom Service Worker (no Workbox)
- Optional Cloudflare Worker (`worker/worker.js`) example for verifying PayPal captures

## Quick start
```sh
npm i
npm run dev   # http://localhost:5173
npm run build
npm run preview
```

## Project layout
```
/
├─ index.html
├─ styles.css
├─ offline.html
├─ manifest.webmanifest
├─ service-worker.js
├─ robots.txt
├─ icons/
│  ├─ icon-192.png
│  ├─ icon-512.png
│  ├─ maskable-512.png
│  └─ logo.svg
├─ payments/
│  └─ paypal.js
├─ privacy/PRIVACY.md
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ components/
│  │  ├─ Header.jsx
│  │  ├─ QuoteCard.jsx
│  │  └─ Designer.jsx
│  ├─ utils/
│  │  ├─ idb.js
│  │  └─ share.js
│  └─ assets/quotes.json
├─ worker/
│  └─ worker.js
├─ package.json
└─ vite.config.js
```

## Deployment
### GitHub Pages
- Enable Pages from the repo settings (serve from `/ (root)` or `gh-pages`).
- If your site is under a subpath, consider setting `base` in `vite.config.js`.

### Cloudflare Pages
- Build command: `npm run build`
- Output dir: `dist`

## Payments
- Edit `payments/paypal.js` and replace `PAYPAL_CLIENT_ID`.
- Switch `env: 'sandbox'` to `'live'` for production.
