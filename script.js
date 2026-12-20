"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const lang = Number(document.documentElement.lang === "en");
const tr = (fr, en) => (lang ? en : fr);
let active = "home",
  current = 0;
const intro = $(".intro");
try {
  if (!lang && !location.hash && localStorage.language === "en")
    location.replace("en.html");
  if (!location.hash && !localStorage.visited) {
    intro.classList.add("play");
    localStorage.visited = "1";
  }
} catch {}
$(".intro button").onclick = () => (intro.hidden = true);
intro.onanimationend = (e) => {
  if (e.target === intro) intro.hidden = true;
};

// Navigation et fenêtres accessibles au clavier
const menu = $("dialog"),
  recruiter = $("#recruiter");
function show(panel) {
  $("dialog[open]")?.close();
  panel.showModal();
  panel.scrollTop = 0;
}
$(".menu").onclick = () => show(menu);
$(".bottom button").onclick = $(".list button").onclick = () => show(recruiter);
all('dialog .close,dialog a[href^="#"]').forEach(
  (el) => (el.onclick = () => el.closest("dialog").close()),
);
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    show(menu);
  }
});
const sections = all("main section"),
  links = all("nav a,.list a"),
  bar = $(".progress"),
  counter = $(".counter");
function progress() {
  const ratio =
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  active =
    ratio >= 0.99
      ? "contact"
      : sections
          .filter(
            (el) =>
              el.getBoundingClientRect().top <
              innerHeight * (innerWidth <= 740 ? 0.56 : 0.38),
          )
          .pop()?.id || "home";
  bar.style.transform = "scaleX(" + ratio + ")";
  document.body.classList.toggle("scrolled", scrollY > 35);
  counter.hidden = active !== "journey";
  for (const a of links)
    if (a.hash === "#" + active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
}
$(".lang").onclick = (e) => {
  try {
    localStorage.language = tr("en", "fr");
  } catch {}
  e.currentTarget.hash =
    active === "journey" ? "chapter-" + (current + 1) : active;
};

progress();
addEventListener("scroll", progress, { passive: true });
addEventListener("resize", progress);
// Les domaines distinguent les acquis des objectifs de stage.
const nodes = all(".nodes button");
nodes.forEach((b, i) => {
  function select() {
    nodes.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === b)),
    );
    const title = document.createElement("b");
    title.textContent = topics[i][lang];
    $("#data blockquote").replaceChildren(
      title,
      document.createElement("br"),
      topics[i][lang + 2],
    );
  }
  b.onclick = b.onfocus = b.onmouseenter = select;
});
for (const b of all("button[title]")) {
  const icon = b.innerHTML;
  b.onclick = async () => {
    const email = b.previousElementSibling.href.slice(7);
    try {
      await navigator.clipboard.writeText(email);
      b.textContent = tr("Adresse copiée", "Copied");
      setTimeout(() => (b.innerHTML = icon), 2200);
    } catch {
      window.prompt(b.title, email);
    }
  };
}

if (location.origin === "http://127.0.0.1:3190") {
  fetch("/local-status").then(response => response.json()).then(({ jobs }) => {
    if (!jobs) return;
    const en = document.documentElement.lang === "en";
    const action = document.querySelector('.project-links a[href^="demos/jobs"]');
    action.href = "http://127.0.0.1:3191/";
    action.textContent = en ? "Open Job Boarding ↗" : "Ouvrir Job Boarding ↗";
    action.closest(".workItem").querySelector("p").textContent = en
      ? "Original Next.js and MySQL application running locally. Explore job listings, applications and employer accounts."
      : "Application originale Next.js et MySQL en local. Consultez les offres, postulez et explorez l’espace entreprise.";
  }).catch(() => {});
}
