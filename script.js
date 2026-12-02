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

  // Alternateur triphasé : trois phaseurs à 120° ; leur projection verticale donne va, vb, vc,
  // qui se propagent vers la droite (la tête de l'onde avance à la vitesse de phase).
  if ($(".scope")) {
    const R = 80, CX = 115, CY = 115, W = 1200, TWO = 2 * Math.PI;
    const lag = [0, TWO / 3, (2 * TWO) / 3];            // retards de 0°, 120°, 240°
    const omega = TWO * 0.45;                           // vitesse angulaire (rad/s)
    const kappa = (TWO * 2) / W;                        // deux périodes sur la largeur
    const speed = omega / kappa;                        // vitesse de phase (unités/s)
    const T = 16;                                       // croissance 4 s, régime établi, fondu, relance
    const waves = $$(".wave"), wtips = $$(".wtip"), arrows = $$(".ph"), dots = $$(".tip");
    const projs = $$(".proj"), labs = $$(".plab"), svgWaves = $(".waves");

    const draw = (t, tc) => {
      const L = Math.min(W, speed * tc);
      const n = Math.max(2, Math.round((160 * L) / W));
      svgWaves.style.opacity = tc > T - 1 ? T - tc : 1;
      waves.forEach((p, i) => {
        let d = "";
        for (let s = 0; s <= n; s++) {
          const u = (L * s) / n;
          const y = CY - R * Math.sin(omega * t - lag[i] - kappa * u);
          d += (s ? "L" : "M") + u.toFixed(1) + " " + y.toFixed(1);
        }
        p.setAttribute("d", d);
        const ye = CY - R * Math.sin(omega * t - lag[i] - kappa * L);
        wtips[i].setAttribute("x1", L); wtips[i].setAttribute("x2", L);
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

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
