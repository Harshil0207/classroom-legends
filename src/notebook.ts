import { stamp, burst } from "./feedback.js";
import { V } from "./core.js";
import {
  Context,
  Game,
  top,
  pointer,
  clamp,
  sound,
  rand,
  profile,
} from "./core.js";
import { paper, tank, desk } from "./art.js";
import { pages } from "./pages.js";
import { mirror } from "./rules.js";
export default function notebook(c: Context): Game {
  desk().position.y = -0.032;
  let page = pages(true),
    ctx = page.c,
    hidden = c.mode === "Hidden",
    limited = c.mode === "Limited ink",
    n = c.short ? 2 : 5;
  let tanks = [[], []],
    marks = [[], []],
    p = 0,
    placing = true,
    locked = false,
    aim = null,
    t = 0,
    delay = 0,
    tip = "",
    pass = false,
    shots = 0;
  const color = [profile.skin ? "#723399" : "#164a9a", "#b42720"],
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const base = document.createElement("canvas");
  base.width = 1024;
  base.height = 512;
  paper(base.getContext("2d"));
  let stamped = false,
    pendingResult: (() => void) | undefined;
  function paint() {
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "#483c3d82";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(512, 0);
    ctx.lineTo(512, 512);
    ctx.stroke();
    ctx.restore();

    for (let j of [0, 1]) {
      ctx.fillStyle = color[j];
      ctx.font = "bold 27px Comic Sans MS";
      ctx.fillText("P" + (j + 1), j * 512 + 95, 38);
      if (!pass && (!hidden || (j === p && (c.local || p === 0))))
        for (let a of tanks[j]) {
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.scale(j ? -1 : 1, 1);
          ctx.rotate(0.06 * Math.sin(a.x));
          tank(ctx, 0, 0, color[j], 0.72);
          ctx.lineWidth = 2;
          ctx.strokeStyle = color[j];
          ctx.beginPath();
          ctx.moveTo(-12, -24);
          ctx.lineTo(-16, -39);
          ctx.lineTo(-4, -35);
          ctx.lineTo(-15, -32);
          ctx.stroke();
          ctx.restore();
        }
      if (!pass)
        for (let a of marks[j]) {
          ctx.fillStyle = a.hit ? "#ec651d" : color[1 - j];
          ctx.beginPath();
          for (let k = 0; k < 32; k++) {
            let ang = (k * Math.PI) / 16,
              r = (a.hit ? 25 : 9) * (1 + 0.23 * Math.sin(k * 7.7));
            ctx.lineTo(a.x + r * Math.cos(ang), a.y + r * Math.sin(ang));
          }
          ctx.fill();
          if (a.hit) {
            ctx.fillStyle = "white";
            ctx.fillText("×", a.x - 10, a.y + 9);
          }
        }
    }
    if (aim && !pass && locked) {
      ctx.fillStyle = color[p];
      ctx.beginPath();
      ctx.arc(aim.x, aim.y, 10, 0, 7);
      ctx.fill();
    }
    if (aim && !pass && !locked) {
      if (!placing) {
        ctx.save();
        ctx.strokeStyle = color[p];
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.54;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.moveTo(aim.x, aim.y);
        ctx.lineTo(p ? 0 : 1024, aim.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = color[p];
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(aim.x, aim.y, 42, 0, 7);
      ctx.stroke();
      ctx.fillStyle = color[p];
      ctx.fillRect(aim.x - 6, aim.y - 6, 12, 12);
      if (innerWidth < 760) {
        let x = aim.x,
          y = aim.y > 132 ? aim.y - 92 : aim.y + 92;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, 54, 0, 7);
        ctx.clip();
        ctx.drawImage(
          ctx.canvas,
          aim.x - 28,
          aim.y - 28,
          56,
          56,
          x - 54,
          y - 54,
          108,
          108,
        );
        ctx.stroke();
        ctx.restore();
      }
    }
    page.paint();
    c.hud(
      "P" +
        (p + 1) +
        "  •  Tanks " +
        tanks.map((a) => a.length).join(" : ") +
        (limited ? "  •  " + (20 - shots) + " ink" : ""),
      pass
        ? "Pass the device"
        : tip ||
            (placing ? "Place tank " + (tanks[p].length + 1) : "Mark ink") +
              " on the " +
              (p ? "right" : "left"),
    );
  }
  function fill() {
    while (tanks[p].length < n) {
      let a = { x: 60 + 512 * p + rand() * 392, y: 66 + rand() * 390 };
      if (tanks[p].every((b) => dist(a, b) > 104)) tanks[p].push(a);
    }
  }
  function ready() {
    pass = false;
    locked = false;
    tip = "";
    if (!c.local && p)
      tip = "CPU • " + (placing ? "deploying tanks" : "choosing a target");
    paint();
    if (!c.local && p) {
      tip = "";
      locked = true;
      delay = 0.8;
      c.buttons({});
    } else
      c.buttons(
        placing
          ? {
              "Auto place": () => {
                fill();
                advance();
              },
            }
          : {},
      );
  }
  function advance() {
    aim = null;
    if (p && placing) placing = false;
    p = 1 - p;
    if (c.local && hidden) {
      locked = pass = true;
      paint();
      c.buttons({ ["Ready P" + (p + 1)]: ready });
    } else ready();
  }
  function strike() {
    locked = true;
    t = 0.001;
    stamped = false;
    tip = "Folding…";
    sound(620, 0.28, true);
    paint();
  }
  function resolve() {
    let a = { x: 512 + mirror(aim.x - 512), y: aim.y, hit: false },
      enemy = tanks[1 - p],
      i = enemy.findIndex((b) => dist(a, b) <= 47);
    if (i >= 0) {
      enemy.splice(i, 1);
      a.hit = true;
      const at = V((a.x - 512) / 2560, 0, ((a.y - 256) * 0.264) / 512);
      burst(at, color[p]);
      stamp("Direct hit!", at, "ink");
      sound(145, 0.32, true);
      tip = "Direct hit!";
    } else {
      sound(340, 0.13, true);
      tip = "Miss • ink transferred";
    }
    shots++;
    marks[1 - p].push(a);
    aim = null;
    paint();
    if (!enemy.length || (limited && shots >= 20) || (c.short && shots >= 10)) {
      let [a, b] = tanks.map((q) => q.length),
        win = a === b ? -1 : +(a < b);
      if (win === 0 && a === n) c.badge(3);
      pendingResult = () =>
        c.end(
          win < 0 ? "Draw" : "P" + (win + 1) + " wins",
          n - b,
          n - a,
          win,
          n,
        );
      return;
    }
    delay = 0.68;
  }
  function move(x, y) {
    if (locked) return;
    let v = pointer(x, y),
      a = { x: v.x * 2560 + 512, y: (v.z / 0.264) * 512 + 256 };
    if (a.x > 512 !== !!p || a.y < 0 || a.y > 512 || a.x < 0 || a.x > 1024) {
      aim = null;
      paint();
      return;
    }
    let pad = placing ? 54 : 10;
    aim = {
      x: clamp(a.x, p * 512 + pad, p * 512 + 512 - pad),
      y: clamp(a.y, pad, 512 - pad),
    };
    paint();
  }
  ready();
  return {
    resize() {
      top(0.43, 0.36);
    },
    down: move,
    move,
    up(x, y) {
      move(x, y);
      if (locked || !aim) return;
      if (placing) {
        if (tanks[p].some((b) => dist(b, aim) < 102)) {
          tip = "Too close";
          paint();
          return;
        }
        tanks[p].push(aim);
        aim = null;
        tip = "";
        sound(380, 0.12, true);
        if (tanks[p].length === n) advance();
        else paint();
      } else strike();
    },
    cancel() {
      if (!locked) {
        aim = null;
        paint();
      }
    },
    active: () => !!t || delay > 0,
    tick(dt) {
      if (t) {
        t += profile.motion ? 1 : dt * 1.16;
        if (t >= 0.48 && !stamped) {
          stamped = true;
          resolve();
          sound(181, 0.085, true);
        }
        page.fold(
          Math.max(0, Math.min(t / 0.48, (1 - t) / 0.44, 0.9999)),
          p ? 1 : -1,
        );
        if (t >= 1) {
          t = 0;
          delay = 0.54;
        }
      } else if (delay > 0 && (delay -= dt) <= 0) {
        if (pendingResult) {
          pendingResult();
          pendingResult = undefined;
          return;
        }
        if (tip) {
          advance();
          return;
        }
        if (placing) {
          fill();
          advance();
          return;
        }
        let a,
          tries = 0;
        do {
          a = { x: 50 + rand() * 412, y: 50 + rand() * 412 };
        } while (
          c.ai !== "Easy" &&
          tries++ < 60 &&
          marks[0].some((b) => dist(a, b) < 75)
        );
        if (hidden && c.ai === "Hard") {
          // Search uncovered paper using only previously transferred ink marks.
          let best = -1;
          for (let k = 0; k < 42; k++) {
            const candidate = { x: 57 + rand() * 398, y: 58 + rand() * 396 };
            const clearance = marks[0].reduce(
              (n, b) => Math.min(n, dist(candidate, b) - (b.hit ? 51 : 0)),
              190,
            );
            if (clearance > best) {
              best = clearance;
              a = candidate;
            }
          }
        }
        if (!hidden && c.ai !== "Easy") {
          let err = c.ai === "Hard" ? 82 : 140;
          a = {
            x: tanks[0][0].x + (rand() - 0.5) * err,
            y: tanks[0][0].y + (rand() - 0.5) * err,
          };
        }
        aim = { x: 1024 - clamp(a.x, 10, 502), y: clamp(a.y, 10, 502) };
        strike();
      }
    },
  };
}
