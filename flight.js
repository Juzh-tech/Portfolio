// Le défilement natif pilote une caméra le long de la route.
(() => {
  const stage = $(".airspace"),
    sky = $(".sky"),
    route = $(".itinerary"),
    jet = $(".jet"),
    terrain = $(".terrain");
  const small = matchMedia("(max-width:740px)"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const number = (n) => String(n).padStart(2, "0");
  const label = (i) =>
    tr("Escale ", "Stop ") + number(i + 1) + " / " + number(chapters.length);
  const reader = $("#reader");
  chapters.forEach((c, i) => {
    const id = "chapter-" + (i + 1);
    const el = document.createElement("article");
    el.id = id;
    el.innerHTML = `<div><small>${label(i)} · ${c.place[lang]}</small>
  <h2>${c.title[lang]}</h2><p>${c.text[lang]}</p>
  ${i === chapters.length - 1 ? '<a class="primary" href="#contact">' + c.reflection[lang] + " ↗</a>" : "<blockquote>" + c.reflection[lang] + "</blockquote>"}
  ${c.images.map((src) => '<img alt="' + c.place[lang] + '" loading="lazy" src="' + src + '">').join("")}
  <div class="legs">${i ? '<a href="#chapter-' + i + '">↑ ' + tr("Précédent", "Previous") + "</a>" : ""}
  ${i < chapters.length - 1 ? '<a href="#chapter-' + (i + 2) + '">' + chapters[i + 1].place[lang] + " ↓</a>" : '<a href="#about">' + tr("Profil", "Profile") + " ↓</a>"}</div></div>`;
    reader.append(el);
    const a = document.createElement("a");
    a.href = "#" + id;
    a.textContent = number(i + 1);
    a.title = c.place[lang];
    a.setAttribute("aria-label", label(i) + " · " + c.place[lang]);
    $(".stops").append(a);
  });
  const cards = all("#reader article"),
    links = all(".stops a");
  const step = 335;
  const X = (t) => 400 + 148 * Math.sin(t * 1.83);
  const Y = (t) => 400 - step * t;
  const direction = (t) => Math.atan((148 * 1.83 * Math.cos(t * 1.83)) / step);
  const track = Array.from({ length: 601 }, (_, i) => {
    const t = i / 50 - 2;
    return X(t) + "," + Y(t);
  }).join(" ");
  route.innerHTML =
    '<polyline class="airline" points="' +
    track +
    '"/>' +
    chapters
      .map((c, i) => {
        const t = i + 0.94,
          x = X(t),
          y = Y(t),
          s = x > 400 ? -1 : 1;
        return `<g transform="translate(${x} ${y})"><circle r="30" fill="url(#beacon)"/><circle r="13" fill="none" stroke="#fdd899"/><circle r="5" fill="#fff3cd"/><text x="${s * 26}" y="7" text-anchor="${s < 0 ? "end" : "start"}">${c.place[lang]}</text></g>`;
      })
      .join("");
  const trails = [-1, 1].map(() => {
    const line = document.createElementNS(sky.namespaceURI, "polyline");
    line.setAttribute("class", "wake");
    sky.insertBefore(line, jet);
    return line;
  });
  let anchors = [],
    scheduled = false;
  function measure() {
    const center = small.matches ? innerHeight * 0.69 : innerHeight * 0.52;
    anchors = [
      0,
      ...cards.map(
        (el) =>
          el.getBoundingClientRect().top +
          scrollY +
          el.offsetHeight / 2 -
          center,
      ),
    ];
    draw();
  }
  function draw() {
    scheduled = false;
    let k = anchors.findIndex((a) => a > scrollY);
    if (k < 0) k = anchors.length - 1;
    k = Math.max(1, k);
    const f = Math.min(
      1,
      Math.max(0, (scrollY - anchors[k - 1]) / (anchors[k] - anchors[k - 1])),
    );
    const phase = k - 1 + f;
    const i = Math.max(0, Math.round(phase) - 1);
    current = i;
    stage.classList.toggle("flying", phase > 0.45);
    counter.textContent = label(i);
    links.forEach((link, n) => {
      if (n === i && phase > 0.48) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    if (stage.getBoundingClientRect().bottom < 0) return;
    const p = reduce.matches ? Math.round(phase) : phase;
    const t = Math.max(0, p - 0.34 * Math.min(1, p)),
      scale = 1.2 - 0.66 * Math.min(1, p);
    const a = direction(t),
      x = X(t),
      y = Y(t);
    const dx = (400 - x) * 0.35,
      dy = 400 - y;
    route.setAttribute("transform", "translate(" + dx + " " + dy + ")");
    jet.setAttribute(
      "transform",
      "translate(" +
        (x + dx) +
        " 400) rotate(" +
        (a * 180) / Math.PI +
        ") scale(" +
        scale +
        ")",
    );
    terrain.style.transform =
      "translate3d(" + dx * 0.45 + "px," + (p * 4 - 16) + "%,0)";
    trails.forEach((line, n) => {
      const points = [];
      for (let j = 0; j <= 70; j++) {
        const u = t - j * 0.022,
          b = direction(u),
          offset = (n ? 1 : -1) * (34 * scale + j * 0.14);
        points.push(
          X(u) +
            dx +
            offset * Math.cos(b) +
            "," +
            (Y(u) + dy + offset * Math.sin(b)),
        );
      }
      line.setAttribute("points", points.join(" "));
    });
  }
  function request() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(draw);
    }
  }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", measure);
  reduce.addEventListener("change", draw);
  new ResizeObserver(measure).observe(reader);
  measure();
  document.fonts.ready.then(measure);
  if (/^#chapter-[1-8]$/.test(location.hash))
    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: "instant" });
})();
