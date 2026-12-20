/* ============================================================
   BLACK PINK BEAUTY — product detail page (product.html?p=slug)
   Renders one product from products.js. Unknown slugs get a plain,
   honest fallback instead of an empty page.
   ============================================================ */
(function () {
  "use strict";

  var CONTACT = window.BP_CONTACT || { whatsapp: "201148045666", whatsappDisplay: "01148045666" };
  var PRODUCTS = Array.isArray(window.BP_PRODUCTS) ? window.BP_PRODUCTS : [];
  var CATS = Array.isArray(window.BP_CATS) ? window.BP_CATS : [];

  function wa(msg) {
    return "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  var HELLO = wa("Hello Black Pink Beauty, I would like to ask about your products.");
  ["missingWa", "footWa", "barWa"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.href = HELLO;
  });
  var numEl = document.getElementById("barNum");
  if (numEl) numEl.textContent = CONTACT.whatsappDisplay;

  var params = new URLSearchParams(window.location.search);
  var slug = params.get("p") || "";
  var product = PRODUCTS.filter(function (p) { return p.slug === slug; })[0];

  var body = document.getElementById("pdBody");
  var missing = document.getElementById("pdMissing");

  if (!product) {
    if (body) body.hidden = true;
    if (missing) missing.hidden = false;
    return;
  }

  function catLabel(id) {
    var hit = CATS.filter(function (c) { return c.id === id; })[0];
    return hit ? hit.label : "";
  }

  var orderMsg = wa("Hello Black Pink Beauty, I would like to order " + product.name + ".");
  var notes = Array.isArray(product.notes) ? product.notes.filter(Boolean) : [];
  var tags = [];
  if (product.family) tags.push(product.family);
  notes.forEach(function (n) { tags.push(n); });

  var media = product.img
    ? '<img src="' + product.img + '" alt="' + (product.name || "") + '" loading="lazy" decoding="async">'
    : '<div class="media-fallback" aria-hidden="true"><svg viewBox="0 0 120 200" fill="none" stroke="currentColor" stroke-width="1.4">' +
      '<rect x="46" y="10" width="28" height="14" rx="3"/><rect x="54" y="24" width="12" height="10"/>' +
      '<path d="M34 34h52v128a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z"/><path d="M34 96h52"/></svg></div>';

  body.innerHTML =
    '<div class="pd-grid">' +
      '<div class="pd-media">' + media + "</div>" +
      "<div>" +
        '<div class="pd-cat">' + catLabel(product.cat) + "</div>" +
        "<h1>" + (product.name || "") + "</h1>" +
        (product.price ? '<div class="pd-price">' + product.price + "</div>" : "") +
        (product.details ? '<p class="pd-desc">' + product.details + "</p>" : "") +
        (tags.length ? '<div class="pd-meta">' + tags.map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("") + "</div>" : "") +
        '<div class="pd-actions">' +
          '<a class="btn btn-wa" href="' + orderMsg + '" target="_blank" rel="noopener">' +
            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.4 1.3 4.9L2 22l5.3-1.3c1.4.8 3 1.2 4.7 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3C4.2 15 3.8 13.5 3.8 12 3.8 7.5 7.5 3.8 12 3.8s8.2 3.7 8.2 8.2-3.7 8.2-8.2 8.2z"/></svg>' +
            "Order on WhatsApp</a>" +
          '<a class="btn btn-line" href="index.html#collection">See the collection</a>' +
        "</div>" +
      "</div>" +
    "</div>";

  document.title = (product.name || "Product") + " | Black Pink Beauty";
  var desc = document.querySelector('meta[name="description"]');
  if (desc && product.details) desc.setAttribute("content", product.details);
  var ogt = document.querySelector('meta[property="og:title"]');
  if (ogt) ogt.setAttribute("content", (product.name || "") + " — Black Pink Beauty");
})();
