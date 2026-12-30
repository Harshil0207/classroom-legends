import { instructions } from "./instructions.js";
import { touch, FrameBudget } from "./mobile.js";
import { resetEffects } from "./feedback.js";
import { crest } from "./crest.js";
import {
  ui,
  canvas,
  cam,
  scene,
  renderer,
  T,
  profile as p,
  save,
  sound,
  clear,
  Game,
  Context,
  clamp,
} from "./core.js";
import { names, tags, menu } from "./menu.js";
import { points } from "./rules.js";
const games = [
  () => import("./back.js"),
  () => import("./erasers.js"),
  () => import("./notebook.js"),
  () => import("./football.js"),
  () => import("./book.js"),
  () => import("./flight.js"),
  () => import("./hand.js"),
];
const modes = [
  "Classic|Time attack|Trick shot",
  "Duel|3 players|4 players|Teams|Survival|Best of three",
  "Classic|Limited ink|Hidden",
  "Arcade|Classic|Penalty|Best of three",
  "Quick match|Chase|Last over|Endless",
  "Distance|Rings|Time trial|Endless",
  "Quick match|Last ball",
];
const levels = [
  "Classroom|Science lab|Library|Canteen|Exam hall",
  "Clean|Messy|Notebook|Geometry|Narrow|Double",
];

const badges = [
  "First Day at School",
  "Backbench Hero",
  "Desk Dominator",
  "Ink Commander",
  "Golden Striker",
  "Bookworm",
  "Paper Pilot",
  "Cricket Legend",
  "All-Rounder",
  "Classroom Legend",
];
let game: Game,
  idx = -1,
  paused = false,
  playing = false,
  config: any = {},
  token = 0,
  pid = -1,
  run = false,
  budget = new FrameBudget(),
  loading = false;
const buttonNames = {
  close: "Close",
  home: "Return to classroom",
  pause: "Pause",
  restart: "Restart",
  audio: "Toggle sound",
  settings: "Settings",
  full: "Toggle fullscreen",
  list: "Game list",
  ach: "Achievements",
};
const $ = (id: string) => document.getElementById(id),
  btn = (id, label, cls = "") =>
    "<button " +
    (buttonNames[id] ? 'aria-label="' + buttonNames[id] + '" ' : "") +
    'id="' +
    id +
    '" class="' +
    cls +
    '">' +
    label +
    "</button>",
  on = (id, fn) => {
    if ($(id)) $(id).onclick = fn;
  };
const icons = {
  gear: '<circle cx="12" cy="12" r="4"/><path d="M10 2h4l1 3 3 1 3 0 1 4-2 2 1 4-3 3-3-1-2 4H9l-1-4-4 1-2-4 2-3-2-3 2-4 4 1z"/>',
  sound: '<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l6-5v16l-6-5H3zM16 9l6 6m0-6-6 6"/>',
  full: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  home: '<path d="M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7"/>',
  cup: '<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v6m-5 0h10"/>',
  shuffle:
    '<path d="M2 6h4q3 0 6 6t6 6h4l-4-4m4 4-4 4M2 18h4l3-3m5-7 3-2h5l-4-4m4 4-4 4"/>',
  award:
    '<circle cx="12" cy="9" r="7"/><path d="M8 15L6 22l6-3 6 3-2-7M12 6v6m-3-3h6"/>',
};
const icon = (k) =>
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-label="' +
  k +
  '">' +
  icons[k] +
  "</svg>";
function audio() {
  p.mute = !p.mute;
  save();
  sound(560);
  if ($("audio")) $("audio").innerHTML = icon(p.mute ? "mute" : "sound");
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen?.();
  } catch {
    if ($("full")) $("full").hidden = true;
  }
}
function cancel() {
  hudTouches.clear();
  if (pid >= 0 && canvas.hasPointerCapture(pid))
    canvas.releasePointerCapture(pid);
  pid = -1;
  queuedAim = null;
  game?.cancel?.();
}
function dispose() {
  resetEffects();
  cancel();
  game?.dispose?.();
  game = null;
  clear();
  token++;
}
function modal(title, content, actions, back?: () => void) {
  cancel();
  paused = true;
  $("shade")?.remove();
  let el = document.createElement("div");
  el.id = "shade";
  el.innerHTML =
    "<section>" +
    (back ? btn("close", "×") : "") +
    "<h2>" +
    title +
    "</h2>" +
    content +
    "<footer></footer></section>";
  ui.append(el);
  let foot = el.querySelector("footer");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", title);
  el.setAttribute("aria-modal", "true");
  ui.querySelectorAll("header,nav,.label,#bottom").forEach(
    (node: HTMLElement) => (node.inert = true),
  );
  Object.entries(actions).forEach(([label, fn], i) => {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn as any;
    if (!i) b.className = "gold";
    foot.append(b);
  });
  on("close", back);
  (foot.firstChild as HTMLElement)?.focus({ preventScroll: true });
}
function resume() {
  wake();
  $("shade")?.remove();
  ui.querySelectorAll("[inert]").forEach(
    (node: HTMLElement) => (node.inert = false),
  );
  paused = false;
}
function home(enter = false) {
  dispose();
  delete ui.dataset.chosen;
  idx = -1;
  paused = playing = run = loading = false;

  ui.innerHTML =
    '<header><button id="profile"><span class="avatar">' +
    (p.skin ? "★" : "✎") +
    '</span><span><span id="nick"></span>Level ' +
    (1 + Math.floor(p.xp / 250)) +
    "<br><b>★ " +
    p.stars +
    "</b></span></button><div>" +
    btn("audio", icon(p.mute ? "mute" : "sound")) +
    btn("settings", icon("gear")) +
    (document.fullscreenEnabled ? btn("full", icon("full")) : "") +
    "</div></header>" +
    crest +
    (p.tutorial
      ? '<div id="deskCue">' +
        (touch ? "Tap" : "Click") +
        " an object to play <span>↘</span></div>"
      : "") +
    names
      .map(
        (s, i) =>
          '<button class="label"><b>' + (i + 1) + "</b> " + s + "</button>",
      )
      .join("") +
    '<nav><strong id="tip">Pick a game</strong>' +
    btn("list", "☰ <span>Games</span>") +
    btn("surprise", icon("shuffle") + " Surprise Me") +
    btn("tour", icon("cup") + " <span>Classroom </span>Tournament", "gold") +
    btn("ach", icon("award") + "<span>Achievements</span>") +
    "</nav>";
  game = menu(intro, enter);
  resize();
  on("audio", audio);
  on("settings", () => settings(resume));
  on("full", full);
  on("surprise", () => intro(Math.floor(Math.random() * 7)));
  on("tour", tournament);
  on("list", () =>
    modal(
      "Select a game",
      "",
      Object.fromEntries(names.map((s, i) => [s, () => intro(i)])),
      resume,
    ),
  );
  $("profile").title = p.name;
  if (p.name !== "Student") $("nick").textContent = p.name.slice(0, 10) + " • ";
  on("profile", () => {
    modal(
      "Report card",
      '<input id="nickname" maxlength="18" aria-label="Nickname"><p>' +
        p.xp +
        " XP • " +
        p.plays +
        " played • " +
        p.wins +
        " won<br>Tournament best " +
        p.record +
        "/700</p>" +
        names
          .map((n, i) => "<div>" + n + " ‒ " + (p.best[i] || 0) + "</div>")
          .join(""),
      {
        Save: () => {
          p.name =
            ($("nickname") as HTMLInputElement).value.trim() || "Student";
          save();
          home();
        },
      },
      resume,
    );
    ($("nickname") as HTMLInputElement).value = p.name;
  });
  on("ach", () =>
    modal(
      "Achievements",
      badges
        .map((b, i) => "<div>" + (p.badges[i] ? "★ " : "☆ ") + b + "</div>")
        .join("") +
        "<p>" +
        (p.stars >= 5
          ? "Festival colours unlocked in Settings"
          : "Earn 5 stars for festival colours") +
        "</p>",
      { Done: resume },
      resume,
    ),
  );
}
function field(k, label, values) {
  return (
    "<label>" +
    label +
    '<select id="' +
    k +
    '">' +
    values
      .split("|")
      .map((v) => "<option>" + v + "</option>")
      .join("") +
    "</select></label>"
  );
}
function check(k, label) {
  return "<label>" + label + '<input type="checkbox" id="' + k + '"></label>';
}
function settings(back) {
  let sliders = ["volume", "fx", "ambient", "sensitivity"],
    flags = [
      "motion",
      "particles",
      "contrast",
      "tutorial",
      "vibrate",
      ...(p.stars >= 5 ? ["skin"] : []),
    ];
  modal(
    "Settings",
    field("quality", "Graphics", "Auto|Low|Medium|High") +
      sliders
        .map(
          (k, i) =>
            "<label>" +
            ["Master", "Effects", "Ambience", "Steering sensitivity"][i] +
            '<input type="range" id="' +
            k +
            '" min="' +
            (i === 3 ? 30 : 0) +
            '" max="' +
            (i === 3 ? 180 : 100) +
            '"></label>',
        )
        .join("") +
      flags
        .map((k, i) =>
          check(
            k,
            [
              "Reduced motion",
              "Fewer particles",
              "High contrast",
              "Show instructions",
              "Vibration",
              "Festival colours",
            ][i],
          ),
        )
        .join(""),
    {
      Done: () => {
        if (idx === -1) home();
        else back();
      },
      "Reset progress": () =>
        modal("Erase all records?", "This also clears the tournament save.", {
          Cancel: () => settings(back),
          Erase: () => {
            try {
              localStorage.removeItem("legends");
            } catch {}
            location.reload();
          },
        }),
    },
    back,
  );
  for (let k of ["quality", ...sliders, ...flags]) {
    let a = $(k) as HTMLInputElement;
    if (flags.includes(k)) a.checked = p[k];
    else a.value = p[k];
    a.oninput = () => {
      p[k] = flags.includes(k)
        ? a.checked
        : k === "quality"
          ? a.value
          : +a.value;
      save();
      resize();
      sound(0);
    };
  }
}
function intro(i) {
  sound(270 + 75 * i, 0.22, [0, 2, 4, 5].includes(i));
  if (idx === -1 && !p.motion) ui.dataset.chosen = String(i);
  idx = i;
  let local = run ? p.tour.local : false,
    cr = i === 4 || i === 6;
  const firstMode = modes[i].split("|")[0];
  modal(
    names[i],
    "<b>" +
      tags[i] +
      "</b>" +
      (p.tutorial
        ? '<p id="how">' + instructions(i, firstMode, run, local) + "</p>"
        : "") +
      (run
        ? standings() +
          "<p>" +
          [
            "Three throws each",
            "Ten flicks • nearest centre breaks ties",
            "Two tanks • ten strikes",
            "First goal or ten flicks",
            "Three balls each",
            "48 metre sprint",
            "Three balls each",
          ][i] +
          "</p>"
        : field("mode", "Mode", modes[i]) +
          field("opponent", "Players", "Solo|Two players") +
          ([1, 2, 3, 6].includes(i)
            ? field("ai", "Opponent", "Medium|Easy|Hard")
            : "") +
          (levels[i] ? field("level", "Arena", levels[i]) : "") +
          (i === 1
            ? field("piece", "Eraser", "Classic|Heavy|Tiny|Round|Long|Worn")
            : "") +
          (cr
            ? field("overs", "Overs", "1|3|5|10|Custom") +
              '<label id="customRow">Custom overs<input type="number" id="custom" value="2" min="1" max="50"></label>' +
              field("wickets", "Wickets", "2|1|3|4|5|6|7|8|9|10") +
              check("skip", "Skip animation") +
              (i === 4
                ? field("eight", "Page ending in 8", "8|1|2|4|6|0")
                : check("zero", "Allow zero"))
            : "") +
          (i === 5
            ? field("paper", "Plane", "White|Ruled|Sky blue|Coral") +
              check("assist", "Assisted steering")
            : "") +
          "<p>Personal best • " +
          (p.best[i] || 0) +
          "</p>"),
    {
      Play: () => {
        let options: any = { overs: 1, wickets: 2, eight: 8 };
        ui.querySelectorAll<HTMLInputElement>(
          "section input,section select",
        ).forEach(
          (a) => (options[a.id] = a.type === "checkbox" ? a.checked : a.value),
        );
        if (options.overs === "Custom")
          options.overs = clamp(Math.floor(Number(options.custom) || 1), 1, 50);
        let mode = options.mode || modes[i].split("|")[0];
        config = {
          mode,
          options,
          ai: options.ai || "Medium",
          level: options.level || levels[i]?.split("|")[0],
          local: run
            ? local
            : /^[34] players/.test(mode) ||
              (options.opponent === "Two players" &&
                !["Survival", "Chase", "Last over"].includes(mode) &&
                !(idx === 4 && mode === "Endless")),
          short: run,
        };
        start();
      },
    },
    () => home(),
  );
  if (!run) {
    let mode = $("mode") as HTMLSelectElement,
      opp = $("opponent") as HTMLSelectElement;
    function adapt() {
      let m = mode.value,
        forced =
          (["Survival", "Last over", "Chase", "Endless"].includes(m) &&
            i !== 5) ||
          /^[34] players/.test(m);
      opp.parentElement.hidden = forced;
      opp.parentElement.style.display = forced ? "none" : "flex";
      if ($("ai"))
        $("ai").parentElement.style.display =
          (opp.value === "Two players" && !forced) || /^[34] players/.test(m)
            ? "none"
            : "flex";
      if ($("overs"))
        $("overs").parentElement.style.display = [
          "Endless",
          "Last ball",
          "Last over",
        ].includes(m)
          ? "none"
          : "flex";
    }
    function changed() {
      adapt();
      if ($("how"))
        $("how").textContent = instructions(
          i,
          mode.value,
          false,
          opp.value === "Two players" && !opp.parentElement.hidden,
        );
      if ($("customRow"))
        $("customRow").style.display =
          ($("overs") as HTMLSelectElement).value === "Custom" &&
          $("overs").parentElement.style.display !== "none"
            ? "flex"
            : "none";
    }
    mode.onchange = opp.onchange = changed;
    if ($("overs")) $("overs").onchange = changed;
    changed();
  }
}
function badge(i) {
  p.badges[i] = true;
}
function standings() {
  let t = p.tour;
  return (
    "<p>" +
    t.history.length +
    " / 7 complete • " +
    (t.local ? "P1 " + t.a + " vs P2 " + t.b : t.a + " / 700 points") +
    "</p>" +
    t.history
      .map(
        ([a, b], i) =>
          "<div>" +
          names[i] +
          "   " +
          a +
          (t.local ? " : " + b : "") +
          "</div>",
      )
      .join("")
  );
}
function tournament() {
  function begin(local) {
    p.tour = { local, a: 0, b: 0, history: [] };
    save();
    next();
  }
  function next() {
    run = true;
    intro(p.tour.history.length);
  }
  if (p.tour)
    modal(
      "Classroom Tournament",
      standings(),
      {
        Resume: next,
        "Start over": () =>
          modal("Clear this run?", "", {
            Cancel: tournament,
            Clear: () => {
              delete p.tour;
              save();
              tournament();
            },
          }),
      },
      resume,
    );
  else
    modal(
      "Classroom Tournament",
      "<p>Seven short rounds. Up to 100 points each. Your place is saved after every game.</p>",
      { Solo: () => begin(false), "Two players": () => begin(true) },
      resume,
    );
}
function ceremony() {
  let t = p.tour,
    n = Math.max(t.a, t.local ? t.b : 0),
    rank = [
      "New Student",
      "Class Regular",
      "Playground Star",
      "Class Champion",
      "School Champion",
      "Classroom Legend",
    ][[140, 280, 420, 560, 650].filter((a) => n >= a).length];
  if (t.a >= 650) badge(9);
  p.record = Math.max(p.record, t.a);
  modal(
    rank,
    (t.local
      ? "<h3>" +
        (t.a === t.b ? "Draw" : t.a > t.b ? "P1 wins" : "P2 wins") +
        "</h3>"
      : "") +
      '<div class="trophy">' +
      icon("cup") +
      "</div><b>CLASS VII-B • " +
      (n >= 560 ? "GOLD" : n >= 280 ? "SILVER" : "BRONZE") +
      "</b>" +
      standings(),
    { "Back to classroom": () => home() },
  );
  delete p.tour;
  save();
  sound(720, 0.7);
  confetti();
}
function confetti() {
  if (p.motion || p.particles) return;
  for (let i = 0; i < 42; i++) {
    let a = document.createElement("i");
    a.className = "confetti";
    a.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;background:" +
      ["#ffc52a", "#db4934", "#79cfee"][i % 3] +
      ";animation-delay:" +
      Math.random() +
      "s";
    $("shade").append(a);
  }
}
function end(title, a, b, win, max) {
  if (!playing) return;
  playing = false;
  a = Math.max(0, a);
  b = Math.max(0, b);
  let stars = win === 0 ? 3 : win < 0 ? 2 : 1;
  p.plays++;
  p.wins += +(win === 0);
  p.stars += stars;
  p.xp += stars * 28;
  p.best[idx] = Math.max(p.best[idx] || 0, a);
  badge(0);
  if (Object.keys(p.best).length >= 7) badge(8);
  let msg =
    "<p>" +
    names[idx] +
    " • " +
    a +
    (idx === 1 && /^[34] players/.test(config.mode)
      ? " pts for P1"
      : idx === 4 && config.mode === "Endless"
        ? " runs"
        : config.local || [1, 2, 3, 4, 6].includes(idx)
          ? " : " + b
          : "") +
    "<br>Personal best " +
    p.best[idx] +
    " • +" +
    stars * 28 +
    " XP</p><h3>" +
    "★".repeat(stars) +
    "</h3>";
  if (run) {
    let t = p.tour,
      aa = points(a, max),
      bb = points(b, max);
    t.a += aa;
    t.b += bb;
    t.history.push([aa, bb]);
    msg += standings();
  }
  save();
  sound(win === 0 ? 855 : 221, 0.42);
  if (p.vibrate) navigator.vibrate?.(60);
  modal(
    title,
    msg,
    run
      ? {
          [idx === 6 ? "Ceremony" : "Next round"]: () =>
            idx === 6 ? ceremony() : intro(idx + 1),
          ...(idx === 6 ? {} : { "Save & exit": () => home() }),
        }
      : {
          "Play again": start,
          "Next game": () => intro((idx + 1) % 7),
          "Back to classroom": () => home(),
        },
  );
  if (win === 0) confetti();
}
async function start() {
  delete ui.dataset.chosen;
  dispose();
  let id = token;
  paused = loading = true;
  playing = false;
  ui.innerHTML = '<div id="loading">Getting ready…</div>';
  let mod;
  try {
    [mod] = await Promise.all([
      games[idx](),
      ...([0, 1, 3, 5].includes(idx)
        ? [import("./physics.js").then((p) => p.init())]
        : []),
    ]);
  } catch {
    if (id !== token) return;
    loading = false;
    modal(
      "Could not load game",
      "Check your connection. If the game was updated, reload the classroom.",
      {
        Retry: start,
        "Reload classroom": () => location.reload(),
        "Back to classroom": () => home(),
      },
    );
    return;
  }
  if (id !== token) return;
  ui.innerHTML =
    "<header>" +
    btn("home", icon("home")) +
    '<div id="score" role="status"></div><div>' +
    btn("audio", icon(p.mute ? "mute" : "sound")) +
    btn("restart", "↻") +
    btn("pause", "Ⅱ") +
    '</div></header><div id="bottom"><div id="hint"></div><div id="buttons"></div></div>';
  on("home", () => confirmExit(false));
  on("restart", () => confirmExit(true));
  on("pause", pause);
  on("audio", audio);
  let ctx: Context = {
    ...config,
    hud(s, t = "") {
      if ($("score").textContent !== s) {
        $("score").textContent = s;
        if (!p.motion && [1, 2, 3, 4, 6].includes(idx))
          $("score").animate(
            [{ filter: "brightness(1.8)" }, { filter: "none" }],
            { duration: 300 },
          );
      }
      if ($("hint").textContent !== t) $("hint").textContent = t;
    },
    buttons(items) {
      let a = $("buttons");
      a.replaceChildren();
      for (let [k, f] of Object.entries(items)) {
        let b = document.createElement("button");
        b.textContent = k;
        if (idx === 6 && /^[0-6]$/.test(k)) {
          b.dataset.gesture = k;
          b.setAttribute(
            "aria-label",
            k === "6"
              ? "6, thumb up"
              : k === "0"
                ? "0, defend"
                : k + " fingers",
          );
        }
        if (idx === 5 && k === "Boost") {
          b.dataset.press = "1";
          b.onpointerdown = (e) => {
            if (e.pointerType === "touch") f();
          };
        }
        b.onclick = () => {
          b.blur();
          f();
        };
        a.append(b);
      }
    },
    end,
    badge,
  };
  try {
    game = mod.default(ctx);
  } catch (error) {
    console.error(error);
    loading = false;
    modal("Could not start game", "Retry or return to the desk.", {
      Retry: start,
      "Back to classroom": () => home(),
    });
    return;
  }
  playing = true;
  loading = paused = false;
  resize();
  if (!p.motion)
    canvas.animate(
      [
        { opacity: 0.3, transform: "scale(1.04)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320 },
    );
  if (document.hidden) pause();
}
function confirmExit(restart) {
  if (!playing) return;
  modal(
    restart ? "Restart round?" : "Leave match?",
    run ? "Completed rounds will stay saved." : "Current scores will be lost.",
    {
      Resume: resume,
      [restart ? "Restart" : "Leave"]: () => (restart ? start() : home()),
    },
    resume,
  );
}
function pause() {
  if (!playing) return;
  modal(
    "Recess",
    names[idx],
    {
      Resume: resume,
      Restart: () => confirmExit(true),
      "How to play": () =>
        modal(
          names[idx],
          instructions(idx, config.mode, config.short, config.local),
          { Back: pause },
        ),
      Settings: () => settings(pause),
      "Return to classroom": () => confirmExit(false),
    },
    resume,
  );
}
function resolution() {
  renderer.setDrawingBufferSize(
    innerWidth,
    innerHeight,
    budget.ratio(p.quality),
  );
  renderer.shadowMap.enabled =
    p.quality !== "Low" && (p.quality !== "Auto" || budget.level >= 2);
}
function resize() {
  cancel();
  wake();
  budget.reset();
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  resolution();
  renderer.shadowMap.type = T.PCFShadowMap;
  document.body.classList.toggle("contrast", !!p.contrast);
  document.body.classList.toggle("minimal", !!p.motion);
  game?.resize();
}
window.onresize = resize;
window.visualViewport?.addEventListener("resize", () => {
  if (
    window.visualViewport.scale === 1 &&
    cam.aspect !== innerWidth / innerHeight
  )
    resize();
});
let queuedAim: { x: number; y: number } | null = null;
let gestureWidth = 0,
  gestureHeight = 0;
let originX = 0,
  originY = 0,
  swiped = false;
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (paused || pid !== -1) return;
  gestureWidth = innerWidth;
  gestureHeight = innerHeight;
  originX = e.clientX;
  originY = e.clientY;
  swiped = false;
  pid = e.pointerId;
  canvas.setPointerCapture(pid);
  game?.down?.(e.clientX, e.clientY);
};
canvas.onpointermove = (e) => {
  if (
    e.pointerId === pid &&
    idx === -1 &&
    Math.hypot(e.clientX - originX, e.clientY - originY) > 16
  )
    swiped = true;
  if (!paused && (pid === e.pointerId || (pid === -1 && idx === -1))) {
    if (idx === 2 && e.pointerType === "touch")
      queuedAim = { x: e.clientX, y: e.clientY };
    else game?.move?.(e.clientX, e.clientY);
  }
};
canvas.onpointerup = (e) => {
  if (pid === e.pointerId && !paused) {
    if (innerWidth !== gestureWidth || innerHeight !== gestureHeight) {
      cancel();
      return;
    }
    pid = -1;
    queuedAim = null;
    if (
      idx === -1 &&
      (swiped || Math.hypot(e.clientX - originX, e.clientY - originY) > 16)
    ) {
      cancel();
      return;
    }
    game?.up?.(e.clientX, e.clientY);
  }
};
canvas.onlostpointercapture = (e) => {
  if (pid === e.pointerId) cancel();
};
canvas.onpointercancel = (e) => {
  if (e.pointerId === pid) cancel();
};
document.addEventListener(
  "pointerdown",
  (e) => {
    if (
      pid !== -1 &&
      pid !== e.pointerId &&
      !(idx === 5 && (e.target as Element).closest("#buttons button"))
    ) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    sound(411, 0.065);
  },
  true,
);
// Mobile browsers may omit a compatibility click after a swipe or during two-thumb play.
// Own taps on stationary HUD controls only. Leave scrolling dialogs and keyboard activation native.
const hudTouches = new Map<
  number,
  { button: HTMLButtonElement; x: number; y: number }
>();
ui.addEventListener(
  "touchstart",
  (e) => {
    for (const finger of Array.from(e.changedTouches)) {
      const button = (finger.target as Element).closest<HTMLButtonElement>(
        "header button,nav button,.label,#buttons button",
      );
      if (
        !button ||
        (e.touches.length > 1 && !(idx === 5 && button.closest("#buttons")))
      )
        continue;
      hudTouches.set(finger.identifier, {
        button,
        x: finger.clientX,
        y: finger.clientY,
      });
    }
  },
  { passive: true },
);
ui.addEventListener(
  "touchend",
  (e) => {
    for (const finger of Array.from(e.changedTouches)) {
      const tap = hudTouches.get(finger.identifier);
      if (!tap) continue;
      hudTouches.delete(finger.identifier);
      if (!e.cancelable) continue;
      e.preventDefault();
      if (
        !tap.button.dataset.press &&
        tap.button.isConnected &&
        !tap.button.closest("[inert]") &&
        Math.hypot(tap.x - finger.clientX, tap.y - finger.clientY) < 16
      )
        tap.button.click();
    }
  },
  { passive: false },
);
ui.addEventListener("touchcancel", () => hudTouches.clear());
document.onkeydown = (e) => {
  if (
    e.repeat ||
    ["INPUT", "SELECT"].includes((e.target as HTMLElement).tagName)
  )
    return;
  if (e.key === "Escape") {
    if (paused) {
      if ($("close")) $("close").click();
      else if (playing) resume();
    } else pause();
    return;
  }
  if (idx === -1 && !paused && e.key.startsWith("Arrow")) {
    let buttons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(".label"),
    );
    let d = cam.aspect < 0.91 ? 2 : 4;
    let shift =
      { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -d, ArrowDown: d }[e.key] || 0;
    let current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[current < 0 ? 0 : (current + shift + 7) % 7].focus();
    e.preventDefault();
    return;
  }
  if (e.key === "m") audio();
  if (e.key === "f") full();
  if (!paused) {
    if (e.key === "r") {
      confirmExit(true);
      return;
    }
    if (e.key === " " && e.target instanceof HTMLButtonElement) return;
    if (e.key === " " && playing) e.preventDefault();
    game?.key?.(e.key, true);
  }
};
document.onkeyup = (e) => game?.key?.(e.key, false);
window.onblur = () => {
  cancel();
  if (!paused) pause();
};
document.onvisibilitychange = () => {
  if (document.hidden) {
    busy = false;
    cancel();
    if (!paused) pause();
  }
  if (navigator.userActivation?.hasBeenActive) sound(0);
};
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
});
canvas.addEventListener("webglcontextrestored", resize);

let firstDraw = false;
let last = 0,
  raf = 0,
  timer = 0,
  awakeUntil = 0,
  busy = false;
function schedule() {
  clearTimeout(timer);
  if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
}
function wake() {
  awakeUntil = performance.now() + 170;
  schedule();
}
for (const event of [
  "pointerdown",
  "pointerup",
  "pointercancel",
  "lostpointercapture",
  "click",
  "keydown",
  "keyup",
  "visibilitychange",
])
  document.addEventListener(event, wake, true);
canvas.addEventListener("pointermove", () => {
  if (pid !== -1 || idx === -1) wake();
});
function frame(t: number) {
  raf = 0;
  if (document.hidden || !game || (paused && !ui.dataset.chosen)) {
    busy = false;
    return;
  }
  const elapsed = t - last;
  const active =
    t < awakeUntil || !!ui.dataset.chosen || (game.active?.() ?? true);
  const dt = busy
    ? clamp(elapsed / 1000, 0, 0.085)
    : active
      ? 1 / 60
      : Math.min(0.16, elapsed / 1000);
  if (!active) budget.reset();
  if (active && busy && p.quality === "Auto" && budget.sample(elapsed))
    resolution();
  last = t;
  busy = active;
  if (queuedAim) {
    game.move?.(queuedAim.x, queuedAim.y);
    queuedAim = null;
  }
  game.tick?.(dt);
  renderer.render(scene, cam);
  if (!firstDraw) {
    firstDraw = true;
    performance.mark("classroom-first-render");
  }
  if (active) schedule();
  else if (idx === -1 && !p.motion) timer = window.setTimeout(schedule, 105);
}
home(true);
if (p.tour?.history.length === 7) ceremony();
