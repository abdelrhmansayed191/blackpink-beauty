# Black Pink Beauty

Static catalog site for Black Pink Beauty (perfume and makeup). Orders go to
WhatsApp; there is no cart and no online payment.

- Live: https://blackpink-beauty.pages.dev (Cloudflare Pages, direct upload)
- Mirror: https://abdelrhmansayed191.github.io/blackpink-beauty/ (GitHub Pages, `main` branch root)

## Files

- `index.html` — the home page: 3D hero, collection gallery, "Find your signature scent" quiz, scent story, contact.
- `product.html` + `product.js` — one detail page per product, opened as `product.html?p=<slug>`.
- `products.js` — the only data file the site reads. Edit this to add products.
- `styles.css` — all styling (dark luxury, gold accents, mobile first).
- `app.js` — gallery, filters, quiz, menu, reveal-on-scroll.
- `hero3d.js` — Three.js hero (bottle, gold smoke, particles) that turns on its own. When WebGL is missing, blocked (in-app webviews) or the scene fails, the code-drawn bottle keeps moving with a slow CSS 3D turn and drifting particles. `prefers-reduced-motion: reduce` shows the still bottle, with a pause/play control so a visitor can start or stop the motion. `?3d=0` forces the CSS bottle, `?debug=1` prints the active branch and the WebGL renderer string on the page.
- `vendor/` — pinned three.js r149 and GSAP 3.12.5. The GitHub Pages mirror loads the same versions from jsDelivr instead, because the web uploader cannot take a folder.
- `_headers`, `robots.txt`, `og.png` — Cloudflare headers, robots, social image.

## Adding products

Open `products.js` and add entries to `window.BP_PRODUCTS`:

```js
window.BP_PRODUCTS = [
  {
    slug: "velvet-rose",          // url id, lowercase with dashes, unique
    cat: "perfume",               // perfume | sheglam | revolution
    name: "Velvet Rose",          // exactly as the shop writes it
    price: "1,250 EGP",           // "" hides the price
    img: "img/velvet-rose.jpg",   // path inside the repo
    details: "One or two sentences of real product detail.",  // "" hides the block
    notes: ["Rose", "Amber"],     // only if the shop confirms them
    family: "Floral Amber",       // "" hides it
    personality: ["romantic"]     // romantic | elegant | mysterious | confident
  }
];
```

Every empty field simply does not render, and the quiz only ever recommends
products listed here. With an empty list the gallery and the quiz show quiet
empty states.

## Contact

WhatsApp `01148045666` (`wa.me/201148045666`), Instagram
[@blackpinkstore2](https://www.instagram.com/blackpinkstore2/). Both are read
from `window.BP_CONTACT` in `products.js`.

## Logo

The header monogram and the `BLACK PINK BEAUTY` wordmark are drawn in code
(CSS and an inline SVG monogram), not shipped as image files, so they stay
sharp at any size. The bottle in the hero carries a gold-framed `BP` plate
drawn inside the 3D scene.
