import { touch } from "./mobile.js";
import { contact } from "./contact.js";
import { vista } from "./vista.js";
import {
  T,
  V,
  scene,
  cam,
  screen,
  aim,
  profile,
  Game,
  ray,
  pointer,
  ui,
  clamp,
} from "./core.js";
import { desk, group, mesh, menuItem, tex, box, cyl, flat } from "./art.js";
import { room } from "./room.js";
export const names = [
  "Backbenchers",
  "Eraser Fight",
  "Notebook Wars",
  "Coin Football",
  "Book Cricket",
  "Paper Plane Challenge",
  "Hand Cricket",
];
export const tags = [
  "Aim. Throw. Don't Get Caught.",
  "Own the Desk.",
  "Draw. Fold. Strike.",
  "The Desk Is Your Stadium.",
  "Every Page Is a Chance.",
  "Fold It. Fly It. Beat the Distance.",
  "Outsmart Your Opponent.",
];
export function menu(open: (i: number) => void, enter = true): Game {
  let zoom = 0;
  let env = room(),
    view = vista(env.g),
    table = desk(1.44, 0.88),
    items = names.map((_, i) => menuItem(i, scene)),
    hits = items.map((m, i) => {
      let a = box(scene, 0, 0, 0, 0.21, 0.1, 0.19, 0xffffff);
      a.material.visible = false;
      a.castShadow = false;
      return a;
    });
  let shades = items.map(contact);
  table.traverse((o) => (o.receiveShadow = false));
  let labels = Array.from(ui.querySelectorAll<HTMLElement>(".label")),
    hover = -1,
    time = profile.motion ? 0 : enter ? 0.58 : 0.22,
    pos = V(),
    target = V(),
    mobile = false,
    scale = 1;
  let pencil = group();
  for (let i = 0; i < 2; i++) {
    let q = group(pencil, i * 0.019, 0, 0);
    cyl(q, 0, 0, 0, 0.008, 0.21, i ? 0xf5ac21 : 0xc83729, 6).rotation.x = 1.57;
    mesh(
      q,
      new T.ConeGeometry(0.008, 0.028, 7),
      0xffdda4,
      0,
      0,
      -0.119,
    ).rotation.x = -1.57;
    mesh(
      q,
      new T.ConeGeometry(0.0028, 0.009, 6),
      0x2a2732,
      0,
      0,
      -0.129,
    ).rotation.x = -1.57;
    for (let z of [0.092, 0.108])
      cyl(q, 0, 0, z, 0.0085, 0.004, 0xe6c992).rotation.x = 1.57;
    cyl(q, 0, 0, 0.1, 0.008, 0.021, 0x283641).rotation.x = 1.57;
  }

  const edge = group();
  for (let side of [-1, 1]) {
    let bolt = cyl(
      edge,
      side,
      0.001,
      0,
      0.009,
      0.002,
      new T.MeshStandardMaterial({
        color: 0x9b8870,
        roughness: 0.32,
        metalness: 0.43,
      }),
      20,
    );
    box(bolt, 0, 0.0012, 0, 0.013, 0.0003, 0.002, 0x391d12).rotation.y =
      side * 0.7;
  }
  const ruler = group();
  box(ruler, 0, 0.002, 0, 0.25, 0.004, 0.033, 0xd4964e, 0.001);
  flat(
    ruler,
    0,
    0.0042,
    0,
    0.25,
    0.033,
    tex(
      (c) => {
        c.fillStyle = "#ebbd71";
        c.fillRect(0, 0, 768, 100);
        c.fillStyle = "#392915";
        c.textAlign = "center";
        c.font = "bold 30px Georgia";
        for (let i = 0; i <= 100; i++) {
          let x = 24 + i * 7.2;
          c.fillRect(x, 0, 2, i % 10 === 0 ? 46 : i % 5 === 0 ? 34 : 19);
          if (i % 10 === 0) c.fillText(String(i / 10), x, 83);
        }
      },
      768,
      100,
    ),
  );
  ruler.rotation.y = 1.19;
  const centers = items.map(() => ({ x: 0, y: 0 }));
  function layout() {
    view.resize();
    mobile = cam.aspect < 0.91;
    let aspect = cam.aspect;
    let h = mobile ? 1.14 : Math.max(0.69, 1.42 / aspect),
      w = h * aspect;
    scale = Math.min(1, w / (mobile ? 0.8 : 1.37), mobile ? 1 : h / 0.764);

    pos.set(0, h * 1.31, h * 0.59);
    target.set(0, 0, -0.035);
    aim(pos, target);
    let near = pointer(innerWidth / 2, innerHeight * 1.06).z,
      far = pointer(innerWidth / 2, innerHeight * (mobile ? 0.207 : 0.245)).z;
    table.scale.set((w * 1.27) / 1.44, 1, (near - far) / 0.88);
    table.position.z = (near + far) / 2;
    let corner = pointer(
      innerWidth * 0.033,
      innerHeight * (mobile ? 0.231 : 0.272),
    );
    edge.position.z = corner.z;
    edge.children.forEach((m, i) => (m.position.x = (i ? -1 : 1) * corner.x));
    edge.children.forEach((m) => m.scale.setScalar(scale));
    ruler.visible = !mobile && aspect > 1.25;
    ruler.position.copy(pointer(innerWidth * 0.996, innerHeight * 0.867));
    ruler.scale.setScalar(scale);
    pencil.position.set(-w * 0.444, 0.012, h * 0.243);
    pencil.rotation.y = -0.34;
    pencil.scale.setScalar(mobile ? 0.44 : 1);
    // Reserve the actual measured navigation strip, including the home indicator.
    const navTop = ui.querySelector("nav").getBoundingClientRect().top;
    const compress =
      touch && !mobile
        ? Math.min(
            1,
            Math.max(
              0.74,
              ((navTop - 26) / innerHeight - 0.245) / (0.811 - 0.245),
            ),
          )
        : 1;
    scale *= compress;
    items.forEach((m, i) => {
      let row = mobile ? (i < 4 ? Math.floor(i / 2) : 2) : i < 4 ? 0 : 1,
        cols = mobile ? (row === 2 ? 3 : 2) : row ? 3 : 4,
        col = i - (mobile ? row * 2 : row * 4);
      let px =
          0.5 +
          ((col + 0.5) / cols - 0.5) * (mobile ? 0.94 : row ? 0.75 : 0.93),
        py = mobile ? [0.318, 0.519, 0.699][row] : [0.395, 0.681][row];
      py = 0.245 + (py - 0.245) * compress;
      centers[i] = { x: px * innerWidth, y: py * innerHeight };
      let p = pointer(px * innerWidth, py * innerHeight);
      m.position.copy(p);
      m.scale.multiplyScalar(scale / (m.userData.scale || 1));
      m.userData.scale = scale;
      hits[i].position.copy(p);
      hits[i].scale.setScalar(scale);
      shades[i].position.set(p.x, 0.00038, p.z);
      shades[i].scale.setScalar(scale);
      let l = labels[i];
      l.style.left = px * 100 + "%";
      l.style.top = (py + (mobile ? 0.088 : 0.13 * compress)) * 100 + "%";
      l.style.setProperty("--r", [-3, 2, -2, 3, -2, 1.5, -3][i] + "deg");
    });
  }
  function select(i) {
    hover = i;
    if (i >= 0) ui.querySelector("#deskCue")?.remove();
    document.body.style.cursor = i < 0 ? "" : "pointer";
    labels.forEach((l, j) => l.classList.toggle("lit", i === j));
    let tip = ui.querySelector("#tip");
    if (tip) tip.textContent = tags[i] || "Pick a game";
  }
  labels.forEach((l, i) => {
    l.onpointerenter = () => select(i);
    l.onpointerleave = () => select(-1);
    let x = 0,
      y = 0,
      moved = false;
    l.onpointerdown = (e) => {
      x = e.clientX;
      y = e.clientY;
      moved = false;
    };
    l.onpointermove = (e) => {
      if (
        e.pointerType === "touch" &&
        Math.hypot(e.clientX - x, e.clientY - y) > 16
      )
        moved = true;
    };
    l.onclick = (e) => {
      if (!e.detail || !moved) open(i);
    };
  });
  function pick(x, y) {
    pointer(x, y);
    const hit = hits.indexOf(
      ray.intersectObjects(hits, false)[0]?.object as any,
    );
    if (!touch || hit >= 0) return hit;
    let near = -1,
      distance = 34;
    labels.forEach((l, i) => {
      const d = Math.hypot(x - centers[i].x, y - centers[i].y);
      if (d < distance) {
        near = i;
        distance = d;
      }
    });
    return near;
  }
  return {
    resize: layout,
    cancel() {
      select(-1);
    },
    move(x, y) {
      select(pick(x, y));
    },
    up(x, y) {
      let i = pick(x, y);
      if (i >= 0) open(i);
      else time = 0;
    },
    down(x, y) {
      select(pick(x, y));
      time = 0;
      aim(pos, target);
    },
    active: () => time > 0 || !touch,
    tick(dt) {
      env.tick(dt);
      time = Math.max(0, time - dt);
      let k = time * time;
      view.draw(dt, k > 0.05);
      aim(
        pos.clone().lerp(V(0, 1.21, 0.88), k),
        target.clone().lerp(V(0, 0.7, -4), k),
      );
      if (profile.motion) delete ui.dataset.chosen;
      let chosen = Number(ui.dataset.chosen);
      if (!Number.isNaN(chosen) && !profile.motion) {
        zoom = Math.min(1, zoom + dt * 2.5);
        let v = items[chosen].position;
        aim(
          pos.clone().lerp(v.clone().add(V(0, 0.33, 0.18)), zoom),
          target.clone().lerp(v, zoom),
        );
        hover = chosen;
        if (zoom === 1) delete ui.dataset.chosen;
      }
      items.forEach((m, i) => {
        m.position.y +=
          ((hover === i ? 0.027 : 0) - m.position.y) * Math.min(1, dt * 12);
        shades[i].position.x = m.position.x + m.position.y * 0.68;
        shades[i].position.z = m.position.z + m.position.y * 0.36;
        shades[i].material.opacity = 0.82 - m.position.y * 13;
      });
    },
    dispose() {
      view.dispose();
      document.body.style.cursor = "";
    },
  };
}
