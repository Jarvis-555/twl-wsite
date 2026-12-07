/* ==========================================================================
   TIMBER WORLD — CORE SCRIPT               ⚙️  CORE (no edits needed)
   --------------------------------------------------------------------------
   Builds the shared header/footer and renders the content in
   assets/js/data/*.js into any element with a matching data-render="…".
   To change content, edit the data/config files — not this file.
   ========================================================================== */
(function () {
  "use strict";

  const C = window.TWL_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const pad = (n) => String(n).padStart(2, "0");

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    prev:  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M15 5l-7 7 7 7"/></svg>',
    next:  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 5l7 7-7 7"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.5-.5.3-.5v-.5L9.3 7c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 12 12 0 0 0 4.6 4c.6.3 1.1.4 1.5.5a3.6 3.6 0 0 0 1.7.1c.5-.1 1.8-.7 2-1.4s.2-1.3.2-1.4l-.2-.2zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.3A11.8 11.8 0 0 0 1.7 17.7L0 24l6.4-1.7A11.8 11.8 0 0 0 24 12a11.7 11.7 0 0 0-3.6-8.5z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>'
  };

  const wa = (msg) => `https://wa.me/${C.contact?.whatsapp || ""}?text=${encodeURIComponent(msg)}`;
  const currentPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  /* ---------- Header ---------------------------------------------------- */
  function renderHeader() {
    const el = $("[data-render='header']");
    if (!el) return;
    const links = (C.nav || []).map((n) =>
      `<a href="${n.href}"${n.href.toLowerCase() === currentPage ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`).join("");
    el.outerHTML = `
      <header class="site-header" id="top">
        <div class="container">
          <a class="brand" href="index.html" aria-label="${esc(C.company)} — home">
            <img src="assets/images/brand/logo-white.png" alt="${esc(C.company)}" width="1044" height="334">
          </a>
          <button class="nav-toggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
          <nav class="nav" aria-label="Main">
            ${links}
            <a class="btn btn--gold" href="${C.navCta?.href || "contact.html"}">${esc(C.navCta?.label || "Contact")}</a>
          </nav>
        </div>
      </header>`;
    const header = $(".site-header");
    const toggle = $(".nav-toggle");
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$(".nav a").forEach((a) => a.addEventListener("click", () => { header.classList.remove("is-open"); document.body.style.overflow = ""; }));
    const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Footer + WhatsApp button --------------------------------- */
  function renderFooter() {
    const el = $("[data-render='footer']");
    if (!el) return;
    const k = C.contact || {};
    const socials = Object.entries(C.socials || {}).filter(([, url]) => url)
      .map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${name}">${ICON[name] || ""}</a>`).join("");
    const nav = (C.nav || []).map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join("");
    const cols = (window.TWL_COLLECTIONS || []).map((c) => `<li><a href="collections.html#${c.id}">${esc(c.title)}</a></li>`).join("");
    el.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-top">
            <div>
              <img src="assets/images/brand/logo-white.png" alt="${esc(C.company)}" width="1044" height="334" loading="lazy">
              <p class="footer-tagline">${esc(C.tagline)}</p>
              <div class="socials">${socials}</div>
            </div>
            <div><h4>Explore</h4><ul>${nav}<li><a href="contact.html">Contact</a></li></ul></div>
            <div><h4>Collections</h4><ul>${cols}</ul></div>
            <div>
              <h4>Visit the Workshop</h4>
              <ul>
                <li><a href="${k.mapLink}" target="_blank" rel="noopener">${esc(k.address)}</a></li>
                <li><a href="tel:${k.phoneLink}">${esc(k.phoneDisplay)}</a></li>
                <li><a href="mailto:${k.email}">${esc(k.email)}</a></li>
                <li>${esc(k.hours)}</li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${esc(C.company)}</span>
            <span>${esc(C.descriptor)}</span>
          </div>
        </div>
      </footer>
      <a class="wa-float" href="${wa("Hello Timber World, I'd like to discuss a project.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ICON.whatsapp}</a>`;
  }

  /* ---------- Hero slider ---------------------------------------------- */
  function initHero() {
    const hero = $(".hero[data-slider]");
    if (!hero) return;
    const slides = $$(".hero__slide", hero);
    const dotsWrap = $(".hero__dots", hero);
    const counter = $(".hero__count", hero);
    let i = 0, timer;
    if (dotsWrap) dotsWrap.innerHTML = slides.map((_, n) => `<button aria-label="Slide ${n + 1}"></button>`).join("");
    const dots = dotsWrap ? $$("button", dotsWrap) : [];
    const go = (n) => {
      slides[i].classList.remove("is-active"); dots[i]?.classList.remove("is-active");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-active"); dots[i]?.classList.add("is-active");
      if (counter) counter.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
      const cap = $(".hero__caption", hero); if (cap) cap.textContent = slides[i].dataset.caption || "";
    };
    const play = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6500); };
    dots.forEach((d, n) => d.addEventListener("click", () => { go(n); play(); }));
    slides[0].classList.add("is-active"); dots[0]?.classList.add("is-active");
    const cap0 = $(".hero__caption", hero); if (cap0) cap0.textContent = slides[0].dataset.caption || "";
    if (counter) counter.textContent = `01 / ${pad(slides.length)}`;
    if (slides.length > 1) play();
  }

  /* ---------- Stats with count-up ------------------------------------- */
  function renderStats() {
    $$("[data-render='stats']").forEach((el) => {
      el.innerHTML = (C.stats || []).map((s) =>
        `<div class="stat reveal"><span class="stat__num" data-count="${s.value}">0</span>${s.suffix ? "" : ""}<span class="stat__label">${esc(s.label)}</span></div>`).join("");
    });
  }
  function countUp(el) {
    const end = +el.dataset.count, dur = 1600, t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Services ------------------------------------------------- */
  function renderServices() {
    $$("[data-render='services']").forEach((el) => {
      const limit = +el.dataset.limit || 99;
      el.innerHTML = (window.TWL_SERVICES || []).slice(0, limit).map((s, n) => `
        <a class="service-card reveal reveal-delay-${n % 4}" href="contact.html?interest=${encodeURIComponent(s.title)}">
          <div class="media"><img src="${s.image}" alt="${esc(s.title)}" loading="lazy"></div>
          <div class="service-card__body">
            <span class="num">${pad(n + 1)}</span>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.text)}</p>
          </div>
        </a>`).join("");
    });
  }

  /* ---------- Marquee -------------------------------------------------- */
  function renderMarquee() {
    $$("[data-render='marquee']").forEach((el) => {
      const items = (window.TWL_CLIENTS || []).map((c) => `<span class="marquee__item">${esc(c)}</span>`).join("");
      el.innerHTML = `<div class="marquee__track">${items}${items}</div>`;
    });
  }

  /* ---------- Projects ------------------------------------------------- */
  const P = () => window.TWL_PROJECTS || [];
  function projectCard(p, idx) {
    const cover = p.cover || p.gallery?.[0]?.src;
    return `
      <button class="project-card reveal" data-project="${idx}" data-sector="${esc(p.sector)}">
        <div class="media"><img src="${cover}" alt="${esc(p.title)}" loading="lazy">
          <span class="count">${p.gallery.length} images</span></div>
        <div class="project-card__meta"><h3>${esc(p.title)}</h3><span>${esc(p.location || "")}</span></div>
        <p>${esc(p.summary)}</p>
      </button>`;
  }
  function renderProjects() {
    $$("[data-render='projects']").forEach((el) => {
      const onlyFeatured = el.dataset.featured === "true";
      const list = P().map((p, i) => ({ p, i })).filter(({ p }) => !onlyFeatured || p.featured);
      el.innerHTML = list.map(({ p, i }) => projectCard(p, i)).join("");
    });
    const filters = $("[data-render='project-filters']");
    if (filters) {
      const sectors = ["All", ...(window.TWL_SECTORS || [])];
      filters.innerHTML = sectors.map((s, n) => `<button class="filter-btn${n ? "" : " is-active"}" data-filter="${esc(s)}">${esc(s)}</button>`).join("");
      filters.addEventListener("click", (e) => {
        const b = e.target.closest(".filter-btn"); if (!b) return;
        $$(".filter-btn", filters).forEach((x) => x.classList.toggle("is-active", x === b));
        $$(".projects-grid .project-card").forEach((c) => {
          c.hidden = !(b.dataset.filter === "All" || c.dataset.sector === b.dataset.filter);
          if (!c.hidden) c.classList.add("is-visible");
        });
      });
    }
    document.addEventListener("click", (e) => {
      const card = e.target.closest("[data-project]");
      if (card) openLightbox(P()[+card.dataset.project], 0);
    });
  }

  function renderPortfolio() {
    const el = $("[data-render='portfolio']");
    if (!el) return;
    const data = window.TWL_PORTFOLIO || [];
    el.innerHTML = data.map((g) => `
      <div class="portfolio-group reveal">
        <h3><b>${g.items.length}</b>${esc(g.sector)}</h3>
        <ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>`).join("");
    const total = $("[data-render='portfolio-total']");
    if (total) total.textContent = data.reduce((a, g) => a + g.items.length, 0);
  }

  /* ---------- Lightbox ------------------------------------------------- */
  let LB, lbItems = [], lbIndex = 0;
  function buildLightbox() {
    LB = document.createElement("div");
    LB.className = "lightbox";
    LB.setAttribute("role", "dialog");
    LB.setAttribute("aria-modal", "true");
    LB.innerHTML = `
      <div class="lightbox__top"><div class="lightbox__title"></div><button class="lightbox__btn" data-lb="close" aria-label="Close">${ICON.close}</button></div>
      <div class="lightbox__stage">
        <button class="lightbox__btn lightbox__prev" data-lb="prev" aria-label="Previous">${ICON.prev}</button>
        <img alt="">
        <button class="lightbox__btn lightbox__next" data-lb="next" aria-label="Next">${ICON.next}</button>
      </div>
      <div class="lightbox__bottom"><span class="lightbox__caption"></span><div class="lightbox__thumbs"></div><span class="lightbox__count"></span></div>`;
    document.body.appendChild(LB);
    LB.addEventListener("click", (e) => {
      const a = e.target.closest("[data-lb]")?.dataset.lb;
      if (a === "close" || e.target === LB) closeLightbox();
      if (a === "prev") showLb(lbIndex - 1);
      if (a === "next") showLb(lbIndex + 1);
      const th = e.target.closest("[data-thumb]"); if (th) showLb(+th.dataset.thumb);
    });
    document.addEventListener("keydown", (e) => {
      if (!LB.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showLb(lbIndex - 1);
      if (e.key === "ArrowRight") showLb(lbIndex + 1);
    });
    let x0 = null;
    LB.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    LB.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1)); x0 = null; });
  }
  function openLightbox(project, start) {
    if (!project) return;
    if (!LB) buildLightbox();
    lbItems = project.gallery;
    $(".lightbox__title", LB).innerHTML = `<small>${esc(project.sector)}${project.location ? " · " + esc(project.location) : ""}</small>${esc(project.title)}`;
    LB.classList.add("is-open");
    document.body.style.overflow = "hidden";
    $(".lightbox__thumbs", LB).innerHTML = lbItems.map((it, n) => `<button data-thumb="${n}" aria-label="Image ${n + 1}"><img src="${it.src}" alt="" loading="lazy"></button>`).join("");
    showLb(start || 0, true);
    $("[data-lb='close']", LB).focus();
  }
  function showLb(n, instant) {
    lbIndex = (n + lbItems.length) % lbItems.length;
    const it = lbItems[lbIndex];
    const img = $(".lightbox__stage img", LB);
    const swap = () => { img.src = it.src; img.alt = it.caption || ""; img.classList.remove("is-swapping"); };
    if (instant) swap(); else { img.classList.add("is-swapping"); setTimeout(swap, 220); }
    [lbIndex + 1, lbIndex - 1].forEach((k) => { const nx = lbItems[(k + lbItems.length) % lbItems.length]; if (nx) new Image().src = nx.src; });
    $$(".lightbox__thumbs button", LB).forEach((b, k) => { b.classList.toggle("is-active", k === lbIndex); if (k === lbIndex) b.scrollIntoView({ block: "nearest", inline: "center" }); });
    $(".lightbox__caption", LB).textContent = it.caption || "";
    $(".lightbox__count", LB).textContent = `${pad(lbIndex + 1)} / ${pad(lbItems.length)}`;
  }
  function closeLightbox() { LB.classList.remove("is-open"); document.body.style.overflow = ""; }
  // Generic: any element with data-gallery="Title" groups its <img data-zoom> children
  function initInlineGalleries() {
    $$("[data-gallery]").forEach((g) => {
      const imgs = $$("img[data-zoom]", g);
      imgs.forEach((img, n) => {
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => openLightbox({
          title: g.dataset.gallery, sector: g.dataset.sector || "Timber World",
          gallery: imgs.map((i) => ({ src: i.currentSrc || i.src, caption: i.alt }))
        }, n));
      });
    });
  }

  /* ---------- Collections ---------------------------------------------- */
  function renderCollections() {
    const el = $("[data-render='collections']");
    if (!el) return;
    const data = window.TWL_COLLECTIONS || [];
    const tabs = $("[data-render='collection-tabs']");
    if (tabs) tabs.innerHTML = data.map((c) => `<a href="#${c.id}">${esc(c.title)}</a>`).join("") + `<a href="#door-standard">Door Standard</a><a href="#downloads">Downloads</a>`;
    el.innerHTML = data.map((c, ci) => `
      <section class="section on-light" id="${c.id}" style="scroll-margin-top:120px">
        <div class="container">
          <div class="section-head">
            <div><span class="eyebrow"><span class="num">${pad(ci + 1)}</span>Collection</span><h2 class="mb-0">${esc(c.title)}</h2></div>
            <p class="muted">${esc(c.intro)}</p>
          </div>
          <div class="grid grid-3" data-gallery="${esc(c.title)}" data-sector="Collection">
            ${c.items.map((it, n) => `
              <article class="product-card reveal reveal-delay-${n % 3}">
                <div class="media ${it.fit === "cover" ? "cover" : ""}" style="aspect-ratio:${c.ratio || "3 / 4"}"><img data-zoom src="${it.image}" alt="${esc(it.code + " · " + it.name)}" loading="lazy"></div>
                <div class="product-card__body">
                  <span class="product-card__code">${esc(it.code)}</span>
                  <h3>${esc(it.name)}</h3>
                  <p>${esc(it.text)}</p>
                  <div class="product-card__actions">
                    <span class="muted" style="font-size:.7rem;letter-spacing:.2em;text-transform:uppercase">Made to order</span>
                    <a href="${wa(`Hello Timber World, I'm interested in ${it.code} – ${it.name}. Please share options and a quotation.`)}" target="_blank" rel="noopener">Enquire →</a>
                  </div>
                </div>
              </article>`).join("")}
          </div>
        </div>
      </section>`).join("");
    if (tabs) {
      const links = $$("a", tabs);
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
      }), { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach((s) => io.observe(s));
    }
  }
  function renderDoorStandard() {
    const el = $("[data-render='door-standard']");
    if (!el) return;
    el.innerHTML = `<table class="spec-table"><tbody>${(window.TWL_DOOR_STANDARD || []).map((r) =>
      `<tr><th>${esc(r.value)}</th><td><strong>${esc(r.label)}</strong>${esc(r.text)}</td></tr>`).join("")}</tbody></table>`;
  }

  /* ---------- Contact links + form ------------------------------------ */
  function fillContactBits() {
    const k = C.contact || {};
    $$("[data-contact]").forEach((el) => {
      const key = el.dataset.contact;
      if (key === "phone") { el.href = `tel:${k.phoneLink}`; el.textContent = k.phoneDisplay; }
      if (key === "email") { el.href = `mailto:${k.email}`; el.textContent = k.email; }
      if (key === "address") { el.textContent = k.address; if (el.tagName === "A") el.href = k.mapLink; }
      if (key === "hours") el.textContent = k.hours;
      if (key === "whatsapp") el.href = wa("Hello Timber World, I'd like to discuss a project.");
      if (key === "map") el.src = k.mapEmbed;
      if (key === "catalogue") el.href = C.cataloguePdf;
      if (key === "profile") el.href = C.profilePdf;
    });
  }
  function initForm() {
    const form = $("form[data-form='enquiry']");
    if (!form) return;
    const params = new URLSearchParams(location.search);
    if (params.get("interest") && form.interest) {
      const v = params.get("interest");
      if (![...form.interest.options].some((o) => o.value === v)) form.interest.add(new Option(v, v));
      form.interest.value = v;
    }
    const status = $(".form-status", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const d = Object.fromEntries(new FormData(form));
      if (C.formEndpoint) {
        status.textContent = "Sending…";
        try {
          const r = await fetch(C.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
          if (!r.ok) throw new Error();
          form.reset(); status.textContent = "Thank you — our team will be in touch within one working day.";
        } catch { status.textContent = "Something went wrong. Please WhatsApp or email us directly."; }
        return;
      }
      const msg = `Hello Timber World,\n\nName: ${d.name}\nCompany: ${d.company || "-"}\nEmail: ${d.email}\nPhone: ${d.phone || "-"}\nProject type: ${d.type}\nInterested in: ${d.interest}\nLocation: ${d.location || "-"}\nTimeline: ${d.timeline || "-"}\n\n${d.message}`;
      window.open(wa(msg), "_blank", "noopener");
      status.textContent = "Opening WhatsApp with your enquiry…";
    });
  }

  /* ---------- Reveal on scroll ---------------------------------------- */
  function initReveal() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-visible");
      $$("[data-count]", en.target).forEach((c) => { if (!c.dataset.done) { c.dataset.done = 1; countUp(c); } });
      if (en.target.matches("[data-count]")) countUp(en.target);
      io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal, .timeline").forEach((el) => io.observe(el));
  }


  /* ======================= PREMIUM INTERACTION LAYER ===================== */
  const html = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const FX = Object.assign({ preloader: true, pageTransitions: true, customCursor: true, filmGrain: true, parallax: true }, C.effects || {});
  if (!FX.filmGrain) html.classList.add("no-grain");

  // Split headings into words for a masked, staggered reveal (keeps <em> styling)
  function splitHeadings() {
    if (reduced) return;
    $$("main h1, main h2").forEach((h) => {
      if (h.closest(".lightbox") || h.dataset.nosplit !== undefined) return;
      let i = 0;
      const walk = (node) => {
        Array.from(node.childNodes).forEach((ch) => {
          if (ch.nodeType === 3) {
            const frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
              const w = document.createElement("span"); w.className = "w";
              const inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.textContent = part;
              w.appendChild(inner); frag.appendChild(w);
            });
            ch.replaceWith(frag);
          } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
        });
      };
      walk(h);
      h.classList.add("split-words");
      if (!h.closest(".hero")) h.classList.add("reveal-split");
    });
  }

  // Curtain-reveal images + fade-in when loaded
  function prepMedia() {
    $$(".media").forEach((m) => {
      const img = $("img", m);
      if (!img) { m.classList.add("is-loaded"); return; }
      img.decoding = "async";
      const done = () => m.classList.add("is-loaded");
      if (img.complete && img.naturalWidth) done(); else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
      if (!reduced && !m.closest(".lightbox, .product-card, .service-card, .project-card")) m.classList.add("reveal-img");
    });
  }

  function observeAll() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-visible");
      io.unobserve(en.target);
    }), { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal-img, .reveal-split").forEach((el) => io.observe(el));
  }

  // Header hide/show + scroll progress + parallax (one rAF loop)
  function initScrollFx() {
    const header = $(".site-header");
    const bar = document.createElement("div"); bar.className = "progress"; document.body.appendChild(bar);
    const layers = (reduced || !FX.parallax) ? [] : $$(".hero__slide img, .page-hero > img, [data-parallax]");
    let lastY = scrollY, ticking = false;
    // Safety net: anything scrolled past (fast flicks, slow devices) is revealed too
    let pending = $$(".reveal, .reveal-img, .reveal-split, .timeline");
    const sweep = () => {
      if (!pending.length) return;
      pending = pending.filter((el) => {
        if (el.classList.contains("is-visible")) return false;
        if (el.getBoundingClientRect().top < innerHeight * 0.92) {
          el.classList.add("is-visible");
          $$("[data-count]", el).forEach((c) => { if (!c.dataset.done) { c.dataset.done = 1; countUp(c); } });
          return false;
        }
        return true;
      });
    };
    const update = () => {
      sweep();
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      if (header && !header.classList.contains("is-open")) header.classList.toggle("is-hidden", y > lastY && y > 400);
      lastY = y;
      layers.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const speed = +(el.dataset.parallax || 0.22);
        el.style.translate = `0 ${(-r.top * speed).toFixed(1)}px`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    addEventListener("resize", update, { passive: true });
    update();
  }

  // Custom cursor + magnetic buttons (desktop/trackpad only)
  function initCursor() {
    if (!finePointer || reduced || !FX.customCursor) return;
    html.classList.add("has-cursor");
    const dot = document.createElement("div"); dot.className = "cursor";
    const ring = document.createElement("div"); ring.className = "cursor-ring"; ring.innerHTML = "<span>View</span>";
    document.body.append(dot, ring);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
    (function loop() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", (e) => {
      const view = e.target.closest("[data-project], img[data-zoom], .service-card");
      const link = e.target.closest("a, button, input, select, textarea, label");
      ring.classList.toggle("is-view", !!view);
      ring.classList.toggle("is-link", !view && !!link);
      $("span", ring).textContent = e.target.closest(".service-card") ? "Enquire" : "View";
    });
    document.addEventListener("mouseleave", () => { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener("mouseenter", () => { dot.style.opacity = ring.style.opacity = 1; });
    $$(".btn, .lightbox__btn, .socials a, .wa-float").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });
  }

  // Before/after slider
  function initBeforeAfter() {
    $$("[data-ba]").forEach((ba) => {
      const input = $("input", ba);
      const set = (v) => ba.style.setProperty("--pos", v + "%");
      input.addEventListener("input", () => set(input.value));
      set(input.value);
    });
  }

  // Grids that become swipeable rails on phones
  function initRails() {
    $$("[data-rail]").forEach((g) => {
      g.classList.add("rail-mobile");
      const hint = document.createElement("div"); hint.className = "rail-hint"; hint.innerHTML = "Swipe <span aria-hidden='true'>→</span>";
      g.after(hint);
    });
  }

  // Smooth page-to-page transitions
  function initTransitions() {
    const curtain = document.createElement("div"); curtain.className = "curtain"; document.body.appendChild(curtain);
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html?$|\/$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      if (reduced || !FX.pageTransitions) return;
      e.preventDefault();
      try { sessionStorage.setItem("twl-nav", "1"); } catch {}
      curtain.classList.add("is-leaving");
      setTimeout(() => { location.href = a.href; }, 560);
    });
    addEventListener("pageshow", (e) => { if (e.persisted) curtain.classList.remove("is-leaving"); });
  }

  // Remove preloader / entering cover and start hero animations
  function reveal() {
    const minDelay = html.classList.contains("preload") && FX.preloader ? 1100 : 60;
    const go = () => {
      html.classList.remove("preload", "entering");
      html.classList.add("is-ready");
      $$(".hero h1.split-words").forEach((h) => setTimeout(() => h.classList.add("is-visible"), 250));
    };
    const start = performance.now();
    const finish = () => setTimeout(go, Math.max(0, minDelay - (performance.now() - start)));
    if (document.readyState === "complete") finish(); else addEventListener("load", finish, { once: true });
    setTimeout(go, 3500); // safety net on slow connections
  }

  /* ---------- Boot ----------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    renderStats();
    renderServices();
    renderMarquee();
    renderProjects();
    renderPortfolio();
    renderCollections();
    renderDoorStandard();
    fillContactBits();
    initHero();
    initForm();
    initInlineGalleries();
    initReveal();
    initRails();
    splitHeadings();
    prepMedia();
    observeAll();
    initScrollFx();
    initCursor();
    initBeforeAfter();
    initTransitions();
    reveal();
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  });
})();
