// Un même ensemble de points passe de la sphère aux trois silhouettes.
(() => {
  const globe = document.querySelector(".globe");
  const pins = Array.from(globe.querySelectorAll(".pin"));
  const en = document.documentElement.lang === "en";
  const labels = en
    ? ["Eiffel Tower", "25 de Abril Bridge", "Chinese pavilion"]
    : ["Tour Eiffel", "Pont du 25-Avril", "Pavillon chinois"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.setAttribute("aria-hidden", "true");
  const trigger = document.createElement("button");
  trigger.className = "souvenir";
  trigger.type = "button";
  const caption = document.createElement("span");
  caption.className = "souvenir-caption";
  caption.setAttribute("aria-live", "polite");
  globe.append(canvas, caption, trigger);

  // Chaque dessin est construit dans un repère local de 1000 unités.
  function tower() {
    let d =
      "M500 208V267 M478 273H522V291H478Z M488 264H512V273H488Z M500 293V475 M437 478H563V493H437Z M386 575H614V595H386Z M361 705Q500 502 639 705 M355 720H645";
    for (const sign of [-1, 1]) {
      const x = (n) => 500 + n * sign;
      const levels = [
        [12, 6, 291],
        [17, 8, 355],
        [27, 11, 410],
        [48, 18, 478],
        [55, 22, 493],
        [94, 48, 575],
        [102, 57, 595],
        [133, 83, 651],
        [176, 116, 705],
      ];
      for (let i = 1; i < levels.length; i++) {
        const [a, b, y] = levels[i - 1],
          [c, e, z] = levels[i];
        d +=
          " M" +
          x(a) +
          " " +
          y +
          " L" +
          x(c) +
          " " +
          z +
          " H" +
          x(e) +
          " L" +
          x(b) +
          " " +
          y +
          " Z M" +
          x(a) +
          " " +
          y +
          " L" +
          x(e) +
          " " +
          z +
          " M" +
          x(b) +
          " " +
          y +
          " L" +
          x(c) +
          " " +
          z;
      }
      d += " M" + x(111) + " 706H" + x(181) + "V717H" + x(111) + "Z";
    }
    return d;
  }
  function bridge() {
    let d =
      "M185 545H815 M192 563H808 M189 542Q284 472 330 325 Q500 670 670 325 Q716 472 811 542 M207 640H793";
    for (const x of [330, 670]) {
      d += " M" + (x - 12) + " 630V322H" + (x + 12) + "V630Z";
      for (let y = 330; y < 610; y += 50)
        d += " M" + (x - 12) + " " + y + " l24 50h-24l24 -50z";
    }
    for (let x = 210; x <= 790; x += 15) {
      const delta = Math.abs(x - 500);
      const y =
        delta < 170
          ? 497.5 - 172.5 * (delta / 170) ** 2
          : 325 + 217 * ((delta - 170) / 141) ** 0.72;
      d += " M" + x + " 545V" + y;
    }
    for (let x = 200; x < 800; x += 24) d += " M" + x + " 545l12 18 12 -18";
    for (let i = 0; i < 35; i++)
      d +=
        " M" +
        (265 + ((i * 113) % 442)) +
        " " +
        (650 + (i % 7) * 8) +
        "h" +
        (12 + (i % 5) * 7);
    return d;
  }
  function pavilion() {
    let d =
      "M500 237V290 M492 266H508 M485 277H515 M290 685H710V698H290Z M270 710H730";
    for (const [w, y] of [
      [135, 378],
      [186, 493],
      [235, 610],
    ]) {
      d +=
        " M" +
        (500 - w) +
        " " +
        (y - 20) +
        " Q500 " +
        (y + 32) +
        " " +
        (500 + w) +
        " " +
        (y - 20) +
        " L" +
        (500 + w - 35) +
        " " +
        (y + 16) +
        " H" +
        (500 - w + 35) +
        "Z";
      for (const side of [-1, 1]) {
        const edge = 500 + w * side;
        d +=
          " M500 " +
          (y - 94) +
          " Q" +
          (500 + w * 0.68 * side) +
          " " +
          (y - 5) +
          " " +
          edge +
          " " +
          (y - 20);
        for (let n = 1; n < 8; n++)
          d +=
            " M" +
            (500 + side * n * 3) +
            " " +
            (y - 84) +
            " Q" +
            (500 + (side * n * w) / 12) +
            " " +
            (y - 18) +
            " " +
            (500 + (side * n * w) / 9) +
            " " +
            (y + 5 - n * n * 0.31);
        for (const x of [w * 0.23, w * 0.51, w * 0.64])
          d += " M" + (500 + side * x) + " " + (y + 16) + "v58h7v-58";
      }
      d += " M" + (500 - w * 0.75) + " " + (y + 62) + "h" + w * 1.5;
    }
    return d;
  }
  // Échantillonnage uniforme le long des tracés, calculé une seule fois.
  const count = 1850;
  const shapes = [];
  function shape(i) {
    if (i === -1) return home;
    if (!shapes[i]) {
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute("d", [tower, bridge, pavilion][i]());
      const length = path.getTotalLength();
      shapes[i] = Array.from({ length: count }, (_, k) => {
        const p = path.getPointAtLength((k * length) / count);
        return [p.x, p.y];
      });
    }
    return shapes[i];
  }
  const home = Array.from({ length: count }, (_, k) => {
    const r = 380 * Math.sqrt(((k * 137) % count) / count),
      a = k * 2.39996;
    return [500 + r * Math.cos(a), 500 + r * Math.sin(a)];
  });
  let current = home.map((p) => p.slice()),
    active = -1,
    frame = 0,
    opacity = 0,
    chosen = -1,
    hover = -1,
    focus = -1;
  function size() {
    canvas.width = canvas.height = Math.min(
      1600,
      Math.round(globe.clientWidth * devicePixelRatio),
    );
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.width / 1000, 0, 0);
    if (opacity) draw();
  }
  function draw() {
    ctx.clearRect(0, 0, 1000, 1000);
    ctx.globalAlpha = opacity;
    for (let k = 0; k < count; k++) {
      const [x, y] = current[k],
        radius = k % 5 === 0 ? 2.45 : 1.55;
      ctx.fillStyle = k % 3 === 0 ? "#fff1c8" : "#efbd6e";
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  function update() {
    const target = hover >= 0 ? hover : focus >= 0 ? focus : chosen;
    trigger.textContent =
      chosen < 0
        ? en
          ? "✧  Explore places"
          : "✧  Explorer les lieux"
        : chosen === 2
          ? en
            ? "↺  Back to globe"
            : "↺  Retour au globe"
          : en
            ? "Next  →"
            : "Suivant  →";
    if (target === active) return;
    active = target;
    cancelAnimationFrame(frame);
    const start = performance.now(),
      from = current.map((p) => p.slice()),
      to = shape(target),
      initial = opacity;
    globe.classList.toggle("revealed", target >= 0);
    caption.textContent =
      target < 0
        ? ""
        : pins[target].textContent.trim() + "  /  " + labels[target];
    pins.forEach((pin, n) => pin.classList.toggle("selected", n === target));
    function animate(now) {
      const t = reduce.matches
        ? 1
        : Math.min(1, (now - start) / (target < 0 ? 620 : 950));
      opacity = initial + ((target < 0 ? 0 : 1) - initial) * t;
      for (let k = 0; k < count; k++) {
        const u = Math.max(0, Math.min(1, t * 1.25 - (k % 31) / 120));
        const v = u * u * (3 - 2 * u),
          arc = 4 * v * (1 - v);
        const dx = to[k][0] - from[k][0],
          dy = to[k][1] - from[k][1];
        current[k][0] = from[k][0] + dx * v - dy * arc * 0.28;
        current[k][1] = from[k][1] + dy * v + dx * arc * 0.28;
      }
      draw();
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  pins.forEach((pin, n) => {
    pin.onpointerenter = (e) => {
      if (e.pointerType === "mouse") {
        hover = n;
        update();
      }
    };
    pin.onpointerleave = () => {
      hover = -1;
      update();
    };
    pin.onfocus = () => {
      if (pin.matches(":focus-visible")) {
        focus = n;
        update();
      }
    };
    pin.onblur = () => {
      focus = -1;
      update();
    };
  });
  trigger.onclick = () => {
    chosen = chosen === 2 ? -1 : chosen + 1;
    update();
  };
  globe.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      chosen = focus = hover = -1;
      update();
    }
  });
  new ResizeObserver(size).observe(globe);
  size();
  update();
})();

