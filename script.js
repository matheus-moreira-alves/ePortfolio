(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n, d = 1) => n.toFixed(d).replace(".", ",");

  // ---------------------------------------------------------------
  // Styles ajoutés par ce script (aucun autre fichier à modifier)
  // ---------------------------------------------------------------
  const style = document.createElement("style");
  style.textContent = `
    /* L'animation du hero ne réagit plus au curseur */
    .scope, .hero-grid { pointer-events: none; user-select: none; }
    .hero-grid > * { pointer-events: auto; }
    /* Section « ligne à haute tension » */
    .ligne { background: linear-gradient(160deg, var(--g-950), var(--g-900)); color: #dfeee5; }
    .ligne h2 { color: #fff; }
    .ligne .lead { max-width: 72ch; color: #cfe3d6; }
    .ligne-ctrl { display: flex; flex-wrap: wrap; gap: .6rem; margin: 1.5rem 0 1rem; }
    .ligne-ctrl button { font: inherit; font-weight: 600; color: #fff; background: transparent; border: 2px solid #3f7a5c; border-radius: 8px; padding: .5rem 1rem; cursor: pointer; transition: background .2s; }
    .ligne-ctrl button:hover { background: rgba(255,255,255,.1); }
    .ligne-ctrl button[aria-pressed="true"] { background: #fff; color: var(--g-900); border-color: #fff; }
    .ligne-slider { display: flex; align-items: center; gap: 1rem; margin: 0 0 1.2rem; color: #fff; font-weight: 600; flex-wrap: wrap; }
    .ligne-slider input { flex: 1; min-width: 200px; max-width: 460px; accent-color: var(--r-500); }
    .ligne-scroll { overflow-x: auto; }
    .ligne-svg { display: block; width: 100%; min-width: 820px; height: auto; }
    .ligne-svg text { fill: #cfe3d6; font: 500 13px var(--body); }
    .ligne-svg .pt { fill: #fff; font-weight: 600; font-size: 14px; }
    .ligne-svg .axis2 { stroke: rgba(255,255,255,.4); stroke-width: 1.5; fill: none; }
    .ligne-svg .ring2 { fill: none; stroke: rgba(127,214,154,.3); stroke-width: 1.5; }
    .ligne-svg .lim { stroke: var(--r-500); stroke-width: 1.5; stroke-dasharray: 6 5; }
    .ligne-svg .zone { fill: rgba(224,82,74,.13); }
    .ligne-svg .curve { fill: none; stroke: #f2efe6; stroke-width: 3; }
    .ligne-svg .mark { fill: var(--g-300); }
    .ligne-svg .drop { stroke: var(--g-300); stroke-dasharray: 3 4; }
    .ligne-svg .vr { stroke: var(--g-300); stroke-width: 3.5; stroke-linecap: round; }
    .ligne-svg .vs { stroke: var(--r-500); stroke-width: 3.5; stroke-linecap: round; }
    .ligne-svg .jx { stroke: #f2efe6; stroke-width: 1.5; stroke-dasharray: 3 4; }
    .ligne-svg .arc { fill: none; stroke: #f2efe6; stroke-width: 1.5; }
    .ligne-svg .tower { stroke: #9ec4ae; stroke-width: 3; fill: none; }
    .ligne-svg .ground { stroke: rgba(255,255,255,.3); stroke-dasharray: 4 6; }
    .ligne-svg .cond2 { fill: none; stroke-width: 4; stroke-linecap: round; }
    .ligne-svg .flowline { fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1 14; animation: ligne-flow 1.6s linear infinite; }
    .ligne-svg .dim { stroke: #f2efe6; stroke-width: 1.2; }
    @keyframes ligne-flow { to { stroke-dashoffset: -30; } }
    .ligne-read { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; list-style: none; padding: 0; margin: 1rem 0 0; }
    .ligne-read li { background: rgba(255,255,255,.07); border: 1px solid #2f5f4a; border-radius: 10px; padding: .7rem 1rem; color: #cfe3d6; font-size: .95rem; }
    .ligne-read strong { display: block; color: #fff; font-size: 1.2rem; }
    .ligne-note { margin: 1rem 0 0; min-height: 4.4em; max-width: 72ch; }
    .ligne-fine { margin: .6rem 0 0; font-size: .85rem; color: #9ec4ae; }
    @media (max-width: 700px) { .ligne-read { grid-template-columns: 1fr; } }
    @media (prefers-reduced-motion: reduce) { .ligne-svg .flowline { animation: none; } }
  `;
  document.head.appendChild(style);

  // ---------------------------------------------------------------
  // Section « Transporter la puissance » : ligne aérienne à haute tension
  // Angle de transport (P = Vs·Vr·sin δ / X) + échauffement et flèche du conducteur
  // ---------------------------------------------------------------
  const anchor = $("#projets");
  if (anchor) {
    const sec = document.createElement("section");
    sec.id = "transport";
    sec.className = "section ligne";
    sec.innerHTML = `
      <div class="container">
        <h2 class="reveal">Transporter la puissance : une ligne à haute tension</h2>
        <p class="lead reveal">Pour envoyer plus de puissance d'un bout à l'autre d'une ligne, il faut augmenter l'angle δ entre la tension d'envoi et la tension de réception. Cela fait aussi circuler plus de courant, donc chauffer le conducteur, qui se détend et s'approche du sol. Deux limites se disputent le transit : la stabilité (δ ne peut pas dépasser 90°) et la tenue thermique du câble.</p>
        <div class="ligne-ctrl reveal" role="group" aria-label="Longueur de la ligne">
          <button type="button" data-x="0.4" aria-pressed="true">Ligne courte</button>
          <button type="button" data-x="1.25" aria-pressed="false">Ligne longue</button>
        </div>
        <label class="ligne-slider reveal">Angle δ = <output id="ligne-delta">20</output>°
          <input type="range" id="ligne-range" min="0" max="110" value="20" step="1" aria-label="Angle δ entre les tensions d'envoi et de réception">
        </label>
        <div class="ligne-scroll reveal">
          <svg class="ligne-svg" viewBox="0 0 1000 340" role="img" aria-label="Diagramme de phaseurs, courbe de puissance transmise en fonction de l'angle, et portée de ligne dont le câble s'échauffe et se détend">
            <text class="pt" x="20" y="30">Tensions aux deux extrémités</text>
            <text class="pt" x="300" y="30">Puissance transmise P(δ)</text>
            <text class="pt" x="690" y="30">Échauffement et flèche du câble</text>

            <circle class="ring2" cx="120" cy="170" r="72"/>
            <line class="axis2" x1="30" y1="170" x2="210" y2="170" style="stroke-dasharray:4 6"/>
            <line class="jx" id="l-jx" x1="192" y1="170" x2="192" y2="170"/>
            <line class="vr" x1="120" y1="170" x2="192" y2="170"/>
            <line class="vs" id="l-vs" x1="120" y1="170" x2="192" y2="170"/>
            <path class="arc" id="l-arc" d=""/>
            <text id="l-ldelta" x="160" y="150">δ</text>
            <text id="l-lvs" x="120" y="90">Vs (envoi)</text>
            <text x="150" y="268">Vr (réception)</text>
            <text id="l-ljx" x="20" y="300" style="fill:#f2efe6">Vs − Vr = jX·I (chute dans la ligne)</text>

            <rect class="zone" x="555" y="60" width="85" height="210"/>
            <line class="axis2" x1="300" y1="270" x2="640" y2="270"/>
            <line class="axis2" x1="300" y1="270" x2="300" y2="60"/>
            <line class="lim" x1="555" y1="60" x2="555" y2="270"/>
            <line class="lim" id="l-pth" x1="300" y1="193" x2="640" y2="193"/>
            <text x="548" y="258" text-anchor="end">limite de stabilité (90°)</text>
            <text x="306" y="186">limite thermique (courant nominal)</text>
            <text x="300" y="288">0°</text><text x="385" y="288">30°</text><text x="470" y="288">60°</text><text x="555" y="288">90°</text><text x="625" y="288">120°</text>
            <text x="312" y="62">P (pu)</text>
            <path class="curve" id="l-curve" d=""/>
            <line class="drop" id="l-drop" x1="0" y1="0" x2="0" y2="0"/>
            <circle class="mark" id="l-mark" r="6" cx="300" cy="270"/>
            <text x="300" y="316">P = Vs·Vr·sin δ / X</text>

            <line class="ground" x1="690" y1="300" x2="1000" y2="300"/>
            <path class="tower" d="M710 300 V100 M698 100 H722 M970 300 V100 M958 100 H982"/>
            <path class="cond2" id="l-cond" d=""/>
            <path class="flowline" id="l-flow" d=""/>
            <line class="dim" id="l-dim" x1="840" y1="0" x2="840" y2="300"/>
            <text id="l-ldim" x="850" y="230">garde au sol</text>
            <text x="690" y="322">Envoi</text><text x="930" y="322">Réception</text>
          </svg>
        </div>
        <ul class="ligne-read reveal">
          <li>Puissance transmise<strong id="l-p">0</strong></li>
          <li>Courant (rapporté au nominal)<strong id="l-i">0</strong></li>
          <li>Conducteur<strong id="l-t">0</strong></li>
        </ul>
        <p class="ligne-note" aria-live="polite" id="l-note"></p>
        <p class="ligne-fine">Modèle simplifié et valeurs illustratives : tensions Vs = Vr = 1 pu, conducteur ACSR, portée de 300 m, 75 °C à courant nominal.</p>
      </div>`;
    anchor.insertAdjacentElement("afterend", sec);

    const g = (id) => $("#" + id, sec);
    const range = g("ligne-range"), out = g("ligne-delta");
    const CX = 120, CY = 170, R = 72;                     // phaseurs
    const GX0 = 300, GY0 = 270, GSC = 76.9, GKX = 340 / 120; // courbe P(δ)
    const T1 = 710, T2 = 970, A = T2 - T1, YT = 100, YG = 300, PXM = 200 / 30; // portée
    const S0 = 6, SPAN = 300, ALPHA = 19e-6;               // flèche à froid (m), portée (m), dilatation
    let X = 0.4;

    const mix = (c1, c2, k) => c1.map((v, i) => Math.round(v + (c2[i] - v) * k));
    const COLD = [158, 196, 174], HOT = [224, 82, 74];

    const curveD = () => {
      let d = "";
      for (let a = 0; a <= 120; a += 2) {
        const y = GY0 - GSC * (Math.sin((a * Math.PI) / 180) / X);
        d += (a ? "L" : "M") + (GX0 + a * GKX).toFixed(1) + " " + Math.max(62, y).toFixed(1);
      }
      g("l-curve").setAttribute("d", d);
    };

    const update = () => {
      const deg = Number(range.value), d = (deg * Math.PI) / 180;
      out.textContent = deg;
      const P = Math.sin(d) / X;                           // puissance en pu (nominal = 1 pu)

      // 1) phaseurs
      const vx = CX + R * Math.cos(d), vy = CY - R * Math.sin(d);
      g("l-vs").setAttribute("x2", vx); g("l-vs").setAttribute("y2", vy);
      g("l-jx").setAttribute("x1", vx); g("l-jx").setAttribute("y1", vy);
      g("l-jx").setAttribute("x2", CX + R); g("l-jx").setAttribute("y2", CY);
      const r = 30;
      g("l-arc").setAttribute("d", deg > 0 ? `M${CX + r} ${CY} A${r} ${r} 0 0 0 ${(CX + r * Math.cos(d)).toFixed(1)} ${(CY - r * Math.sin(d)).toFixed(1)}` : "");
      g("l-ldelta").textContent = "δ = " + deg + "°";
      g("l-ldelta").setAttribute("x", CX + 40); g("l-ldelta").setAttribute("y", CY - 8 - 14 * Math.min(1, Math.sin(d / 2) * 2));
      g("l-lvs").setAttribute("x", vx + (vx > CX ? 8 : -80)); g("l-lvs").setAttribute("y", vy - 8);

      // 2) courbe P(δ)
      const mx = GX0 + deg * GKX, my = Math.max(62, GY0 - GSC * P);
      g("l-mark").setAttribute("cx", mx); g("l-mark").setAttribute("cy", my);
      g("l-drop").setAttribute("x1", mx); g("l-drop").setAttribute("x2", mx);
      g("l-drop").setAttribute("y1", my); g("l-drop").setAttribute("y2", GY0);

      // 3) échauffement (I² R) puis flèche : ℓ = ℓ0(1 + αΔT), s = √(3a(ℓ − a)/8)
      const dT = Math.min(50 * P * P, 95);
      const l0 = SPAN + (8 * S0 * S0) / (3 * SPAN);
      const s = Math.sqrt((3 * SPAN * (l0 * (1 + ALPHA * dT) - SPAN)) / 8);
      const sPx = s * PXM;
      let cd = "";
      for (let k = 0; k <= 26; k++) {
        const x = T1 + (A * k) / 26;
        const y = YT + 4 * sPx * (((x - T1) * (T2 - x)) / (A * A));
        cd += (k ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      g("l-cond").setAttribute("d", cd);
      g("l-cond").setAttribute("stroke", `rgb(${mix(COLD, HOT, Math.min(1, dT / 60)).join(",")})`);
      const flow = g("l-flow");
      flow.setAttribute("d", cd);
      flow.style.opacity = P > 0.02 ? 1 : 0;
      flow.style.animationDuration = Math.max(0.35, 1.6 / Math.max(P, 0.1)) + "s";
      const yLow = YT + sPx;
      g("l-dim").setAttribute("y1", yLow);
      g("l-ldim").textContent = "garde au sol " + fmt(30 - s) + " m";
      g("l-ldim").setAttribute("y", (yLow + YG) / 2 + 4);

      // lectures
      const temp = 25 + 50 * P * P;
      g("l-p").textContent = fmt(P, 2) + " pu";
      g("l-i").textContent = Math.round(P * 100) + " %";
      g("l-t").textContent = (temp > 120 ? "> 120 °C" : Math.round(temp) + " °C") + " · flèche " + fmt(s) + " m";

      // explication
      const base = X < 1
        ? "Ligne courte : c'est la tenue thermique qui plafonne le transit, bien avant que δ n'atteigne 90°."
        : "Ligne longue : c'est la stabilité qui plafonne le transit. Même à 90°, la puissance maximale reste sous la limite thermique.";
      let etat;
      if (deg >= 90) etat = "Au-delà de 90°, la puissance transmise diminue quand l'angle augmente : c'est la perte de stabilité statique.";
      else if (P > 1) etat = "Le courant dépasse le nominal : le conducteur dépasse 75 °C, se dilate et sa flèche augmente. En exploitation, il faudrait réduire le transit.";
      else etat = "La ligne reste dans ses limites : à mesure que δ croît, la puissance, le courant et la flèche augmentent.";
      g("l-note").textContent = etat + " " + base;
    };

    range.addEventListener("input", update);
    $$(".ligne-ctrl button", sec).forEach((b) => b.addEventListener("click", () => {
      X = Number(b.dataset.x);
      $$(".ligne-ctrl button", sec).forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      curveD(); update();
    }));
    curveD(); update();
  }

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

  $$(".ph img").forEach((img) => {
    const ok = () => img.parentNode.classList.add("ok");
    if (img.complete) { img.naturalWidth ? ok() : img.remove(); }
    else {
      img.addEventListener("load", ok);
      img.addEventListener("error", () => img.remove());
    }
  });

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
