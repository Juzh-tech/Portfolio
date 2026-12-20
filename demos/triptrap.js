"use strict";
const en = new URLSearchParams(location.search).get("lang") === "en";
const t = (fr, english) => (en ? english : fr);
const get = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const start = get("start"),
  pause = get("pause"),
  overlay = get("overlay"),
  message = get("message");
document.documentElement.lang = en ? "en" : "fr";
get("level").textContent = t("Démo web · Niveau 01", "Web demo · Level 01");
message.textContent = t(
  "Atteignez la sortie en haut à droite avant la fin des trois minutes.",
  "Reach the top right exit within three minutes.",
);
get("guide").textContent = t(
  "← → pour avancer · Espace ou ↑ pour sauter · Échap pour la pause. Montez à droite, puis à gauche. Évitez les étoiles et les noix de coco. Ne restez pas sur le sable mouvant.",
  "← → to move · Space or ↑ to jump · Esc to pause. Climb on the right, then the left. Dodge starfish and coconuts. Keep moving on quicksand.",
);
get("jump").textContent = t("↑ Sauter", "↑ Jump");
get("left").ariaLabel = t("Gauche", "Left");
get("right").ariaLabel = t("Droite", "Right");
const sprites = {},
  blocks = [],
  stars = [],
  drops = [];
let spawn, goal;
mapRows.forEach((row, j) =>
  [...row].forEach((tile, i) => {
    const b = { x: i * 32, y: j * 32, tile };
    if ("#q".includes(tile)) blocks.push(b);
    if (tile === "s") stars.push(b);
    if (tile === "c") drops.push({ ...b, origin: b.y });
    if (tile === "P") spawn = b;
    if (tile === "G") goal = b;
  }),
);
const keys = new Set();
let animationFrame;
let player,
  mode = "menu",
  remaining = 180,
  deaths = 0,
  clock = 0,
  last = 0,
  buffer = 0,
  sand = 0;
function reset() {
  player = {
    x: spawn.x + 5,
    y: spawn.y + 2,
    w: 22,
    h: 30,
    vy: 0,
    ground: true,
    facing: 1,
    walk: 0,
  };
  for (const d of drops) {
    d.y = d.origin;
    d.speed = 0;
    d.gone = false;
  }
  buffer = 0;
  sand = 0;
}
function hud() {
  const seconds = Math.ceil(remaining);
  document.querySelector("time").textContent =
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0");
  get("deaths").textContent = t("Essais ", "Attempts ") + (deaths + 1);
}
function stop(state, title, info) {
  cancelAnimationFrame(animationFrame);
  mode = state;
  keys.clear();
  pause.disabled = true;
  overlay.hidden = false;
  document.querySelector("h2").textContent = title;
  message.textContent = info;
  start.textContent =
    state === "paused" ? t("Reprendre", "Resume") : t("Rejouer", "Play again");
}
function freeze() {
  if (mode === "playing")
    stop("paused", "Pause", t("Le chrono est suspendu.", "Timer paused."));
}
start.onclick = () => {
  if (mode !== "paused") {
    reset();
    remaining = 180;
    deaths = 0;
    clock = 0;
  }
  start.blur();
  mode = "playing";
  overlay.hidden = true;
  pause.disabled = false;
  last = performance.now();
  hud();
  animationFrame = requestAnimationFrame(frame);
};
pause.onclick = freeze;
window.addEventListener("blur", freeze);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) freeze();
});
const bindings = {
  ArrowLeft: "left",
  KeyA: "left",
  KeyQ: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyZ: "jump",
};
function press(action) {
  if (mode !== "playing") return;
  keys.add(action);
  if (action === "jump") buffer = 0.12;
}
window.onkeydown = (e) => {
  if (e.code === "Escape") freeze();
  if (mode === "playing" && bindings[e.code]) {
    e.preventDefault();
    if (!e.repeat) press(bindings[e.code]);
  }
};
window.onkeyup = (e) => keys.delete(bindings[e.code]);
for (const action of ["left", "right", "jump"]) {
  const b = get(action);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    press(action);
  };
  b.onlostpointercapture = () => keys.delete(action);
  b.oncontextmenu = (e) => e.preventDefault();
}
function hit(b, pad = 0) {
  const p = player;
  return (
    p.x < b.x + 32 - pad &&
    p.x + p.w > b.x + pad &&
    p.y < b.y + 32 - pad &&
    p.y + p.h > b.y + pad
  );
}
function tick(dt) {
  remaining = Math.max(0, remaining - dt);
  clock += dt;
  if (!remaining) {
    stop(
      "over",
      t("Temps écoulé", "Time up"),
      t("Tentez un autre itinéraire.", "Try another route."),
    );
    return;
  }
  const p = player,
    dx = (Number(keys.has("right")) - Number(keys.has("left"))) * 150 * dt;
  if (dx) {
    p.facing = Math.sign(dx);
    p.walk += dt;
  } else p.walk = 0;
  if (p.ground && buffer > 0) {
    p.vy = -540;
    buffer = 0;
  }
  buffer = Math.max(0, buffer - dt);
  p.x += dx;
  for (const b of blocks) if (hit(b)) p.x = dx > 0 ? b.x - p.w : b.x + 32;
  p.vy += 980 * dt;
  p.y += p.vy * dt;
  p.ground = false;
  let sinking = false;
  for (const b of blocks)
    if (hit(b)) {
      if (p.vy > 0) {
        p.y = b.y - p.h;
        p.ground = true;
        sinking = b.tile === "q";
      } else p.y = b.y + 32;
      p.vy = 0;
    }
  sand = sinking ? sand + dt : 0;
  for (const d of drops) {
    if (d.gone) continue;
    // Anticiper la chute près des marches pour laisser le temps de monter.
    if (
      d.speed === 0 &&
      Math.abs(d.x - p.x) <
        (d.origin === 352 ? 135 : d.origin === 224 ? 98 : 30) &&
      p.y > d.y &&
      p.y - d.y < 147
    )
      d.speed = 30;
    if (d.speed) {
      d.speed += 650 * dt;
      d.y += d.speed * dt;
      if (blocks.some((b) => d.x === b.x && d.y < b.y && d.y + 28 > b.y))
        d.gone = true;
    }
  }
  if (
    sand > 0.45 ||
    stars.some((b) => hit(b, 8)) ||
    drops.some((d) => !d.gone && hit(d, 8))
  ) {
    deaths++;
    reset();
    return;
  }
  if (hit(goal))
    stop(
      "won",
      t("Tahiti terminé !", "Tahiti complete!"),
      t("Temps restant ", "Time left ") + Math.ceil(remaining) + " s",
    );
}
function draw() {
  const tile = (name, b) => ctx.drawImage(sprites[name], b.x, b.y, 32, 32);
  ctx.drawImage(sprites.bg_tahiti, 0, 0, 960, 544);
  for (const b of blocks)
    tile(
      b.tile === "q"
        ? "quicksand"
        : b.x === 0 || b.x === 928
          ? "wall_tahiti"
          : "floor_tahiti",
      b,
    );
  tile("goal_tahiti", goal);
  for (const d of drops) if (!d.gone) tile("coconut", d);
  for (const b of stars) {
    ctx.save();
    ctx.translate(b.x + 16, b.y + 16);
    ctx.rotate(clock * 2);
    ctx.drawImage(sprites.starfish, -14, -14, 28, 28);
    ctx.restore();
  }
  const p = player;
  ctx.save();
  ctx.translate(Math.round(p.x + 11), Math.round(p.y + 30));
  ctx.scale(p.facing, 1);
  ctx.drawImage(
    sprites[
      "player_tahiti_" +
        (!p.ground
          ? "jump_0"
          : p.walk
            ? "walk_" + (Math.floor(p.walk * 12) % 8)
            : "idle_0")
    ],
    -18,
    -36,
    36,
    36,
  );
  ctx.restore();
}
function frame(now) {
  if (mode !== "playing") return;
  let elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  while (elapsed > 0 && mode === "playing") {
    const dt = Math.min(1 / 120, elapsed);
    tick(dt);
    elapsed -= dt;
  }
  draw();
  hud();
  if (mode === "playing") animationFrame = requestAnimationFrame(frame);
}
reset();
hud();
Promise.all(
  [
    "bg_tahiti",
    "floor_tahiti",
    "wall_tahiti",
    "goal_tahiti",
    "quicksand",
    "coconut",
    "starfish",
    "player_tahiti_idle_0",
    "player_tahiti_jump_0",
    ...Array.from({ length: 8 }, (_, n) => "player_tahiti_walk_" + n),
  ].map(async (name) => {
    const img = new Image();
    img.src = "sprites/" + name + ".png";
    await img.decode();
    sprites[name] = img;
  }),
)
  .then(() => {
    draw();
    start.disabled = false;
    start.textContent = t("Jouer", "Play");
  })
  .catch(
    () =>
      (message.textContent = t(
        "Images indisponibles. Rechargez la page.",
        "Images unavailable. Reload the page.",
      )),
  );
