/* Teja Reddy Muvva — site interactions (shared by index.html and journey.html) */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  $$("#year").forEach(y => (y.textContent = new Date().getFullYear()));

  /* mobile menu */
  $(".menu-btn")?.addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $$(".side-nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* split the big statement into words so they light up as you scroll */
  const statement = $(".reveal-words");
  if (statement) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    };
    walk(statement);
  }

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .reveal-words, .shot .img-wrap").forEach(el => io.observe(el));
  // stagger list items
  $$(".skill-list li, .list-item, .row").forEach((el, i, all) => {
    const idx = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = `${Math.min(idx, 6) * 70}ms`;
  });

  /* active side-nav link */
  const links = $$(".side-nav a[href^='#']");
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(l => { const t = $(l.getAttribute("href")); if (t) sio.observe(t); });

  /* scroll-driven scenes */
  const heroMedia = $(".hero-media"), heroName = $(".hero-name"), heroShade = $(".hero-shade"), hero = $(".hero");
  const words = $$(".statement .w");
  const hs = $("[data-scroll='hscroll']"), track = hs && $(".hs-track", hs);
  const journey = $("[data-scroll='journey']"), jLine = journey && $(".journey-line span", journey);
  const bar = $(".progress span");

  const sizeHS = () => {
    if (!hs) return;
    const extra = Math.max(0, track.scrollWidth - innerWidth);
    hs.style.height = innerHeight + extra + "px";
    hs.dataset.extra = extra;
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight, doc = document.documentElement;
    if (bar) bar.style.transform = `scaleX(${scrollY / Math.max(1, doc.scrollHeight - vh)})`;
    if (reduce) { words.forEach(w => w.classList.add("on")); return; }

    // hero: photo slowly zooms + darkens, name drifts up faster (parallax)
    if (hero) {
      const p = clamp(scrollY / vh);
      heroMedia.style.transform = `scale(${1 + p * 0.18}) translateY(${p * 12}vh)`;
      heroName.style.transform = `translateY(calc(-55% - ${p * 22}vh))`;
      heroName.style.opacity = 1 - p * 1.2;
      heroShade.style.setProperty("--shade", 0.6 + p * 0.4);
    }

    // statement: words light up one by one
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    }

    // pinned horizontal gallery
    if (hs) {
      const r = hs.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      track.style.transform = `translate3d(${-p * (+hs.dataset.extra || 0)}px,0,0)`;
    }

    // journey line draws as you scroll
    if (jLine) {
      const r = journey.getBoundingClientRect();
      jLine.style.transform = `scaleY(${clamp((vh * 0.6 - r.top) / r.height)})`;
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { sizeHS(); update(); });
  addEventListener("load", () => { sizeHS(); update(); });
  sizeHS(); update();

  /* contact form
     Paste your Formspree endpoint (https://formspree.io/f/xxxx) into FORM_ENDPOINT once created.
     Until then, the form opens the visitor's email app with the message filled in. */
  const FORM_ENDPOINT = "";
  const TO_EMAIL = "tejar008@gmail.com";
  const form = $("#contact-form");
  form?.addEventListener("submit", async e => {
    e.preventDefault();
    const status = $(".form-status", form), d = new FormData(form);
    if (!FORM_ENDPOINT) {
      const body = encodeURIComponent(`${d.get("message")}\n\n— ${d.get("name")} (${d.get("email")})`);
      location.href = `mailto:${TO_EMAIL}?subject=${encodeURIComponent("Hello from your website")}&body=${body}`;
      return;
    }
    status.textContent = "Sending…";
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", body: d, headers: { Accept: "application/json" } });
      if (!res.ok) throw 0;
      form.reset(); status.textContent = "Thank you! I'll get back to you soon.";
    } catch { status.textContent = "Something went wrong. Please email me directly."; }
  });
})();
