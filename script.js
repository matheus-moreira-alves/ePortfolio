(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // L'animation du hero ne réagit plus au curseur (évite toute oscillation au survol)
  const style = document.createElement("style");
  style.textContent = `
    .scope, .hero-grid { pointer-events: none; user-select: none; }
    .hero-grid > * { pointer-events: auto; }
    .js:not(.slots) figure.ph:not(.ok) { visibility: hidden; }
    .exp.solo { grid-template-columns: 1fr; }
  `;
  document.head.appendChild(style);

  // ---------------------------------------------------------------
  // Fonctions communes du site
  // ---------------------------------------------------------------
  const year = $("#year");
  if (year) year.textContent = "· " + new Date().getFullYear();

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

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); reveal.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => reveal.observe(el));

  // Emplacements photo : l'image remplace le cadre ; sans image, le cadre est masqué
  // (ajoutez ?slots à l'adresse du site pour revoir les cadres vides)
  const showSlots = /[?&]slots\b/.test(location.search);
  if (showSlots) document.documentElement.classList.add("slots");
  const settleSlots = () => {
    $$("figure.ph").forEach((fig) => {
      const img = $("img", fig);
      if (img && img.naturalWidth) {
        fig.classList.add("ok");
        const r = img.naturalWidth / img.naturalHeight;
        if (fig.classList.contains("wide") && r < 1.45) fig.style.aspectRatio = r; // photos carrées ou verticales : pas de rognage
      } else {
        if (img) img.remove();
        if (!showSlots) fig.style.display = "none";
      }
    });
    $$(".exp").forEach((exp) => {
      const side = exp.children[1];
      if (!side) return;
      const visible = side.matches("figure.ph")
        ? side.style.display !== "none"
        : $$("figure.ph, img.logo", side).some((n) => n.style.display !== "none");
      if (!visible) exp.classList.add("solo");
    });
  };
  if (document.readyState === "complete") settleSlots();
  else window.addEventListener("load", settleSlots);

  // ---------------------------------------------------------------
  // Alternateur triphasé : trois phaseurs à 120° ; leur projection verticale
  // donne va, vb, vc, qui se propagent vers la droite.
  // ---------------------------------------------------------------
  if ($(".scope")) {
    const R = 80, CX = 115, CY = 115, W = 1200, TWO = 2 * Math.PI;
    const lag = [0, TWO / 3, (2 * TWO) / 3];
    const omega = TWO * 0.45;
    const kappa = (TWO * 2) / W;
    const speed = omega / kappa;
    const T = 16;
    const waves = $$(".wave"), wtips = $$(".wtip"), arrows = $$("line.ph"), dots = $$(".tip");
    const projs = $$(".proj"), labs = $$(".plab"), svgWaves = $(".waves");

    const draw = (t, tc) => {
      const Ln = Math.min(W, speed * tc);
      const n = Math.max(2, Math.round((160 * Ln) / W));
      svgWaves.style.opacity = tc > T - 1 ? T - tc : 1;
      waves.forEach((p, i) => {
        let d = "";
        for (let s = 0; s <= n; s++) {
          const u = (Ln * s) / n;
          const y = CY - R * Math.sin(omega * t - lag[i] - kappa * u);
          d += (s ? "L" : "M") + u.toFixed(1) + " " + y.toFixed(1);
        }
        p.setAttribute("d", d);
        const ye = CY - R * Math.sin(omega * t - lag[i] - kappa * Ln);
        wtips[i].setAttribute("x1", Ln); wtips[i].setAttribute("x2", Ln);
        wtips[i].setAttribute("y1", ye); wtips[i].setAttribute("y2", ye);

        const th = omega * t - lag[i];
        const tx = CX + R * Math.cos(th), ty = CY - R * Math.sin(th);
        arrows[i].setAttribute("x2", tx); arrows[i].setAttribute("y2", ty);
        dots[i].setAttribute("cx", tx); dots[i].setAttribute("cy", ty);
        projs[i].setAttribute("x1", tx); projs[i].setAttribute("y1", ty);
        projs[i].setAttribute("y2", ty);
        labs[i].setAttribute("x", tx + (tx >= CX ? 9 : -24)); labs[i].setAttribute("y", ty - 9);
      });
    };

    if (reduceMotion) {
      draw(0.6, 5);
    } else {
      const start = performance.now();
      const loop = (now) => {
        const t = (now - start) / 1000;
        draw(t, t % T);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }
})();
