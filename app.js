/* ============================================================
   BLACK PINK BEAUTY — shared behaviour
   Everything degrades: if this file fails, the page still reads.
   ============================================================ */
(function () {
  "use strict";

  var CONTACT = window.BP_CONTACT || {
    whatsapp: "201148045666",
    whatsappDisplay: "01148045666",
    instagram: "https://www.instagram.com/blackpinkstore2/",
    instagramHandle: "@blackpinkstore2"
  };
  var PRODUCTS = Array.isArray(window.BP_PRODUCTS) ? window.BP_PRODUCTS : [];
  var CATS = (Array.isArray(window.BP_CATS) && window.BP_CATS.length) ? window.BP_CATS : [{ id: "all", label: "All" }];
  var MOODS = (Array.isArray(window.BP_PERSONALITIES) && window.BP_PERSONALITIES.length) ? window.BP_PERSONALITIES : [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  function wa(msg) {
    return "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  var HELLO = wa("Hello Black Pink Beauty, I would like to ask about your products.");

  /* ---------- contact links ---------- */
  ["heroWa", "emptyWa", "contactWa", "footWa", "barWa"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.href = HELLO;
  });
  var numEl = document.getElementById("barNum");
  if (numEl) numEl.textContent = CONTACT.whatsappDisplay;
  var contactWa = document.getElementById("contactWa");
  if (contactWa) contactWa.textContent = CONTACT.whatsappDisplay;

  /* ---------- header ---------- */
  var header = document.getElementById("header");
  var stickyCta = document.getElementById("stickyCta");
  var lastY = -1;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (y === lastY) return;
    lastY = y;
    if (header) header.classList.toggle("solid", y > 24);
    if (stickyCta) stickyCta.classList.toggle("show", y > 380);
  }
  window.addEventListener("scroll", function () {
    if (window.requestAnimationFrame) window.requestAnimationFrame(onScroll);
    else onScroll();
  }, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById("menu");
  var menuBtn = document.getElementById("menuBtn");
  var menuClose = document.getElementById("menuClose");
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("no-scroll", open);
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(true); });
  if (menuClose) menuClose.addEventListener("click", function () { setMenu(false); });
  if (menu) menu.addEventListener("click", function (e) {
    if (e.target === menu || (e.target.closest && e.target.closest("a"))) setMenu(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- marquee (duplicate for a seamless loop) ---------- */
  var track = document.getElementById("marqueeTrack");
  if (track) {
    var html = track.innerHTML;
    track.innerHTML = html + '<span aria-hidden="true" style="display:contents">' + html + "</span>";
  }

  /* ---------- reveals ---------- */
  var revealEls = [].slice.call(document.querySelectorAll(".reveal"));
  function showAll() {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  if (!reduced && "IntersectionObserver" in window) {
    var ioFired = false;
    var io = new IntersectionObserver(function (entries) {
      ioFired = true;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
    /* some in-app webviews never deliver the first callback: never leave the
       page's copy invisible */
    window.setTimeout(function () { if (!ioFired) showAll(); }, 2200);
  } else {
    showAll();
  }

  /* ---------- gentle parallax on the hero stage and the note orbs ---------- */
  if (!reduced && hasGsap) {
    var stage = document.getElementById("heroStage");
    if (stage) {
      window.addEventListener("scroll", function () {
        var y = window.pageYOffset || 0;
        if (y > window.innerHeight * 1.2) return;
        window.gsap.to(stage, { y: y * 0.10, duration: 0.6, ease: "power2.out", overwrite: true });
      }, { passive: true });
    }
  }

  /* ---------- product card ---------- */
  function catLabel(id) {
    var hit = CATS.filter(function (c) { return c.id === id; })[0];
    return hit ? hit.label : "";
  }
  function bottleGlyph() {
    return '<div class="media-fallback" aria-hidden="true">' +
      '<svg viewBox="0 0 120 200" fill="none" stroke="currentColor" stroke-width="1.6">' +
      '<rect x="46" y="10" width="28" height="14" rx="3"/>' +
      '<rect x="54" y="24" width="12" height="10"/>' +
      '<path d="M34 34h52v128a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z"/>' +
      '<path d="M34 96h52"/>' +
      "</svg></div>";
  }
  function card(p) {
    var el = document.createElement("article");
    el.className = "card reveal";
    var href = "product.html?p=" + encodeURIComponent(p.slug || "");
    var orderMsg = wa("Hello Black Pink Beauty, I would like to order " + p.name + ".");
    var media = p.img
      ? '<img src="' + p.img + '" alt="' + (p.name || "") + '" loading="lazy" decoding="async">'
      : bottleGlyph();
    el.innerHTML =
      '<a class="card-media" href="' + href + '" aria-label="' + (p.name || "Product") + '">' + media + "</a>" +
      '<div class="card-body">' +
        '<div class="card-cat">' + catLabel(p.cat) + "</div>" +
        '<h3 class="card-name"><a href="' + href + '">' + (p.name || "") + "</a></h3>" +
        (p.price ? '<div class="card-price">' + p.price + "</div>" : "") +
        '<div class="card-actions">' +
          '<a class="btn btn-line" href="' + href + '">View details</a>' +
          '<a class="btn btn-wa" href="' + orderMsg + '" target="_blank" rel="noopener">Order on WhatsApp</a>' +
        "</div>" +
      "</div>";
    return el;
  }

  /* ---------- collection ---------- */
  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var chipsEl = document.getElementById("chips");
  var active = "all";

  if (chipsEl) {
    CATS.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chip";
      b.type = "button";
      b.textContent = c.label;
      b.setAttribute("aria-pressed", c.id === active ? "true" : "false");
      b.addEventListener("click", function () {
        active = c.id;
        [].forEach.call(chipsEl.children, function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        renderGrid();
      });
      chipsEl.appendChild(b);
    });
  }

  function renderGrid() {
    if (!grid) return;
    grid.innerHTML = "";
    var list = PRODUCTS.filter(function (p) { return active === "all" || p.cat === active; });
    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    list.forEach(function (p) { grid.appendChild(card(p)); });
    [].forEach.call(grid.querySelectorAll(".reveal"), function (el) { el.classList.add("in"); });
  }
  renderGrid();

  /* ---------- scent finder ---------- */
  var quizGrid = document.getElementById("quizGrid");
  var quizResult = document.getElementById("quizResult");

  function moodIcon(id) {
    var paths = {
      romantic: '<path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19 10.7C19 15.6 12 20 12 20z"/>',
      elegant: '<path d="M12 3l2.4 5.4L20 11l-5.6 2.6L12 19l-2.4-5.4L4 11l5.6-2.6z"/>',
      mysterious: '<path d="M20 13.4A8.2 8.2 0 1 1 10.6 4a6.6 6.6 0 0 0 9.4 9.4z"/>',
      confident: '<path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">' + (paths[id] || paths.elegant) + "</svg>";
  }

  function matches(moodId) {
    return PRODUCTS.filter(function (p) {
      return Array.isArray(p.personality) && p.personality.indexOf(moodId) !== -1;
    });
  }

  function showMood(mood) {
    if (!quizResult) return;
    var list = matches(mood.id);
    var head = '<div class="r-head"><h3>' + mood.label + '</h3><span>' + list.length +
      (list.length === 1 ? " match" : " matches") + "</span></div>";
    if (!list.length) {
      quizResult.innerHTML = head +
        '<p class="quiz-note">No fragrances are listed on the site yet, so there is nothing to match ' +
        mood.label.toLowerCase() + ' to right now. Tell us the mood on WhatsApp and we will guide you personally: ' +
        '<a href="' + wa("Hello Black Pink Beauty, my scent mood is " + mood.label + ". What would you recommend?") +
        '" target="_blank" rel="noopener">ask us</a>.</p>';
      return;
    }
    quizResult.innerHTML = head + '<div class="grid" id="quizGridInner"></div>';
    var inner = document.getElementById("quizGridInner");
    list.forEach(function (p) { inner.appendChild(card(p)); });
  }

  if (quizGrid) {
    if (!MOODS.length) {
      quizGrid.innerHTML = "";
    } else {
      MOODS.forEach(function (m) {
        var b = document.createElement("button");
        b.className = "p-card";
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.innerHTML = '<div class="p-ic">' + moodIcon(m.id) + '</div><div class="p-name">' + m.label +
          '</div><div class="p-line">' + (m.line || "") + "</div>";
        b.addEventListener("click", function () {
          [].forEach.call(quizGrid.children, function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          showMood(m);
        });
        quizGrid.appendChild(b);
      });
    }
  }

  /* ---------- footer year-free fine print is static ---------- */
})();
