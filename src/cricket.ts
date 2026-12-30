import { Context, Game, rand, top, sound, profile, ui } from "./core.js";
import { pages } from "./pages.js";
import { desk } from "./art.js";
import { page, hand, delivery, opponent } from "./rules.js";
import { stamp, burst, hit } from "./feedback.js";
import { printSpread, palm } from "./innings.js";
export function cricket(c: Context, h: boolean): Game {
  desk().position.y = -0.032;
  let hands = h ? [palm(-1), palm(1)] : [],
    pg = h ? null : pages();
  let toss = true,
    bat = 0,
    second = c.mode === "Chase" || c.mode === "Last over",
    endless = c.mode === "Endless",
    balls = 0,
    wk = 0,
    runs = [0, second ? (c.mode === "Last over" ? 17 : 30) : 0],
    recent: (string | number)[] = [],
    history: number[][] = [[], []],
    cpu = 1,
    choose,
    privatePick = null,
    shown = [0, 0],
    anim = 0,
    busy = false,
    num = 2,
    delay = 0,
    action,
    snapped = false,
    done = false;
  let max = c.short
      ? 3
      : c.mode === "Last ball"
        ? 1
        : c.mode === "Last over"
          ? 6
          : endless
            ? Infinity
            : 6 * (+c.options.overs || 1),
    outs = +c.options.wickets || 2,
    min = c.options.zero ? 0 : 1;
  const who = (i) => (i && !c.local ? "CPU" : "P" + (i + 1));
  function print(n) {
    if (h) return;
    printSpread(pg.c, n);
    pg.paint();
  }
  print(2);
  function hud(tip = "") {
    c.hud(
      who(bat) +
        " " +
        runs[bat] +
        "/" +
        wk +
        " • " +
        Math.floor(balls / 6) +
        "." +
        (balls % 6) +
        " ov" +
        (second
          ? " • Target " +
            (runs[1 - bat] + 1) +
            " • Need " +
            Math.max(0, runs[1 - bat] + 1 - runs[bat])
          : "") +
        (endless ? "" : " • " + (max - balls) + " left"),
      tip ||
        (recent.length
          ? recent.slice(-6).join("  ·  ") +
            "  •  SR " +
            Math.round((runs[bat] * 100) / balls)
          : "First delivery"),
    );
  }
  function commit() {
    // Commit before exposing any of the new delivery's buttons.
    cpu = opponent(history[bat], bat === 1, c.ai, min === 0, rand);
  }
  function buttons(fn) {
    choose = fn;
    let a = {};
    for (let i = min; i <= 6; i++) a[i] = () => fn(i);
    c.buttons(a);
  }
  function prompt() {
    busy = false;
    privatePick = null;
    if (h && !c.local) commit();
    const last = max - balls === 1;
    ui.querySelector("#score")?.classList.toggle("lastBall", last);
    if (last) {
      stamp("Final ball", undefined, "red");
      sound(254, 0.22);
    }
    hud(
      last
        ? "Final ball • " +
            (second
              ? "Need " + (runs[1 - bat] - runs[bat] + 1)
              : "Make it count")
        : h && !c.local && !recent.length
          ? bat
            ? "Bowl • match the CPU to take a wicket"
            : "Bat • avoid a match"
          : "",
    );

    if (h) {
      if (c.local) hud("P1 • choose privately");
      buttons((n) => {
        if (c.local) {
          privatePick = n;
          choose = null;
          shown = [0, 0];
          hud("Selection hidden • pass to P2");
          c.buttons({
            "Ready P2": () => {
              hud("P2 • choose privately");
              buttons((m) => reveal(privatePick, m));
            },
          });
        } else reveal(n, cpu);
      });
    } else if (!c.local && bat === 1 && !endless) {
      busy = true;
      delay = 0.5;
      action = () => reveal(0, 0);
      c.buttons({});
    } else c.buttons({ "Open book": () => reveal(0, 0) });
  }
  function reveal(a, b) {
    busy = true;
    choose = null;
    c.buttons({});
    shown = [a, b];
    if (!h) num = 2 + 2 * Math.floor(rand() * 200);
    snapped = false;
    anim = 0.001;
    sound(h ? 215 : 650, 0.21, true);
  }
  function score() {
    print(num);
    if (h && !c.local) {
      history[bat].push(shown[0]);
      if (history[bat].length > 18) history[bat].shift();
    }
    let r = h ? hand(shown[bat], shown[1 - bat]) : page(num, +c.options.eight),
      out = h ? r === -1 : r === 0;
    const result = delivery(runs[bat], wk, r, out);
    wk = result.wickets;
    runs[bat] = result.runs;
    balls++;
    recent.push(out ? "W" : r);
    if (recent.length > 6) recent.shift();
    if (out) {
      stamp("WICKET!", undefined, "red");
      hit({ x: innerWidth / 2, y: innerHeight * 0.38 }, false, 0.55);
    } else if (r >= 4) {
      stamp(r === 6 ? "SIX!" : r === 4 ? "FOUR!" : "+" + r + " RUNS");
      burst({ x: innerWidth * 0.5, y: innerHeight * 0.3 });
    }
    if (!h && runs[0] >= 100) c.badge(5);
    hud(
      (h ? shown.join("  vs  ") : "Page " + num) +
        "   •   " +
        (out ? "WICKET!" : r + " runs" + (r >= 4 ? " !" : "")),
    );
    sound(out ? 140 : r >= 4 ? 810 : 415, 0.3, out);
    delay = out || r >= 4 ? 1.07 : 0.84;
    action = () => {
      if ((second && runs[bat] > runs[1 - bat]) || wk >= outs || balls >= max) {
        if (second || endless) {
          done = true;
          let i = endless
            ? +(runs[0] < 30)
            : runs[0] === runs[1]
              ? -1
              : +(runs[1] > runs[0]);
          if (h && i === 0 && !lost) c.badge(7);
          c.end(
            endless
              ? i === 0
                ? "30 reached!"
                : "Short of 30"
              : i < 0
                ? "Match tied"
                : who(i) + " wins",
            runs[0],
            runs[1],
            i,
            max === Infinity ? 100 : max * 5,
          );
        } else {
          bat = 1 - bat;
          second = true;
          balls = wk = 0;
          recent = [];
          hud("Innings break • target " + (runs[1 - bat] + 1));
          c.buttons({ "Start chase": prompt });
        }
      } else prompt();
    };
  }
  let lost = false;
  function start(i) {
    bat = i;
    toss = false;
    prompt();
  }
  function flip(call) {
    let val = h
        ? 2 + Math.floor(rand() * 6) + Math.floor(rand() * 6)
        : Math.floor(rand() * 2),
      winner = +(val % 2 !== call);
    c.hud(
      who(winner) + " wins the toss",
      h ? "Total " + val : val ? "Tails" : "Heads",
    );
    sound(980);
    if (winner && !c.local) {
      let i = +(rand() < 0.5);
      c.buttons({ [who(i) + " bats first"]: () => start(i) });
    } else
      c.buttons({ Bat: () => start(winner), Bowl: () => start(1 - winner) });
  }
  if (second || endless) start(0);
  else {
    c.hud("P1 • Call the toss", h ? "Odd or even?" : "Heads or tails?");
    c.buttons(
      h
        ? { Odd: () => flip(1), Even: () => flip(0) }
        : { Heads: () => flip(0), Tails: () => flip(1) },
    );
  }
  function tap() {
    if (!h && !toss && !busy && !done) reveal(0, 0);
  }
  return {
    resize() {
      top(0.46, 0.405, 0.32);
    },
    up: tap,
    key(k, on) {
      if (!on) return;
      if (k === " ") tap();
      if (choose && /^\d$/.test(k) && +k >= min && +k <= 6) choose(+k);
    },
    active: () => !!anim || delay > 0,
    tick(dt) {
      if (anim) {
        anim += profile.motion || c.options.skip ? 1 : dt * (h ? 1.85 : 1.66);
        if (!snapped && anim >= 0.52) {
          snapped = true;
          sound(h ? 330 : 510, 0.105, true);
        }
        pg?.fold(anim);
        if (anim >= 1) {
          anim = 0;
          score();
          if (!bat && wk) lost = true;
        }
      }
      hands.forEach((f, i) => f(anim && anim < 0.52 ? 0 : shown[i], anim, dt));
      if (delay > 0 && (delay -= dt) <= 0) action();
    },
  };
}
