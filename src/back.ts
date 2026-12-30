import { burst, stamp, hit as impact } from "./feedback.js";
import {
  T,
  V,
  cam,
  aim,
  profile,
  Game,
  Context,
  scene,
  clamp,
  sound,
  screen,
} from "./core.js";
import { group, box, mesh, cyl, orb, desk, ball } from "./art.js";
import { Physics, R } from "./physics.js";
import { room } from "./room.js";
import { basket } from "./rules.js";
export default function back(c: Context): Game {
  let lab = [
      "Classroom",
      "Science lab",
      "Library",
      "Canteen",
      "Exam hall",
    ].indexOf(c.level),
    env = room(true, lab),
    w = new Physics(),
    bin = group(),
    teacher = group(scene, 0.91, 0, -7.1),
    head = group(teacher, 0, 0.97, 0);
  desk(2, 1.14);
  orb(head, 0, 0.082, -0.229, 0.103, 0x211819);
  box(teacher, 0, 0.36, -0.209, 0.103, 1, 0.018, 0xe7aa45).rotation.z = 0.36;
  box(teacher, 0, 0.36, 0.209, 0.094, 0.95, 0.017, 0xf6bb59).rotation.z = -0.36;
  cyl(teacher, 0, 0.812, 0, 0.104, 0.16, 0xad6237);
  for (let side of [-1, 1]) {
    orb(head, 0.19 * side, 0, 0, 0.052, 0xad6237);
    orb(head, 0.193 * side, -0.038, 0.018, 0.022, 0xffca5f);
  }

  box(teacher, 0, 0.31, 0, 0.46, 0.98, 0.32, 0x117264, 0.112);
  orb(head, 0, 0, 0, 0.22, 0xad6237);
  orb(head, 0, 0.099, -0.05, 0.22, 0x211819);
  for (let s of [-1, 1]) orb(head, 0.085 * s, 0.01, 0.196, 0.028, 0x221518);
  let arm = box(teacher, 0.33, 0.62, 0, 0.13, 0.62, 0.13, 0xcf7944, 0.05);
  box(teacher, -0.27, 0.55, 0.23, 0.34, 0.38, 0.05, 0xc84b28).rotation.z = 0.3;
  for (let [x, z] of env.desks) w.wall(x, 0.43, z + 0.47, 0.37, 1, 0.25);
  w.wall(0, -0.82, -4, 9, 0.1, 10);
  w.wall(0, -0.04, 0, 2, 0.08, 0.74);
  w.wall(0, 1, -8, 9, 6, 0.14);
  for (let s of [-1, 1]) w.wall(s * 4.4, 1, -4, 0.12, 6, 10);
  for (let [x, z] of env.desks) w.wall(x, -0.04, z, 1.85, 0.08, 0.65);
  if (lab > 0) {
    let z = -1 - lab * 0.43;
    box(scene, -0.48, 0.41, z, 0.53, 0.82, 0.29, 0x996040);
    w.wall(-0.48, 0.41, z, 0.53, 0.82, 0.29);
  }
  mesh(
    bin,
    new T.CylinderGeometry(0.28, 0.26, 0.74, 32, 1, true),
    new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0x166b69 }),
    0,
    0.22,
    0,
  );
  mesh(
    bin,
    new T.TorusGeometry(0.28, 0.022, 12, 36).rotateX(1.57),
    0xffb623,
    0,
    0.6,
    0,
  );
  cyl(bin, 0, -0.136, 0, 0.26, 0.026, 0x103136);
  cyl(bin, 0, -0.47, 0, 0.18, 0.66, 0x174647);
  cyl(bin, 0, -0.77, 0, 0.27, 0.05, 0x173635);
  let board;
  if (c.mode === "Trick shot") {
    box(bin, 0, 0.94, -0.43, 1.05, 0.92, 0.048, 0x245342, 0.04);
    box(bin, 0, 0.94, -0.397, 0.41, 0.42, 0.014, 0xffd052);
    box(bin, 0, 0.94, -0.387, 0.36, 0.37, 0.013, 0x286455);
    board = w.wall(0, 1, 0, 1.05, 0.92, 0.048);
  }
  let walls = Array.from({ length: 24 }, (_, i) =>
    w.wall(0, 0, 0, 0.077, 0.76, 0.028, (i * Math.PI) / 12),
  );
  let m = ball(scene),
    origin = V(0, 0.54, -0.34),
    b = w.body(
      m,
      0,
      0.54,
      -0.34,
      R.ColliderDesc.ball(0.035),
      0.009,
      0.32,
      0.53,
    );
  const dots = new T.InstancedMesh(
    new T.SphereGeometry(0.021, 10, 7),
    new T.MeshBasicMaterial(),
    39,
  );
  dots.count = 0;
  dots.frustumCulled = false;
  scene.add(dots);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  let tilt = 0;
  const trialEvents = new R.EventQueue(true);
  let preview: Uint8Array,
    dirty = false,
    warning = false,
    react = 0,
    landed = false,
    reload = false;
  let windVector = V(),
    spin = V(),
    launchVelocity = V();
  let time = 0,
    t = 0,
    shots = 0,
    turn = 0,
    throws = [0, 0],
    scores = [0, 0],
    caught = [0, 0],
    combo = [0, 0],
    start,
    flying = false,
    bounced = false,
    risk = false,
    tip = "",
    delay = 0,
    state = 0,
    done = false;
  let timed = c.mode === "Time attack",
    limit = c.short ? 3 : 10;
  function reset() {
    b.setEnabled(false);
    w.acc = 0;
    landed = reload = false;
    b.setTranslation(origin, true);
    m.position.copy(origin);
    m.visible = true;
    m.quaternion.identity();
    flying = false;
    start = null;
    dots.count = 0;
    bin.position.set(
      [0, 0.48, -0.42, 0.28][shots % 4],
      0,
      -[3.4, 4.4, 5.5, 3.9][shots % 4],
    );
    board?.setTranslation(V(bin.position.x, 0.94, bin.position.z - 0.43));
    walls.forEach((wall, i) =>
      wall.setTranslation(
        V(
          bin.position.x + 0.28 * Math.sin((i * Math.PI) / 12),
          0.22,
          bin.position.z + 0.28 * Math.cos((i * Math.PI) / 12),
        ),
      ),
    );
  }
  reset();
  function launch(body: R.RigidBody) {
    body.setEnabled(true);
    body.setTranslation(origin, true);
    body.setLinvel(launchVelocity, true);
    body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    body.setAngvel(spin, true);
  }
  function air(body: R.RigidBody) {
    const p = body.translation(),
      v = body.linvel(),
      fan = Math.exp(-((p.z + 3.88) ** 2) / 0.61);
    const gust =
      (shots % 2 ? -1 : 1) *
      (0.28 + 0.68 * fan + 0.09 * Math.sin(p.z * 3 + shots));
    windVector
      .set(v.x, v.y, v.z)
      .multiplyScalar(1 - (0.065 + 0.009 * Math.hypot(v.x, v.y, v.z)) / 60);
    windVector.x += gust / 60;
    windVector.y += (fan * 0.32) / 60;
    body.setLinvel(windVector, true);
  }
  // Simulate a throw on a disposable copy, including rim and backboard contacts.
  function predict() {
    dirty = false;
    const trial = R.World.restoreSnapshot(preview),
      paper = trial.getRigidBody(b.handle);
    let through = false,
      bank = false;
    try {
      launch(paper);
      for (let i = 0; i < 78; i++) {
        const previous = paper.translation();
        air(paper);
        trial.step(trialEvents);
        trialEvents.drainCollisionEvents((a, b, on) => {
          if (on) bank = true;
        });
        const q = paper.translation();
        if (i % 2 === 1) {
          const index = i >> 1,
            scale = index % 3 ? 0.66 : 1;
          dots.setMatrixAt(
            index,
            matrix.makeScale(scale, scale, scale).setPosition(q.x, q.y, q.z),
          );
          dots.setColorAt(index, color.set(bank ? 0x7ce4ff : 0xffdf69));
          dots.count = index + 1;
        }
        if (basket(previous, q, bin.position.x, bin.position.z)) {
          through = true;
          break;
        }
        if (q.y < -0.24) break;
      }
    } finally {
      trial.free();
    }
    const clean = through && (c.mode !== "Trick shot" || bank);
    if (clean)
      for (let j = 0; j < dots.count; j++)
        dots.setColorAt(j, color.set(0x5df8b2));
    dots.instanceMatrix.needsUpdate = true;
    if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
    tip = clean
      ? bank
        ? "Bank lined up!"
        : "On target • release!"
      : through
        ? "Use the backboard"
        : "Adjust reach • wind " + (shots % 2 ? "←" : "→");
  }
  function move(x, y) {
    if (!start) return;
    let size = Math.min(innerHeight, innerWidth),
      strength = clamp((start.y - y) / size, 0, 0.76);
    dots.count = 0;
    dirty = strength > 0.035;
    if (!dirty) {
      tip = "Swipe up to throw";
      return;
    }
    const distance = -bin.position.z + origin.z;
    const lateral = clamp(((x - start.x) / size) * 4.55, -2.8, 2.8);
    launchVelocity.set(
      lateral,
      4.34 + (strength - 0.35) * 1.6,
      (-distance / 0.84) * (1.045 + 1.46 * (strength - 0.35)),
    );
    spin.set(-10 - strength * 12, lateral * 5, 2.4 - lateral * 3);
    tip = "Aiming…";
  }
  function end() {
    if (done) return;
    done = true;
    let winner = c.local
      ? caught.includes(3)
        ? 1 - caught.indexOf(3)
        : scores[0] === scores[1]
          ? -1
          : +(scores[1] > scores[0])
      : +(caught[0] >= 3 || scores[0] < (c.short ? 100 : 300));
    c.end(
      c.local
        ? winner < 0
          ? "Draw"
          : "P" + (winner + 1) + " wins"
        : winner
          ? "Detention!"
          : "Top of the class",
      scores[0],
      scores[1],
      winner,
      limit * 120,
    );
  }
  function finish(hit) {
    if (hit && (c.mode !== "Trick shot" || bounced)) {
      combo[turn]++;
      let n =
        (-bin.position.z > 5 ? 200 : bounced ? 150 : 100) +
        (combo[turn] - 1) * 25 +
        (risk ? 50 : 0);
      scores[turn] += n;
      if (turn === 0 && combo[turn] === 3) c.badge(1);
      let tag = bounced ? "BANK" : -bin.position.z > 5 ? "LONG SHOT" : "BASKET";
      tip =
        tag +
        " +" +
        n +
        (risk ? " • Risk bonus" : "") +
        (combo[turn] > 1 ? " • Combo ×" + combo[turn] : "");
      const rim = bin.position.clone().setY(0.62);
      burst(rim);
      stamp(tag + " +" + n, rim);
      sound(390, 0.2, true);
      sound(740, 0.33);
    } else {
      combo[turn] = 0;
      tip = hit ? "Bounce it first!" : "Miss • try again";
      sound(133, 0.2);
    }
    shots++;
    throws[turn]++;
    if (c.local) turn = 1 - turn;
    delay = 0.85;
    reload = true;
    flying = false;
    m.visible = false;
  }
  return {
    resize() {
      cam.fov = Math.max(54, Math.min(79, 44 / cam.aspect));
      cam.updateProjectionMatrix();
      aim(V(0, 0.83, 0.83), V(0, -0.12, -4));
    },
    down(x, y) {
      if (!delay && !flying) {
        start = { x, y };
        preview = w.w.takeSnapshot();
      }
    },
    move,
    up(x, y) {
      if (!start) return;
      move(x, y);
      start = null;
      if (!dirty) {
        tip = "";
        return;
      }
      dirty = false;
      dots.count = 0;
      if (state === 5) {
        tip = "Caught!";
        combo[turn] = 0;
        react = 1.2;
        stamp("Caught!", undefined, "red");
        caught[turn]++;
        delay = 1.2;
        sound(103, 0.46, true);
        return;
      }
      risk = state === 4;
      t = 0;
      bounced = false;
      launch(b);
      flying = true;
      tip = "";
      sound(441, 0.24, true);
    },
    cancel() {
      dirty = false;
      if (start) tip = "";
      start = null;
      dots.count = 0;
    },
    tick(dt) {
      if (done) return;
      env.tick(dt);
      if (start && dirty) predict();
      react = Math.max(0, react - dt);
      time += dt;
      const targetTilt = !profile.motion && (start || flying) ? 1 : 0;
      tilt += (targetTilt - tilt) * (1 - Math.exp(-dt * 10));
      if (tilt > 0.0001) aim(V(0, 0.83, 0.83), V(0, -0.12 + tilt * 0.86, -4));

      let phase = time % 13;
      state =
        phase < 4
          ? 0
          : phase < 6
            ? 1
            : phase < 8
              ? 2
              : phase < 9
                ? 3
                : phase < 11
                  ? 4
                  : 5;
      if (state === 4 && !warning) {
        warning = true;
        sound(345, 0.15);
        stamp("Turning…", undefined, "red");
      }
      if (state === 0) warning = false;
      teacher.rotation.y =
        state === 5
          ? 0
          : state === 4
            ? (11 - phase) * 0.785
            : state === 0
              ? Math.PI
              : 1.57;
      teacher.position.x =
        1.16 + (state === 2 ? Math.sin((phase - 6) * 3) * 0.6 : 0);
      arm.rotation.z = state === 0 ? Math.sin(time * 6) * 0.4 : 2.8;
      head.rotation.y = state === 4 ? -0.42 * Math.sin((phase - 9) * 1.57) : 0;
      head.rotation.z = react
        ? Math.sin(react * 16) * 0.38
        : state === 1
          ? 0.16
          : 0;
      if (react) {
        teacher.rotation.y = 0;
        arm.rotation.z = -0.8 + 0.35 * Math.sin(react * 16);
      }
      if (!flying && !delay && !profile.motion) {
        m.rotation.y += dt * 0.74;
        m.position.y = origin.y + 0.005 * Math.sin(time * 3);
      }
      if (delay) {
        delay = Math.max(0, delay - dt);
        if (!delay) {
          tip = "";
          if (reload) reset();
        }
      }
      if (
        (timed && time >= 60 && !flying && !delay) ||
        (!delay &&
          (Math.max(...caught) >= 3 || (!timed && throws[turn] >= limit)))
      ) {
        end();
        return;
      }
      if (flying) {
        t += dt;
        w.step(
          dt,
          () => air(b),
          () => {
            if (landed) return;
            if (!bounced) impact(m.position, false, 0.45);
            bounced = true;
          },
          () => {
            if (
              basket(
                w.items[0].last,
                b.translation(),
                bin.position.x,
                bin.position.z,
              )
            )
              landed = true;
          },
        );
        const q = b.translation();
        if (landed) finish(true);
        else if (t > 3 || q.y < -0.3) finish(false);
      }
      c.hud(
        "P" +
          (turn + 1) +
          " • " +
          scores[turn] +
          " pts   " +
          (timed
            ? Math.max(0, Math.ceil(60 - time)) + "s"
            : Math.max(0, limit - throws[turn]) + " balls") +
          " • Caught " +
          caught[turn] +
          "/3",
        [
          "Writing",
          "Reading",
          "Walking",
          "Thinking",
          "Turning…",
          "STOP • Watching!",
        ][state] +
          "   " +
          (tip || "Swipe up about 35% • wind " + (shots % 2 ? "←" : "→")),
      );
    },
    dispose() {
      trialEvents.free();
      w.dispose();
    },
  };
}
