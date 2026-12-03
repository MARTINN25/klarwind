# KLARWIND — Motorcycle Windshields

Responsive shop website for a (fictional) motorcycle windshield brand. Coded from a Figma design (homepage + product page, desktop 1440 / mobile 390) and rebranded: new name, logo, colour spectrum, product print, copy and contacts. Complete demo purchase flow, no real payment.

Developed by Maksym Martyniuk (MARTINM).

**Live:** https://martinn25.github.io/klarwind/

**Stack:** HTML5, CSS3, vanilla JavaScript. No frameworks, no build step. Works from a web server and opened straight from disk.

## Pages
- `index.html`: hero with 3D glass and RNB / VSA-A switch, bike finder (brand → year → model) with result dialog and quick add, product range, Vario-Spoiler, motorsport, reviews, service, footer.
- `shop.html`: all products with category tabs (`?cat=naked|spoiler|universal|mounting|spare`), sorting, quick add.
- `product.html?p=rnb|vsa|kit|screws|care`: gallery, fit check for model-specific parts, colour, quantity, add to cart (fly-to-bag), benefits, specs, related products.
- `checkout.html`: 3 steps (address → shipping → payment) with validation, promo codes (`KLAR10`, `WELCOME5`), live order summary, payment choice (card, PayPal, Revolut Pay, Apple Pay, Klarna; **no payment is executed**), animated order confirmation.

## Interactions & motion
- First-visit intro (once per session), soft veil transitions between pages, staggered page entrance.
- 3D tilt + moving glare on the windshield, gentle idle float, live airflow lines around the glass.
- Custom dropdowns (keyboard, type-ahead, smooth open/close) instead of native OS lists.
- Cart drawer: quantity steppers, remove with collapse animation, free-shipping progress bar; stored in localStorage across pages.
- Overlays with focus trap and Esc. Respects `prefers-reduced-motion`.

## Data
`js/catalog.js` holds products, categories, shipping rules and the demo fitment catalogue (8 brands, ~28 models).

## Files
`js/main.js` (shared), `js/home.js`, `js/shop.js`, `js/product.js`, `js/checkout.js`, `css/style.css`.

## Notes
Prices, ratings, reviews and orders are demo content; nothing leaves the browser.
