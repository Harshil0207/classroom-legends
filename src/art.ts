import { fibre, wing, gestures, science } from "./prints.js";
import { oak, brass, path } from "./finish.js";
import { T, V, rand, scene, profile, shared } from "./core.js";
type Obj = T.Object3D;
export function group(p: Obj = scene, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
export function tex(
  draw: (c: CanvasRenderingContext2D) => void,
  w = 1024,
  h = 512,
) {
  let a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  draw(a.getContext("2d"));
  let t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function mesh(
  p: Obj,
  geo: T.BufferGeometry,
  color: any,
  x = 0,
  y = 0,
  z = 0,
) {
  let m = new T.Mesh(
    geo,
    color.isMaterial
      ? color
      : new T.MeshStandardMaterial(
          color.isTexture ? { map: color } : { color },
        ),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
export function box(p, x, y, z, w, h, d, c, r = 0) {
  if (!r)
    return mesh(
      p,
      shared("box" + [w, h, d], () => new T.BoxGeometry(w, h, d)),
      c,
      x,
      y,
      z,
    );
  let s = new T.Shape(),
    a = w / 2,
    b = d / 2;
  r = Math.min(a, b, r);
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  let k = Math.min(h * 0.21, r * 0.4);
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: h - 2 * k,
      bevelSize: k,
      bevelThickness: k,
      bevelSegments: 2,
      curveSegments: 4,
    })
      .translate(0, 0, -h / 2)
      .rotateX(-Math.PI / 2),
    c,
    x,
    y,
    z,
  );
}
export const cyl = (p, x, y, z, r, h, c, n = 32) =>
  mesh(
    p,
    shared("cyl" + [r, h, n], () => new T.CylinderGeometry(r, r, h, n)),
    c,
    x,
    y,
    z,
  );
export function orb(p, x, y, z, r, c) {
  return mesh(
    p,
    shared("orb" + r, () => new T.SphereGeometry(r, 16, 12)),
    c,
    x,
    y,
    z,
  );
}
export function flat(p, x, y, z, w, d, c) {
  return mesh(
    p,
    shared("flat" + [w, d], () =>
      new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2),
    ),
    c,
    x,
    y,
    z,
  );
}
export function grain(c, n = 16000) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = rand() < 0.5 ? "#44150016" : "#ffffff29";
    c.fillRect(rand() * 1024, rand() * 512, rand() * 2, 1.4);
  }
}
export function wood() {
  return shared("oak", () =>
    tex(
      oak,
      profile.quality === "Low" ? 1024 : 1728,
      profile.quality === "Low" ? 640 : 1056,
    ),
  );
}
export function desk(w = 1.2, d = 0.6) {
  let p = group();
  box(p, 0, -0.038, 0, w, 0.048, d, 0x653318, 0.012);
  box(p, 0, -0.011, 0, w, 0.019, d, 0xab622f, 0.007);
  flat(p, 0, 0, 0, w, d, wood());
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let x = i * (w / 2 - 0.035),
        z = j * (d / 2 - 0.035);
      cyl(p, x, 0.001, z, 0.008, 0.002, brass(0x99877a));
      box(p, x, 0.002, z, 0.012, 0.001, 0.002, 0x241c17).rotation.y = 0.6;
      box(p, x, -0.39, z, 0.034, 0.7, 0.034, 0x344144);
    }
  return p;
}
export function ball(p) {
  let g = new T.IcosahedronGeometry(0.035, 5),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let v = V().fromBufferAttribute(a, i);
    v.multiplyScalar(0.96 + 0.12 * Math.sin(v.x * 973 + v.y * 413 + v.z * 642));
    a.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return mesh(
    p,
    g,
    new T.MeshStandardMaterial({
      color: 0xfffaf1,
      flatShading: true,
      roughness: 1,
      map: tex((c) => {
        c.fillStyle = "#fffcee";
        c.fillRect(0, 0, 1024, 512);
        grain(c);
        c.fillStyle = "#6388b078";
        for (let y = 0; y < 512; y += 48) c.fillRect(0, y, 1024, 3);
        c.fillStyle = "#d9838488";
        c.fillRect(670, 0, 5, 512);
      }),
    }),
  );
}
export function eraser(
  p,
  col = 0x177cb5,
  w = 0.082,
  d = 0.04,
  h = 0.024,
  round = false,
) {
  let g = group(p);
  if (round) {
    cyl(g, 0, 0, 0, w / 2, h, col);
    cyl(g, 0, 0.001, 0, w * 0.32, h, 0xffedba);
    return g;
  }
  box(g, 0, 0, 0, w, h, d, 0xfff5de, 0.005);
  box(g, -w * 0.08, 0, 0, w * 0.68, h + 0.001, d + 0.001, col, 0.002);
  flat(
    g,
    -0.08 * w,
    h / 2 + 0.00086,
    0,
    w * 0.66,
    d,
    tex((c) => {
      c.fillStyle = "#fff";
      c.fillRect(0, 42, 1024, 16);
      c.fillRect(0, 452, 1024, 18);
      c.fillStyle = "#ffcb44";
      c.fillRect(0, 68, 1024, 22);
      c.fillRect(0, 423, 1024, 22);
      c.fillStyle = "#fff9d9";
      c.font = "italic 900 244px Arial";
      c.textAlign = "center";
      c.fillText("BOLD", 512, 303);
      c.font = "bold 84px Arial";
      c.fillText("D U S T   F R E E", 512, 412);
      grain(c);
    }),
  ).material.transparent = true;
  return g;
}
export function coin(p, r = 0.023, col = 0xd69932) {
  let g = group(p),
    metal = brass(col);
  cyl(g, 0, 0, 0, r, 0.005, metal, 48);
  mesh(
    g,
    new T.TorusGeometry(r * 0.9, 0.00085, 6, 48).rotateX(-Math.PI / 2),
    metal,
    0,
    0.0026,
  );
  flat(
    g,
    0,
    0.0027,
    0,
    r * 1.62,
    r * 1.62,
    shared("coin" + profile.skin, () =>
      tex((c) => {
        c.fillStyle = "#5a351f";
        for (let i = 0; i < 44; i++) {
          c.save();
          c.translate(256, 256);
          c.rotate((i * Math.PI) / 22);
          c.fillRect(-4, 231, 8, 21);
          c.restore();
        }
        c.shadowColor = "#ffe6a5";
        c.shadowOffsetX = 6;
        c.shadowOffsetY = 6;
        c.textAlign = "center";
        c.font = "bold 345px Georgia";
        c.fillText(profile.skin ? "★" : "1", 256, 343);
        c.font = "bold 64px Arial";
        c.fillText("• 1998 •", 256, 424);
      }, 512),
    ),
  ).material.transparent = true;
  return g;
}
export function plane(p, col = 0xfffaf0, ruled = false, menu = false) {
  const print = menu ? tex(wing, 512, 1024) : null;
  let g = group(p);
  for (let s of [-1, 1]) {
    let geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0,
          0,
          -0.12,
          s * 0.007,
          0.018,
          0.084,
          s * 0.093,
          0.032,
          0.098,
          0,
          0,
          -0.12,
          0,
          -0.016,
          0.08,
          s * 0.007,
          0.018,
          0.084,
        ],
        3,
      ),
    );
    geo.setAttribute(
      "uv",
      new T.Float32BufferAttribute(
        [0, 1, 0.01, 0.01, 1, 0, 0, 1, 0, 0, 0.01, 0.01],
        2,
      ),
    );
    geo.computeVertexNormals();
    mesh(
      g,
      geo,
      new T.MeshStandardMaterial({
        color: col,
        map: print,
        side: T.DoubleSide,
      }),
    );
    if (ruled)
      for (let k = 1; k < 9; k++) {
        let z = -0.12 + 0.023 * k,
          x = k * 0.005;
        let crease = box(
          g,
          s * x,
          0.001 + k * 0.0035,
          z,
          0.008 * k,
          0.0007,
          0.0014,
          0x346fbb,
        );
        crease.rotation.z = s * 0.16;
      }
    let line = box(g, s * 0.043, 0.017, -0.005, 0.003, 0.001, 0.21, 0x3985be);
    line.rotation.order = "YXZ";
    line.rotation.y = s * 0.4;
    line.rotation.x = -0.146;
  }
  return g;
}
export function tank(c, x, y, col, r = 1) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.strokeStyle = c.fillStyle = col;
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(-51, -9, 102, 32, 16);
  c.stroke();
  for (let a = -32; a <= 32; a += 16) {
    c.beginPath();
    c.arc(a, 7, 5, 0, 7);
    c.stroke();
  }
  c.fillRect(-31, -31, 57, 22);
  c.fillRect(23, -26, 53, 7);
  c.fillRect(-14, -38, 20, 8);
  c.restore();
}
export function paper(c) {
  c.fillStyle = "#fff9e9";
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "#8eb4d1";
  for (let i = 52; i < 512; i += 26) c.fillRect(0, i, 1024, 1.5);
  c.fillStyle = "#e98280";
  for (let i of [72, 584]) c.fillRect(i, 0, 2, 512);
  let g = c.createLinearGradient(470, 0, 562, 0);
  g.addColorStop(0, "#53260000");
  g.addColorStop(0.47, "#53260035");
  g.addColorStop(0.5, "#53260077");
  g.addColorStop(1, "#53260000");
  c.fillStyle = g;
  c.fillRect(470, 0, 92, 512);
  grain(c);
}
export function book(p, open = false) {
  let g = group(p),
    w = open ? 0.26 : 0.145;
  box(g, 0, 0.003, 0, w, 0.006, 0.18, 0x073e57, 0.004);
  box(g, 0, 0.013, 0, w - 0.004, 0.015, 0.174, 0xdbc8a1, 0.002);
  for (let i = 0; i < 3; i++)
    box(
      g,
      0,
      0.019 + i * 0.002,
      0,
      w - 0.003 + i * 0.0006,
      0.0016,
      0.175 + i * 0.0008,
      i % 2 ? 0xe7d7bb : 0xffefce,
      0.001,
    );
  if (!open) {
    box(g, 0, 0.0244, 0, w, 0.0013, 0.18, 0x0a3559, 0.001);
    box(g, -w / 2, 0.014, 0, 0.007, 0.022, 0.179, 0x0a3559, 0.003);
  } else {
    for (let s of [-1, 1])
      box(g, s * 0.064, 0.024, 0, 0.126, 0.001, 0.18, 0xfff5d4);
  }

  box(g, 0.032, 0.014, 0.056, 0.014, 0.002, 0.105, 0xc42721);
  const cover = flat(
    g,
    0,
    0.0258,
    0,
    w,
    0.18,
    tex(
      (c) => {
        if (open) {
          paper(c);
          tank(c, 206, 151, "#164284", 2);
          tank(c, 340, 361, "#164284", 1.4);
          c.save();
          c.translate(1024, 0);
          c.scale(-1, 1);
          tank(c, 202, 331, "#ba3224", 2.2);
          tank(c, 352, 137, "#ba3224", 1.3);
          c.restore();
          c.setLineDash([14, 12]);
          path(
            c,
            "M358 106Q530 22 685 197M425 331Q590 195 731 267",
            "#274482",
            6,
          );
          c.setLineDash([]);
          path(
            c,
            "M732 180L755 214L794 204L773 240L811 275L751 258L709 290L716 240L684 222L728 219Z",
            "#ce452c",
            6,
          );
          c.fillStyle = "#233b5a";
          for (let i = 0; i < 10; i++) c.fillRect(502, i * 52 + 10, 20, 14);
          fibre(c);
          return;
        }
        science(c);
      },
      open ? 1024 : 640,
      open ? 512 : 800,
    ),
  );
  if (open) {
    let sheet = new T.PlaneGeometry(w, 0.18, 40, 1).rotateX(-Math.PI / 2);
    let positions = sheet.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      let u = Math.abs(positions.getX(i)) / (w / 2);
      positions.setY(i, 0.008 * Math.sin(u * Math.PI) ** 0.65);
    }
    sheet.computeVertexNormals();
    cover.geometry = sheet;
    let loops = new T.InstancedMesh(
      new T.TorusGeometry(0.006, 0.001, 5, 16).rotateX((Math.PI / 2) * 0.24),
      brass(0xd5cfc1),
      10,
    );
    for (let i = 0; i < 10; i++)
      loops.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(0, 0.026, -0.084 + i * 0.0183),
      );
    g.add(loops);
  }
  return g;
}
export function card(p) {
  let g = group(p);
  for (let j = 0; j < 3; j++)
    box(
      g,
      0,
      0.0015 + j * 0.003,
      0,
      0.176,
      0.0028,
      0.116,
      j === 1 ? 0xd55030 : 0xffedba,
      0.005,
    ).rotation.y = (2 - j) * 0.085;
  flat(g, 0, 0.0093, 0, 0.171, 0.111, tex(gestures, 1024, 640));
  return g;
}
export function menuItem(i, p) {
  let g = group(p);
  switch (i) {
    case 0:
      ball(g).position.y = 0.036;
      g.scale.setScalar(1.61);
      g.children[0].rotation.set(0.7, 0.5, 0.6);
      break;
    case 1:
      for (let s of [-1, 1]) {
        let e = eraser(g, s < 0 ? 0xe3444a : 0x137ca2);
        e.position.set(0.018 * s, 0.013, 0.028 * s);
        e.rotation.y = s * 0.19;
      }
      g.scale.setScalar(1.34);
      break;
    case 2:
      book(g, true);
      g.scale.setScalar(0.84);
      break;
    case 3:
      {
        let net = flat(
          g,
          0,
          0.023,
          -0.055,
          0.13,
          0.053,
          new T.MeshBasicMaterial({
            map: tex(
              (c) => {
                c.strokeStyle = "#fff6e1";
                c.lineWidth = 5;
                c.beginPath();
                for (let i = 0; i < 512; i += 45) {
                  c.moveTo(i, 0);
                  c.lineTo(i, 256);
                  c.moveTo(0, i);
                  c.lineTo(512, i);
                }
                c.stroke();
              },
              512,
              256,
            ),
            transparent: true,
            side: T.DoubleSide,
          }),
        );
        net.castShadow = false;
        net.rotation.x = 1.04;
        net.position.z = -0.043;
        net.position.y = 0.022;
        net.scale.y = 0.84;
        for (let j of [-1, 1]) {
          box(g, j * 0.065, 0.006, -0.054, 0.023, 0.009, 0.05, 0x235365, 0.002);
          box(g, j * 0.065, 0.026, -0.042, 0.016, 0.01, 0.019, 0xd24624);
        }
      }

      for (let j of [-1, 1])
        box(g, j * 0.065, 0.021, -0.042, 0.015, 0.042, 0.018, 0xf9f4db, 0.003);
      box(g, 0, 0.045, -0.042, 0.147, 0.012, 0.016, 0xf05c37, 0.002);
      for (let j of [-1, 0, 1])
        coin(g, 0.029, j ? 0xddddcb : 0xffbc22).position.set(
          0.066 * j,
          0.004,
          j ? 0.015 : 0.057,
        );
      break;
    case 4:
      book(g);
      break;
    case 5:
      plane(g, 0xfffdf3, false, true).position.y = 0.02;
      break;
    case 6:
      card(g);
  }
  g.rotation.y = [0.2, -0.18, 0.114, -0.14, 0.195, 0.73, -0.13][i];
  return g;
}
