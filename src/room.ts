import { tiles, pupil, batchRoom, namePlate } from "./furniture.js";
import { chalk, details } from "./classArt.js";
import { T, V, scene, profile, rand } from "./core.js";
import { mesh, box, cyl, group, orb, tex, flat } from "./art.js";
export function room(students = false, variant = 0) {
  const g = group(),
    fans = [],
    trees = [],
    wood = 0x975329,
    iron = 0x294142;
  box(g, 0, -0.83, -3, 9, 0.08, 12, tiles()).castShadow = false;
  box(g, 0, 1.3, -8, 9, 5, 0.1, 0xffdfa1);
  box(g, 4.5, 1, -3, 0.1, 5, 10, 0xf0ce98);
  box(g, 0, 3.45, -3, 9, 0.1, 11, 0xfff2d7).castShadow = false;
  box(g, 0, 1.2, -7.91, 5.2, 2.05, 0.1, wood);
  mesh(
    g,
    new T.PlaneGeometry(5, 1.87),
    tex((c) => chalk(c, variant)),
    0,
    1.2,
    -7.84,
  );
  box(g, 0.95, 0.24, -7.75, 0.28, 0.09, 0.1, iron);
  box(g, 0.61, 0.24, -7.75, 0.13, 0.032, 0.04, 0xffffff);
  let clock = cyl(g, 0, 2.72, -7.9, 0.32, 0.08, 0xfff8db);
  clock.rotation.x = 1.57;
  let needle = group(g, 0, 2.72, -7.84);
  box(needle, 0, 0.12, 0, 0.022, 0.24, 0.02, iron);
  box(g, 0.08, 2.72, -7.83, 0.15, 0.023, 0.02, iron);
  box(g, 3.49, 0.58, -7.87, 1.3, 2.8, 0.16, wood);
  orb(g, 3.9, 0.56, -7.73, 0.065, 0xe4bd43);
  box(g, -3.53, 1.4, -7.89, 1.4, 1.23, 0.18, 0xaa603c);
  trees.push(details(g));
  for (let j = 0; j < 4; j++) {
    let z = -6.7 + j * 2.6;
    box(g, -4.42, -0.28, z, 0.18, 1.2, 2.6, 0xabc2a4);
    box(g, -4.42, 2.98, z, 0.18, 1, 2.6, 0xffecbe);
    box(g, -4.42, 1.4, z - 1.2, 0.21, 2.4, 0.18, wood);
    for (let k = -2; k <= 2; k++)
      box(g, -4.4, 1.4, z + k * 0.41, 0.046, 2.3, 0.035, iron);
    box(g, -4.4, 1.37, z, 0.045, 0.038, 2.6, iron);

    box(g, -4.25, 0.33, z, 0.43, 0.12, 2.59, 0x824023);
    box(g, -4.29, 2.43, z, 0.27, 0.12, 2.59, 0x643310);
    let f = group(g, j % 2 ? -1.58 : 1.58, 2.54, z);
    fans.push(f);
    cyl(f, 0, 0.32, 0, 0.025, 1.03, iron);
    cyl(f, 0, 0, 0, 0.148, 0.11, iron);
    cyl(f, 0, -0.065, 0, 0.117, 0.025, 0xcb9659);
    for (let k = 0; k < 3; k++) {
      let a = group(f);
      a.rotation.y = k * 2.094;
      box(a, 0.54, 0, 0, 0.89, 0.033, 0.168, 0x4e3930, 0.048).rotation.x = 0.17;
    }
    box(g, 2.2, 3.33, z, 0.18, 0.08, 1.57, 0xffffff);
  }

  let planks = tex((c) => {
    c.fillStyle = "#a45a2d";
    c.fillRect(0, 0, 1024, 512);
    for (let j = 0; j < 3000; j++) {
      c.fillStyle = rand() < 0.5 ? "#ffe38338" : "#31090138";
      c.fillRect(rand() * 1024, rand() * 512, rand() * 200, rand() * 3);
    }
    for (let j = 0; j < 5; j++) {
      c.fillStyle = "#582909";
      c.fillRect(0, j * 109, 1024, 4);
    }
  });
  planks.wrapS = planks.wrapT = T.RepeatWrapping;
  let timber = new T.MeshStandardMaterial({ map: planks });
  let desks = [];
  let plate = namePlate();
  for (let j = 1; j <= 4; j++)
    for (let s of [-1, 1]) {
      let x = s * (variant === 4 ? 2 : 1.56),
        z = -1.41 * j;
      desks.push([x, z]);
      box(g, x, -0.047, z, 1.85, 0.095, 0.65, timber, 0.017);
      box(g, x, -0.34, z + 0.49, 1.8, 0.07, 0.28, timber);
      box(g, x, -0.183, z + 0.198, 1.76, 0.18, 0.096, 0x70361f);
      box(g, x, -0.24, z + 0.51, 1.84, 0.079, 0.11, iron);
      if (students) {
        let a = group(g, x, 0.02, z + 0.47);
        a.userData.stationary = true;
        pupil(a, j, s);
        box(a, 0, 0.08, 0, 0.41, 0.54, 0.25, 0x90badc, 0.08);
        orb(a, 0, 0.49, 0, 0.185, 0xac5a30);
        orb(a, 0, 0.565, 0.036, 0.183, 0x281b1c);
        box(
          a,
          0.46,
          -0.072,
          0,
          0.34,
          0.53,
          0.25,
          j % 2 ? 0x274e70 : 0xbc5038,
          0.08,
        );
      }
      box(g, x, 0.018, z, 0.24, 0.026, 0.3, j % 2 ? 0x20437c : 0x964531, 0.006);
      flat(g, x, 0.032, z, 0.148, 0.071, plate);
      box(g, x - 0.5, 0.093, z, 0.346, 0.016, 0.185, iron, 0.014);
      box(g, x - 0.5, 0.052, z + 0.092, 0.086, 0.046, 0.014, 0xe3cd95);
      cyl(g, x + 0.6, 0.255, z, 0.057, 0.016, 0x496675);
      cyl(g, x + 0.6, 0.07, z, 0.057, 0.019, 0x61878f);
      cyl(
        g,
        x + 0.6,
        0.15,
        z,
        0.055,
        0.3,
        new T.MeshStandardMaterial({
          color: 0xc2dddf,
          roughness: 0.29,
          metalness: 0.42,
        }),
      );
      cyl(g, x + 0.6, 0.311, z, 0.043, 0.04, iron);
      box(
        g,
        x - 0.5,
        0.044,
        z,
        0.34,
        0.09,
        0.18,
        j % 2 ? 0xe86639 : 0xffc141,
        0.03,
      );
    }
  const legs = new T.InstancedMesh(
    new T.BoxGeometry(0.047, 0.8, 0.047),
    new T.MeshStandardMaterial({ color: iron }),
    32,
  );
  let k = 0;
  for (let [x, z] of desks)
    for (let a of [-0.85, 0.85])
      for (let b of [-0.25, 0.46])
        legs.setMatrixAt(
          k++,
          new T.Matrix4().makeTranslation(x + a, -0.4, z + b),
        );
  g.add(legs);
  for (let j = 0; j < 2; j++) {
    box(g, 4, 0.38, -4 + j * 2, 0.65, 2.35, 1.8, wood);
  }
  box(g, -2, 0.02, -6.9, 1.65, 0.14, 0.68, wood);
  box(g, -2, -0.39, -6.9, 1.4, 0.72, 0.5, wood);
  let curtains = [];
  for (let j = 0; j < 4; j++) {
    let q = group(g, -4.1, 2.4, -7.76 + j * 2.6);
    for (let a = 0; a < 4; a++)
      box(
        q,
        (a % 2) * 0.039,
        -0.96,
        a * 0.096,
        0.053,
        1.94,
        0.102,
        a % 2 ? 0x3b9b87 : 0x408978,
      );
    curtains.push(q);
  }
  let dust = new T.Points(
    new T.BufferGeometry().setFromPoints(
      Array.from(
        {
          length: profile.particles ? 0 : profile.quality === "Low" ? 65 : 260,
        },
        () => V(rand() * 7 - 4, rand() * 3, -rand() * 8),
      ),
    ),
    new T.PointsMaterial({
      size: 0.011,
      transparent: true,
      opacity: 0.63,
      depthWrite: false,
      color: 0xfff4ce,
    }),
  );
  g.add(dust);
  batchRoom(g);
  return {
    g,
    desks,
    tick: (dt) => {
      if (profile.motion) return;
      fans.forEach((f) => (f.rotation.y += dt * 2));
      curtains.forEach(
        (q, i) =>
          (q.rotation.x = Math.sin(i + performance.now() * 0.002) * 0.076),
      );
      needle.rotation.z -= dt * 0.10472;
      dust.rotation.z = Math.sin(performance.now() * 0.00043) * 0.06;
      dust.position.y = Math.cos(performance.now() * 0.00086) * 0.086;
      trees.forEach(
        (t) => (t.position.z = -3 + Math.sin(performance.now() / 1650) * 0.065),
      );
    },
  };
}
