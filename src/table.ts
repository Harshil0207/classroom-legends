import { touch } from "./mobile.js";
import { stamp, burst, hit } from "./feedback.js";
import { T, cam, aim } from "./core.js";
import { tiles, namePlate } from "./furniture.js";
import {
  Game,
  Context,
  V,
  scene,
  top,
  arrow,
  drag,
  pointer,
  rand,
  sound,
  clamp,
  profile,
} from "./core.js";
import { desk, box, coin, eraser, flat, tex, paper, wood } from "./art.js";
import { Physics, R } from "./physics.js";
import { crossed, survivors, goalLine } from "./rules.js";
export function table(c: Context, football: boolean): Game {
  const classic = c.mode === "Classic",
    penalty = c.mode === "Penalty",
    teams = c.mode === "Teams",
    best = c.mode === "Best of three",
    survival = c.mode === "Survival";
  let count = football
    ? classic
      ? 3
      : 7
    : teams || survival
      ? 4
      : +c.mode[0] || 2;
  const w = c.level === "Narrow" ? 0.42 : c.level === "Double" ? 0.87 : 0.59,
    d = 0.91,
    goal = 0.124;
  let world: Physics,
    models = [],
    bodies: R.RigidBody[] = [],
    turn = 0,
    active = -1,
    start,
    vec,
    point,
    elapsed = 0,
    moving = false,
    wait = 0.7,
    score = [0, 0],
    wins = [0, 0],
    turns = 0,
    line = arrow(),
    valid = false,
    prev,
    over = false,
    streak = 0,
    last = -1,
    rounds = 0,
    replay = [],
    replaying = 0,
    scored = -1;
  let settled = 0,
    collisionWait = 0,
    goalPending = -1,
    aiReady = false,
    exits = new Set<number>(),
    knockout = 0;
  const halo = new T.Mesh(
    new T.RingGeometry(0.041, 0.045, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xfff5ac, side: T.DoubleSide }),
  );
  scene.add(halo);
  halo.visible = false;
  const dotShape = new T.CircleGeometry(0.0043, 10).rotateX(-Math.PI / 2),
    dotInk = new T.MeshBasicMaterial({ color: 0xfff6c9 });
  const aimDots = Array.from({ length: 10 }, () => {
    let m = new T.Mesh(dotShape, dotInk);
    scene.add(m);
    m.visible = false;
    return m;
  });
  function hide() {
    line.visible = halo.visible = false;
    aimDots.forEach((m) => (m.visible = false));
  }
  function guide() {
    const origin = models[active].position.clone().setY(0.042),
      dir = vec.clone().normalize();
    drag(line, origin, vec, 0.22);
    line.setColor(vec.length() > 0.17 ? 0xc9311b : 0x174573);
    halo.visible = true;
    halo.position.copy(origin);
    halo.scale.setScalar(football ? 1 : 1.4);
    aimDots.forEach((m, i) => {
      let length = vec.length() + 0.033 + i * 0.033;
      m.position.copy(origin).addScaledVector(dir, length);
      m.visible =
        vec.length() > 0.02 &&
        Math.abs(m.position.x) < w * 0.5 &&
        Math.abs(m.position.z) < d * 0.5;
    });
  }
  let floor = box(scene, 0, -0.79, 0, 6, 0.08, 5, tiles());
  let plate = namePlate(),
    timber = wood();
  for (let s of [-1, 1]) {
    box(scene, s * (w * 0.5 + 0.51), -0.15, 0, 0.62, 0.05, 1.1, timber, 0.025);
    box(
      scene,
      s * (w * 0.5 + 0.51),
      -0.116,
      0.05,
      0.26,
      0.026,
      0.34,
      0x356455,
      0.012,
    ).rotation.y = s * 0.34;
    box(
      scene,
      s * (w * 0.5 + 0.51),
      -0.096,
      0.05,
      0.25,
      0.022,
      0.33,
      0xf0dda9,
      0.005,
    ).rotation.y = s * 0.34;
    box(
      scene,
      s * (w * 0.5 + 0.51),
      -0.081,
      0.05,
      0.26,
      0.007,
      0.34,
      s > 0 ? 0x2a7596 : 0xb54c34,
      0.005,
    ).rotation.y = s * 0.34;
    flat(
      scene,
      s * (w * 0.5 + 0.486),
      -0.076,
      -0.016,
      0.178,
      0.091,
      plate,
    ).rotation.y = s * 0.34;
  }
  desk(w, d);
  if (football || c.level === "Notebook")
    flat(
      scene,
      0,
      0.00015,
      0,
      w,
      d,
      tex((ctx) => {
        if (!football) {
          paper(ctx);
          return;
        }
        ctx.strokeStyle = "#fff5ce";
        ctx.lineWidth = 6;
        ctx.strokeRect(16, 14, 992, 484);
        ctx.beginPath();
        ctx.moveTo(0, 256);
        ctx.lineTo(1024, 256);
        ctx.ellipse(512, 256, 175, 55, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let y of [14, 424]) ctx.strokeRect(240, y, 544, 74);
      }),
    ).material.transparent = true;
  let obstacles = [];
  if (football)
    for (let s of [-1, 1]) {
      for (let a of [-1, 1]) {
        obstacles.push([goal * a, (d * s) / 2, 0.024, 0.028]);
        box(
          scene,
          goal * a,
          0.023,
          (d * s) / 2,
          0.024,
          0.046,
          0.028,
          s < 0 ? 0xe6472e : 0x1466c1,
          0.003,
        );
      }
      box(scene, (w * s) / 2, 0.006, 0, 0.008, 0.012, d, 0xf9be29);
    }
  else if (["Messy", "Geometry"].includes(c.level))
    for (let s of [-1, 1]) {
      let size = c.level === "Messy" ? 0.12 : 0.082;
      obstacles.push([w * 0.3 * s, 0, size, 0.044]);
      box(scene, w * 0.3 * s, 0.018, 0, size, 0.036, 0.044, 0xefad27, 0.005);
    }
  const cpu = () => !c.local && (survival ? turn > 0 : turn % 2 === 1);
  const owner = (i) =>
    classic ? turn : football ? Math.floor(i / 3) : teams ? i % 2 : i;
  const name = (i) =>
    cpuName(i) ? "CPU" + (i > 1 ? " " + i : "") : "P" + (i + 1);
  function cpuName(i) {
    return !c.local && (survival ? i > 0 : i % 2 === 1);
  }
  function allowed(i) {
    return (
      i >= 0 &&
      i < count &&
      owner(i) === (football ? turn : owner(turn)) &&
      bodies[i].translation().y > -0.03
    );
  }
  let sideways = false;
  function status(msg = "") {
    c.hud(
      (football ? score.join(" : ") + "   " : "") +
        (best ? "Sets " + wins.join("–") + "   " : "") +
        name(turn) +
        (football
          ? turn
            ? sideways
              ? " ←"
              : " ↓"
            : sideways
              ? " →"
              : " ↑"
          : " • " + ["Blue", "Red", "Gold", "Green"][turn]),
      msg ||
        (cpu()
          ? "Thinking…"
          : classic
            ? "Pass between both coins or shoot through goal"
            : "Pull back on your piece • Release to flick"),
    );
  }
  function reset() {
    world?.dispose();
    world = new Physics();
    world.wall(0, -0.03, 0, w, 0.06, d).setFriction(football ? 0.205 : 0.255);
    exits.clear();
    goalPending = -1;
    settled = 0;
    replaying = 0;
    aiReady = false;
    knockout = 0;
    hide();
    for (let [x, z, a, b] of obstacles) world.wall(x, 0.025, z, a, 0.05, b);
    if (football)
      for (let s of [-1, 1]) world.wall((w * s) / 2, 0.017, 0, 0.008, 0.035, d);
    bodies = [];
    for (let i = 0; i < count; i++) {
      let s = i % 2 ? -1 : 1,
        col = [
          profile.skin ? 0x6944ae : 0x1772c3,
          0xda3925,
          0xe1a226,
          0x159365,
        ][i % 4];
      if (football) {
        let r = i === 6 ? 0.021 : 0.032,
          x = classic
            ? (i - 1) * 0.102
            : i === 6
              ? 0
              : ((i % 3) - 1) * 0.151 +
                (i % 3 === 1 && Math.floor(i / 3) !== turn ? 0.09 : 0),
          z = classic
            ? (i === 1 ? 0.18 : -0.04) * (turn ? -1 : 1)
            : i === 6
              ? 0
              : (i < 3 ? 1 : -1) * (i % 3 === 1 ? 0.198 : 0.286);
        let m = (models[i] ??= coin(
          scene,
          r,
          classic ? 0xffcf69 : i === 6 ? 0xffde75 : i < 3 ? 0x509dff : 0xff6048,
        ));
        let b = world.body(
          m,
          x,
          0.004,
          z,
          R.ColliderDesc.cylinder(0.003, r),
          i === 6 ? 0.014 : 0.04,
          0.135,
          0.69,
        );
        b.setAngularDamping(1.35);
        b.setLinearDamping(0.14);
        b.setEnabledRotations(false, true, false, true);
        bodies.push(b);
      } else {
        let [a, b, mass, fr] = {
          Heavy: [0.103, 0.051, 0.068, 0.3],
          Tiny: [0.065, 0.034, 0.022, 0.18],
          Round: [0.07, 0.07, 0.038, 0.1],
          Long: [0.14, 0.037, 0.054, 0.25],
          Worn: [0.072, 0.044, 0.031, 0.28],
        }[c.options.piece] || [0.096, 0.048, 0.042, 0.21];
        let round = c.options.piece === "Round",
          m = (models[i] ??= eraser(scene, col, a, b, 0.024, round));
        let body = world.body(
          m,
          count > 2 ? (i < 2 ? -1 : 1) * w * 0.21 : 0,
          0.013,
          s * 0.234,
          round
            ? R.ColliderDesc.cylinder(0.012, a / 2)
            : R.ColliderDesc.cuboid(a / 2, 0.012, b / 2),
          mass,
          fr,
          0.55,
        );
        body.setAngularDamping(round ? 1.65 : 2.65);
        body.setLinearDamping(0.1);
        if (c.options.piece === "Worn")
          body.setRotation({ x: 0, y: 0.24 * s, z: 0, w: 0.971 }, true);
        bodies.push(body);
      }
    }
    wait = 0.9;
    moving = false;
    active = -1;
    replay = [];
    status();
  }
  reset();
  function fire() {
    hide();
    aiReady = false;
    settled = 0;
    goalPending = -1;
    collisionWait = 0;
    if (!vec || vec.length() < 0.009) {
      active = -1;
      status();
      return;
    }
    let b = bodies[active];
    prev = V().copy(b.translation());
    valid = false;
    moving = true;
    elapsed = 0;
    turns++;
    let impulse = vec
      .clone()
      .multiplyScalar((football ? 0.354 : 0.454) * Math.sqrt(b.mass() / 0.04));
    b.applyImpulseAtPoint(
      impulse,
      point ? point.clone().setY(prev.y) : prev,
      true,
    );
    sound(football ? 1220 : 310, 0.13, !football);
    status("In play");
  }

  function ai() {
    let top = -Infinity,
      pick,
      force = 0;
    const hard = c.ai === "Hard",
      easy = c.ai === "Easy";
    const ball = football && !classic ? models[6].position : null;
    const targets = football
      ? [-0.064, 0, 0.064].map((x) => V(x, 0, d / 2))
      : models
          .filter((m, j) => owner(j) !== owner(turn) && m.position.y > -0.03)
          .map((m) => m.position);
    for (let i = 0; i < count; i++)
      if (allowed(i)) {
        const p = models[i].position;
        for (let q of targets) {
          let toGoal = ball ? q.clone().sub(ball).setY(0).normalize() : null;
          let dest = ball ? ball.clone().addScaledVector(toGoal, -0.051) : q;
          let v = dest.clone().sub(p).setY(0),
            dist = v.length(),
            dir = v.clone().normalize();
          if (dist < 0.001) continue;
          let rank = -dist,
            power = 0.2;
          if (ball) {
            let alignment = dir.dot(toGoal);
            rank += alignment * 1.7;
            if (alignment < 0.2) {
              rank -= 1.5;
              v = ball.clone().sub(p).setY(0);
            }
            power = clamp(
              0.114 + dist * 0.16 + ball.distanceTo(q) * 0.069,
              0.14,
              0.22,
            );
          } else if (football) {
            rank -= Math.abs(q.x) * 0.6;
            power = clamp(0.12 + dist * 0.15, 0.15, 0.22);
          } else {
            const edge = Math.min(
              (w * 0.5 - Math.sign(dir.x) * q.x) /
                Math.max(0.001, Math.abs(dir.x)),
              (d * 0.5 - Math.sign(dir.z) * q.z) /
                Math.max(0.001, Math.abs(dir.z)),
            );
            rank -= edge * 1.2;
            power = clamp(
              (Math.sqrt(2 * 2.36 * (dist + edge * 1.85)) * bodies[i].mass()) /
                (0.454 * Math.sqrt(bodies[i].mass() / 0.04)) +
                0.024,
              0.115,
              0.22,
            );
            if (hard) rank -= Math.max(0, 0.14 - edge) * 0.7;
          }
          if (!easy) {
            const obstructed = (from, to, x, z, r) => {
              let delta = to.clone().sub(from).setY(0),
                rel = V(x - from.x, 0, z - from.z),
                u = rel.dot(delta) / Math.max(0.0001, delta.lengthSq());
              return (
                u > 0 && u < 1 && rel.addScaledVector(delta, -u).length() < r
              );
            };
            for (let [x, z, a, b] of obstacles)
              if (obstructed(p, dest, x, z, 0.034 + Math.max(a, b) * 0.5))
                rank -= 2;
            models.forEach((m, j) => {
              if (
                i === j ||
                m.position === q ||
                m.position === ball ||
                m.position.y < -0.03
              )
                return;
              const { x, z } = m.position;
              if (obstructed(p, dest, x, z, football ? 0.062 : 0.072))
                rank -= hard ? 2 : 0.66;
              if (ball && obstructed(ball, q, x, z, 0.052))
                rank -= hard ? 1.1 : 0.41;
            });
          }
          if (rank > top) {
            top = rank;
            active = i;
            pick = v;
            force = power;
          }
        }
      }
    if (!pick) {
      settle();
      return;
    }
    const error = easy ? 0.22 : hard ? 0.016 : 0.066;
    vec = pick
      .applyAxisAngle(V(0, 1, 0), (rand() - 0.5) * error)
      .setLength(clamp(force + (rand() - 0.5) * error * 0.27, 0.095, 0.22));
    point = null;
    aiReady = true;
    wait = 0.34;
    guide();
    status("CPU • lining up");
  }
  function finish(winner) {
    if (best && winner < 0) {
      turn = 1 - turn;
      turns = 0;
      reset();
      status("Double knockout • replay this set");
      return;
    }
    if (best && winner >= 0) {
      wins[winner]++;
      if (wins[winner] < 2) {
        score = [0, 0];
        turn = 1 - winner;
        turns = 0;
        reset();
        return;
      }
    }
    over = true;
    let a = best ? wins[0] : football ? score[0] : winner === 0 ? 100 : 0,
      b = best ? wins[1] : football ? score[1] : winner > 0 ? 100 : 0;
    if (
      !football &&
      winner === 0 &&
      (!teams || survivors(bodies.map((b) => b.translation().y)).length === 2)
    )
      c.badge(2);
    c.end(
      winner < 0
        ? "Draw"
        : teams
          ? winner === 0
            ? "Blue & gold win"
            : "Red & green win"
          : name(winner) + " wins",
      a,
      b,
      winner,
      best ? 2 : football ? limit : 100,
    );
  }
  const limit = c.short || penalty ? 1 : 3;
  function resolveGoal(i) {
    score[i]++;
    streak = i === last ? streak + 1 : 1;
    last = i;
    if (streak === 3 && i === 0) c.badge(4);
    if (score[i] >= limit) return finish(i);
    turn = 1 - i;
    reset();
  }
  function settle() {
    moving = false;
    line.visible = false;
    active = -1;
    wait = 0.8;
    replay = [];
    if (football) {
      let outside = models.some(
        (m) => Math.abs(m.position.z) > d / 2 || m.position.y < -0.02,
      );
      if (!classic || !valid || outside) turn = 1 - turn;
      if (outside) reset();
      status(
        outside
          ? "Out • possession changes"
          : classic
            ? valid
              ? "Clean pass • go again"
              : "Missed pass • switch"
            : "",
      );
    } else {
      let live = survivors(bodies.map((b) => b.translation().y)),
        left = [...new Set(live.map(owner))];
      if (left.length <= 1) {
        if (survival && left[0] === 0 && ++rounds < 3) {
          turn = 0;
          reset();
          return;
        }
        return finish(left[0] ?? -1);
      }
      do {
        turn = (turn + 1) % count;
      } while (!live.includes(turn));
      status();
    }
    if (c.short && turns >= 10) {
      if (football) finish(score[0] === score[1] ? -1 : +(score[1] > score[0]));
      else {
        let [a, b] = models.map((m) => m.position.length());
        finish(a === b ? -1 : +(a > b));
      }
    }
  }
  function move(x, y) {
    if (active < 0 || moving || aiReady || cpu() || !point) return;
    vec = start
      .clone()
      .sub(pointer(x, y, 0.01))
      .multiplyScalar(1.45)
      .clampLength(0, 0.22);
    guide();
    let moment = point
      .clone()
      .sub(models[active].position)
      .cross(vec.clone().normalize()).y;
    status(
      "Power " +
        Math.round((vec.length() / 0.22) * 100) +
        "% • " +
        (Math.abs(moment) < 0.005
          ? "Straight"
          : moment > 0
            ? "Spin ↺"
            : "Spin ↻"),
    );
  }
  return {
    resize() {
      const landscape = touch && cam.aspect > 1.28;
      if (landscape) {
        const distance =
          Math.max(
            (d * 1.18) / cam.aspect,
            (w * innerHeight) / Math.max(200, innerHeight - 116),
          ) / 0.69;
        aim(V(0, distance, distance * 0.07));
        cam.rotateZ(Math.PI / 2);
        cam.updateMatrixWorld();
      } else top(w * 1.1, d * 1.25);
      if (landscape !== sideways) {
        sideways = landscape;
        status();
      }
    },
    down(x, y) {
      if (moving || cpu() || over || replaying) return;
      start = pointer(x, y, 0.01);
      let near = touch
        ? Math.max(0.099, start.distanceTo(pointer(x + 28, y, 0.01)))
        : 0.099;
      models.forEach((m, i) => {
        let dist = start.distanceTo(m.position);
        if (allowed(i) && dist < near) {
          near = dist;
          active = i;
        }
      });
      if (active >= 0) {
        vec = V();
        guide();
        point =
          touch && near > (football ? 0.027 : 0.046)
            ? models[active].position.clone()
            : models[active].position.clone().add(
                start
                  .clone()
                  .sub(models[active].position)
                  .setY(0)
                  .clampLength(0, football ? 0.021 : 0.031),
              );
      }
    },
    move,
    up(x, y) {
      if (active >= 0 && !moving && !replaying && !cpu() && !aiReady) {
        move(x, y);
        fire();
      }
    },
    cancel() {
      if (!moving && !aiReady && active >= 0) {
        active = -1;
        hide();
        status();
      }
    },
    active: () => moving || wait > 0 || aiReady || cpu() || !!replaying,
    tick(dt) {
      if (over) return;
      if (replaying) {
        replaying += dt * 30;
        let frame = replay[Math.floor(replaying)];
        if (frame)
          frame.forEach(({ p, q }, i) => {
            models[i].position.copy(p);
            models[i].quaternion.copy(q);
          });
        else {
          replaying = 0;
          resolveGoal(scored);
        }
        return;
      }
      collisionWait -= dt;
      knockout = Math.max(0, knockout - dt);
      world.step(
        knockout > 0 && !profile.motion ? dt * 0.4 : dt,
        () => {},
        (a, b) => {
          if (!moving || collisionWait > 0) return;
          let ca = world.w.getCollider(a),
            cb = world.w.getCollider(b);
          if (
            !ca ||
            !cb ||
            (!ca.parent() && ca.translation().y < 0) ||
            (!cb.parent() && cb.translation().y < 0)
          )
            return;
          let v = V()
            .copy(ca.parent()?.linvel() || V())
            .sub(cb.parent()?.linvel() || V());
          if (v.length() < 0.08) return;
          let p = V().copy(ca.translation()).lerp(cb.translation(), 0.5);
          hit(p, football, Math.min(1, v.length() * 0.52));
          collisionWait = 0.095;
        },
        () => {
          if (!moving || !football || goalPending !== -1) return;
          const p = bodies[classic ? active : 6].translation();
          if (classic) {
            let [a, b] = bodies.filter((_, i) => i !== active);
            valid ||= crossed(prev, p, a.translation(), b.translation());
          }
          goalPending = goalLine(
            prev,
            p,
            d / 2,
            goal - 0.012,
            classic ? 0.032 : 0.021,
          );
          if (!profile.motion) {
            replay.push(
              bodies.map((b) => ({ p: b.translation(), q: b.rotation() })),
            );
            if (replay.length > 34) replay.shift();
          }
          prev.copy(p);
        },
      );
      wait -= dt;
      if (!moving) {
        if (cpu() && wait <= 0) {
          if (aiReady) fire();
          else ai();
        }
        return;
      }
      elapsed += dt;
      if (goalPending !== -1) {
        scored = goalPending;
        goalPending = -1;
        const goalPos = V(0, 0.01, scored ? d / 2 : -d / 2);
        burst(goalPos, scored ? "#ff7044" : "#44afff", 20);
        hit(goalPos, true, 0.85);
        stamp(name(scored) + " • GOAL!");
        sound(880, 0.42);
        status(profile.motion ? "GOAL!" : "GOAL! • Slow replay");
        if (replay.length) replaying = 0.001;
        else resolveGoal(scored);
        return;
      }
      if (!football)
        bodies.forEach((b, i) => {
          if (b.isEnabled() && b.translation().y < -0.32) b.setEnabled(false);
          if (b.translation().y < -0.018 && !exits.has(i)) {
            exits.add(i);
            knockout = 0.32;
            hit(models[i].position, false, 0.77);
            stamp(name(i) + " out!", models[i].position, "red");
          }
        });
      let quiet = bodies.every(
        (b) =>
          b.translation().y < -0.075 ||
          (V().copy(b.linvel()).length() < 0.023 &&
            V().copy(b.angvel()).length() < 0.6),
      );
      settled = quiet ? settled + dt : 0;
      if (!knockout && elapsed > 0.28 && (settled > 0.13 || elapsed > 6))
        settle();
    },
    dispose() {
      world.dispose();
    },
  };
}
