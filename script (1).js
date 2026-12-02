(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const year = $("#year");
  if (year) year.textContent = "· " + new Date().getFullYear();

  // Menu mobile
  const toggle = $(".nav-toggle");
  const menu = $("#menu");
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Lien actif (ancres de la page uniquement)
  const links = $$('a[href^="#"]', menu);
  const targets = links.map((a) => $(a.getAttribute("href")));
  if (links.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    targets.forEach((t) => t && spy.observe(t));
  }

  // Apparition au défilement
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); reveal.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => reveal.observe(el));

  // Emplacements photo : l'image remplace le cadre dès qu'elle existe
  $$(".ph img").forEach((img) => {
    const ok = () => img.parentNode.classList.add("ok");
    if (img.complete) { img.naturalWidth ? ok() : img.remove(); }
    else {
      img.addEventListener("load", ok);
      img.addEventListener("error", () => img.remove());
    }
  });

  // Système triphasé : trois sinusoïdes déphasées de 120°
  const paths = $$(".wave");
  if (paths.length) {
    const W = 1200, H = 300, MID = H / 2, AMP = 80, STEPS = 120;
    const shifts = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
    const draw = (t) => paths.forEach((p, i) => {
      let d = "";
      for (let s = 0; s <= STEPS; s++) {
        const x = (s / STEPS) * W;
        const y = MID + AMP * Math.sin((s / STEPS) * 4 * Math.PI - shifts[i] - t);
        d += (s ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      p.setAttribute("d", d);
    });
    draw(0);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const start = performance.now();
      const loop = (now) => { draw(((now - start) / 1000) * 0.9); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
})();
