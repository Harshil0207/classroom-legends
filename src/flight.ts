import { batchRoom } from "./furniture.js";
import { touch } from "./mobile.js";
import { stamp, burst, hit as impact } from "./feedback.js";
import {
  T,
  shared,
  V,
  aim,
  cam,
  Context,
  Game,
  scene,
  sound,
  clamp,
  profile,
} from "./core.js";
import { plane, group, box, mesh, orb, cyl } from "./art.js";
import { Physics, R } from "./physics.js";
import { flight, flightOutcome } from "./rules.js";
export default function fly(c: Context): Game {
  const env = [
      "Classroom",
      "Corridor",
      "Library",
      "Staircase",
      "Assembly hall",
      "Playground",
    ],
    m = plane(
      scene,
      { "Sky blue": 0x78d6ff, Coral: 0xff785a }[c.options.paper] ||
        (profile.skin ? 0xffcb42 : 0xfffaf3),
      c.options.paper === "Ruled",
    ),
    world = new Physics();
  m.scale.setScalar(1.86);
  const wings = m.children.filter(
    (part: any) => part.geometry?.type === "BufferGeometry",
  );
  let b = world.body(m, 0, 1.65, 0, R.ColliderDesc.ball(0.128), 0.1, 0.1, 0);
  b.lockRotations(true, true);
  let tiles = [],
    rings = 0,
    bonus = 0,
    streak = 0,
    boost = 0,
    keys: Record<string, boolean> = {},
    start,
    dx = 0,
    dy = 0,
    running = false,
    hit = false,
    player = 0,
    score = [0, 0],
    time = 0,
    finish = 0;
  const eye = V(),
    look = V(),
    desired = V(),
    pivot = V(),
    previous = V();
  let cooldown = 0,
    warning = -1,
    pitch = 0,
    bank = 0;
  const limit = c.short ? 48 : c.mode === "Endless" ? Infinity : 180;
  if (touch)
    scene.children.forEach((o) => {
      if (o instanceof T.DirectionalLight) o.castShadow = false;
    });
  for (let i = 0; i < 8; i++) {
    let g = group(),
      ground = box(g, 0, -0.06, 0, 6, 0.12, 8, 0xd6b581),
      roof = box(g, 0, 4, 0, 6, 0.1, 8, 0xfff2ce),
      walls = group(g),
      shelf = group(g),
      fan = group(g, 0, 3.52, 2);
    let desks = group(g);
    for (let s of [-1, 1]) {
      box(walls, s * 2.98, 1.95, 0, 0.1, 4, 8, 0xffe3ab);
      box(walls, s * 2.9, 1.81, 0, 0.12, 1.9, 5, 0x8dd6df);
      for (let k = -2; k <= 2; k++)
        box(walls, s * 2.81, 1.8, k, 0.11, 2, 0.056, 0x345b56);
      box(shelf, s * 2.43, 1.52, 0, 0.82, 3, 7, 0x854427);
      for (let k = 0; k < 6; k++)
        box(
          shelf,
          s * 2,
          0.34 + k * 0.45,
          0,
          0.06,
          0.36,
          6.9,
          k % 2 ? 0x3e6946 : 0xa34c32,
        );
      box(desks, s * 1.96, 0.78, 2, 1.93, 0.14, 0.63, 0x994822);
      for (let a of [-0.7, 0.7])
        box(desks, s * 1.96 + a, 0.39, 2, 0.08, 0.78, 0.08, 0x235251);
    }
    for (let j = 0; j < 3; j++) {
      let f = group(fan);
      f.rotation.y = j * 2.094;
      box(f, 0.55, 0, 0, 1.1, 0.07, 0.14, 0x344944);
    }
    let steps = group(g),
      hoops = group(g);
    for (let j = 0; j < 5; j++)
      box(steps, -2.05, j * 0.245, -3 + j * 1.4, 1.86, 0.23, 1.46, 0xd1b284);
    for (let j = -1; j <= 1; j += 2) {
      box(hoops, j * 2.1, 1.9, -3, 0.17, 3.8, 0.19, 0x903726);
      box(hoops, j * 2.1, 3.71, -3, 1.8, 0.32, 0.21, 0xcd523c);
    }
    let ring = mesh(
        g,
        shared("ring", () => new T.TorusGeometry(0.78, 0.046, 8, 40)),
        0xff9e13,
      ),
      star = mesh(
        ring,
        shared("star", () => new T.OctahedronGeometry(0.185)),
        0xffcb12,
      );
    let obs = box(
      g,
      0,
      1.14,
      -2,
      0.54,
      2.28,
      0.25,
      i % 2 ? 0xc14e2a : 0x21645b,
    );
    for (const part of [walls, shelf, steps, hoops, desks]) batchRoom(part);
    let shapes = [
      [0, -0.06, 0, 6, 0.12, 8],
      [0, 4, 0, 6, 0.1, 8],
      [0, 3.52, 2, 2.1, 0.14, 0.38],
      [0, 1.14, -2, 0.54, 2.28, 0.25],
    ];
    for (let s of [-1, 1])
      shapes.push(
        [s * 2.9, 2, 0, 0.15, 4, 8],
        [s * 1.96, 0.42, 2, 1.93, 0.84, 0.63],
      );
    for (let s of [-1, 1]) shapes.push([s * 2.4, 1.5, 0, 0.87, 3, 7]);
    for (let j = 0; j < 5; j++)
      shapes.push([-2.05, j * 0.245, -3 + j * 1.4, 1.86, 0.23, 1.46]);
    for (let s of [-1, 1]) shapes.push([s * 2.1, 1.9, -3, 0.17, 3.8, 0.19]);
    let coll = shapes.map(([x, y, z, a, h, d]) => world.wall(x, y, z, a, h, d));
    function set(n) {
      g.position.z = -n * 8 - 5;
      let zone = Math.floor(n / 4) % 6;
      steps.visible = zone === 3;
      hoops.visible = zone === 4 || zone === 1;
      fan.visible = zone !== 5;
      walls.visible = roof.visible = zone !== 5;
      shelf.visible = zone === 2;
      ground.material.color.set(
        [0xcdaf91, 0xd5c6a8, 0x986339, 0xb2a79b, 0xce8c58, 0x79ae46][zone],
      );
      ring.position.set(0.84 * Math.sin(n * 1.56), 1.68 + 0.5 * Math.sin(n), 0);
      ring.visible = true;
      obs.position.x = n > 5 && n % 5 === 2 ? 0 : n % 2 ? 1.25 : -1.25;
      coll[2].setEnabled(fan.visible);
      star.material.color.set(n % 4 === 3 ? 0x2baffe : 0xffcb12);
      coll.forEach((a, j) => {
        let [x, y, z] = shapes[j];
        if (j >= 8)
          a.setEnabled(
            j < 10 ? shelf.visible : j < 15 ? steps.visible : hoops.visible,
          );
        a.setTranslation(V(j === 3 ? obs.position.x : x, y, z + g.position.z));
      });
    }
    tiles.push({ g, set, ring, star, fan, obs });
  }
  function accelerate() {
    if (!running || finish || cooldown > 0) return;
    boost = 0.92;
    cooldown = 1.3;
    sound(460, 0.36, true);
  }
  function launch(speed = 5.6, lateral = 0) {
    if (running) return;
    running = true;
    start = null;
    warning = -1;
    c.buttons({ Boost: accelerate });
    b.setLinvel(V(lateral, 0.32, -speed), true);
    sound(625, 0.32, true);
  }
  function reset() {
    tiles.forEach(({ set }, i) => set(i));
    b.setTranslation(V(0, 1.65, 0), true);
    m.position.set(0, 1.65, 0);
    running = hit = false;
    finish = dx = dy = boost = bonus = rings = time = streak = 0;
    start = null;
    keys = {};
    bank = pitch = cooldown = 0;
    m.rotation.set(0, 0, 0);
    world.acc = 0;
    b.setLinvel(V(), true);
    c.hud(
      "P" + (player + 1) + " • Ready",
      "Swipe up to launch • drag to steer",
    );
    c.buttons({ Launch: () => launch() });
  }
  reset();
  function camera(dt = 0) {
    const p = m.position,
      v = b.linvel(),
      smooth = dt && !profile.motion ? 1 - Math.exp(-dt * 10) : 1;
    let fov =
      clamp(56 / cam.aspect, 58, 85) +
      (profile.motion ? 0 : clamp(-v.z - 5, 0, 4) * 2.4);
    cam.fov += (fov - cam.fov) * smooth;
    cam.updateProjectionMatrix();
    const pull = 1.48 + Math.max(0, -v.z - 5) * 0.052;
    eye.lerp(
      desired.set(
        p.x * 0.94 - v.x * 0.06,
        Math.min(p.y + 0.44, 3.8),
        p.z + pull,
      ),
      smooth,
    );
    eye.z = p.z + pull;
    look.lerp(
      pivot.set(p.x + v.x * 0.19, p.y - 0.19 + v.y * 0.16, p.z - 3.3),
      smooth,
    );
    aim(eye, look);
    if (!profile.motion) cam.rotateZ(bank * 0.14);
  }
  return {
    resize: () => camera(),
    key(k, on) {
      keys[k] = on;
      if (on && k === " ") {
        if (!running) launch();
        else accelerate();
      }
    },
    down(x, y) {
      start = { x, y, when: performance.now() };
    },
    move(x, y) {
      if (!start || !running) return;
      dx = clamp(((x - start.x) * profile.sensitivity) / 7200, -1, 1);
      dy = clamp(((start.y - y) * profile.sensitivity) / 7200, -1, 1);
    },
    up(x, y) {
      if (!running && start && y < start.y - 15) {
        let power = clamp(
          (start.y - y) / Math.max(95, performance.now() - start.when),
          0,
          1.7,
        );
        launch(4.8 + power * 1.6, clamp((x - start.x) * 0.009, -1.05, 1.05));
      }
      start = null;
      dx = dy = 0;
    },
    cancel() {
      keys = {};
      start = null;
      dx = dy = 0;
    },
    active: () => running,
    tick(dt) {
      if (!running) return;
      if (!profile.motion)
        wings.forEach(
          (wing, i) =>
            (wing.rotation.z = (i ? 1 : -1) * 0.035 * Math.sin(time * 9)),
        );
      if (finish) {
        if ((finish -= dt) <= 0) {
          if (c.local && !player) {
            player++;
            reset();
            camera();
            return;
          }
          const result = flightOutcome(c.mode, rings, time, hit, score[0]);
          let win = c.local
            ? score[0] === score[1]
              ? -1
              : +(score[1] > score[0])
            : +!result.won;
          c.end(
            c.local
              ? win < 0
                ? "Draw"
                : "P" + (win + 1) + " wins"
              : result.title,
            score[0],
            score[1],
            win,
            c.short ? 198 : 550,
          );
        }
        return;
      }
      time += dt;
      cooldown = Math.max(0, cooldown - dt);
      previous.copy(m.position);
      boost = Math.max(0, boost - dt);
      let x =
          dx +
          Number(!!(keys.d || keys.ArrowRight)) -
          Number(!!(keys.a || keys.ArrowLeft)),
        y =
          dy +
          Number(!!(keys.w || keys.ArrowUp)) -
          Number(!!(keys.s || keys.ArrowDown));
      world.step(
        dt,
        () => {
          const v = b.linvel(),
            p = b.translation(),
            speed = Math.max(0, -v.z);
          const assist = c.options.assist;
          let ahead = Infinity,
            route = 0,
            obstacleZ = 0,
            steer = x;
          for (let a of tiles) {
            let dz = p.z - (a.g.position.z - 2);
            if (dz < 0 || dz > 6 || dz > ahead) continue;
            if (
              p.y < 2.5 &&
              Math.abs(p.x + v.x * 0.16 - a.obs.position.x) < 0.62
            ) {
              ahead = dz;
              obstacleZ = a.g.position.z;
              route =
                Math.abs(a.obs.position.x) > 0.8
                  ? -Math.sign(a.obs.position.x)
                  : p.x > a.obs.position.x
                    ? 1
                    : -1;
              if (assist && Math.abs(x) < 0.2) steer = route * 0.48;
            }
          }
          if (ahead < 5.3 && warning !== obstacleZ && time > 1) {
            warning = obstacleZ;
            stamp(
              route > 0 ? "Dodge right →" : "← Dodge left",
              undefined,
              "red",
            );
          }
          const vertical = clamp(y, -1, 1),
            horizontal = clamp(steer, -1, 1);
          const fan =
            Math.floor(-p.z / 32) % 6 === 5
              ? 0
              : Math.max(0, 1 - Math.abs(((-p.z + 1) % 8) - 4) / 1.2);
          const lift = clamp(9.81 * (speed / 5) ** 2, 7.2, 11.25);
          const drag = 0.17 * speed * speed;
          const recovery =
            (speed < 4.45 ? 1.7 : 0) +
            Math.max(0, 0.78 - p.y) * 7 -
            Math.max(0, p.y - 2.96) * 6;
          const trim = assist ? 2.45 : 0.55;
          b.resetForces(true);
          b.addForce(
            V(
              (horizontal * 3.32 - v.x) * 5.7 +
                Math.sin(p.z * 1.7) * (0.51 + fan) -
                p.x * trim,
              lift +
                (vertical * 2.75 - v.y) * 5.3 +
                (1.68 - p.y) * trim +
                recovery +
                fan * 0.45,
              drag -
                4.25 -
                boost * 9.2 +
                vertical * 0.57 +
                Math.abs(horizontal) * 0.17 -
                Math.max(0, 4.4 - speed) * 2,
            ).multiplyScalar(0.1),
            true,
          );
        },
        () => (hit = true),
      );
      let p = m.position,
        d = -p.z;
      const velocity = b.linvel(),
        ease = 1 - Math.exp(-dt * 11);
      bank += (-velocity.x * 0.224 - bank) * ease;
      pitch +=
        (Math.atan2(velocity.y, Math.max(3, -velocity.z)) * 0.74 - pitch) *
        ease;
      m.rotation.set(pitch, -velocity.x * 0.086, bank, "YXZ");

      for (let a of tiles) {
        a.fan.rotation.y += dt * 6;
        a.star.rotation.y += dt * 4;
        if (a.g.position.z > p.z + 6)
          a.set(Math.round((-a.g.position.z - 5) / 8) + 8);
        const gap = p.z - a.g.position.z;

        if (a.ring.visible && gap <= 0 && previous.z >= a.g.position.z) {
          const u = clamp(
            (previous.z - a.g.position.z) / Math.max(0.00001, previous.z - p.z),
            0,
            1,
          );
          const r = Math.hypot(
            previous.x + (p.x - previous.x) * u - a.ring.position.x,
            previous.y + (p.y - previous.y) * u - a.ring.position.y,
          );
          a.ring.visible = false;
          if (r < 0.78) {
            if (a.star.material.color.getHex() === 0x2baffe) boost = 0.92;
            rings++;
            streak++;
            bonus += streak * 2;
            if (!player && streak === 10) c.badge(6);
            sound(810 + Math.min(streak, 8) * 85, 0.19);
            burst({ x: innerWidth * 0.5, y: innerHeight * 0.48 }, "#ffc629", 9);
            stamp(
              (r < 0.28 ? "Perfect! " : "Ring ") +
                (streak > 1 ? "×" + streak : "+" + (r < 0.28 ? 32 : 27)),
            );
            if (r < 0.28) bonus += 5;
          } else {
            streak = 0;
            if (r < 1) {
              bonus += 4;
              stamp("Near miss +4", undefined, "ink");
            }
          }
        }
      }
      camera(dt);
      score[player] = flight(d, rings, bonus);
      c.hud(
        env[Math.floor(d / 32) % 6] +
          " • " +
          Math.floor(d) +
          (limit === Infinity ? "" : "/" + limit) +
          " m • " +
          rings +
          (c.mode === "Rings" ? "/12" : "") +
          (rings === 1 ? " ring" : " rings"),
        (c.mode === "Time trial"
          ? Math.max(0, Math.ceil(32 - time))
          : Math.floor(time)) +
          "s • " +
          score[player] +
          " pts • " +
          (-velocity.z).toFixed(1) +
          " m/s" +
          (cooldown ? " • Boost " + cooldown.toFixed(1) : " • Boost ready"),
      );
      if (hit || d >= limit) {
        if (!hit)
          score[player] += Math.max(0, Math.round(15 - 10 * Math.abs(p.x)));
        if (hit) impact(m.position, false, 0.95);
        else {
          burst(m.position);
          stamp("Landed!");
        }
        finish = 0.68;
        sound(hit ? 165 : 860, 0.4, hit);
      }
    },
    dispose: () => world.dispose(),
  };
}
