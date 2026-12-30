import { T, profile } from "./core.js";
import { tex, mesh, box, group, flat, grain, cyl } from "./art.js";
import { path, seed } from "./finish.js";
const ink = "#203f49",
  red = "#bf4933",
  ochre = "#f2aa38";
export function poster(kind: number) {
  return tex(
    (c) => {
      c.fillStyle = "#fff2ce";
      c.fillRect(0, 0, 384, 492);
      c.fillStyle = [red, ink, "#24694e"][kind];
      c.fillRect(6, 6, 372, 68);
      c.font = "bold 32px Arial";
      c.fillStyle = "#fff7de";
      c.textAlign = "center";
      c.fillText(
        ["SOLAR SYSTEM", "PARTS OF A PLANT", "TIME TABLE"][kind],
        192,
        51,
        334,
      );
      c.strokeStyle = ink;
      c.strokeRect(7, 6, 370, 476);
      if (!kind) {
        c.fillStyle = ink;
        c.fillRect(15, 83, 354, 355);
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.strokeStyle = "#f0edcd8c";
          c.ellipse(192, 267, 38 + i * 32, 24 + i * 19, -0.53, 0, 7);
          c.stroke();
        }
        for (let [i, col] of [
          ochre,
          "#cd694b",
          "#60b4cd",
          "#90b15a",
          "#ea9854",
          "#e4d3a3",
        ].entries()) {
          c.fillStyle = col;
          c.beginPath();
          c.arc(
            192 + [0, 30, -52, 89, -125, 145][i],
            267 + [0, -22, 48, 5, 31, -99][i],
            i ? 6 + i * 2 : 30,
            0,
            7,
          );
          c.fill();
        }
        c.fillStyle = ink;
        c.font = "bold 21px Georgia";
        c.fillText("OUR  NEIGHBOURS", 192, 468);
      } else if (kind === 1) {
        path(
          c,
          "M175 402Q160 316 182 192M179 267L220 235M172 322L131 298",
          "#348248",
          12,
        );
        for (let j = 0; j < 5; j++) {
          c.fillStyle = "#29854a";
          c.beginPath();
          c.ellipse(
            j % 2 ? 130 : 218,
            240 + j * 29,
            53,
            19,
            j % 2 ? 0.5 : -0.5,
            0,
            7,
          );
          c.fill();
        }
        for (let k = 0; k < 8; k++) {
          let a = k * 0.785;
          c.fillStyle = red;
          c.beginPath();
          c.arc(182 + 39 * Math.cos(a), 164 + 39 * Math.sin(a), 23, 0, 7);
          c.fill();
        }
        c.fillStyle = ochre;
        c.beginPath();
        c.arc(182, 164, 26, 0, 7);
        c.fill();
        path(
          c,
          "M87 390H301M174 390l-37 67M174 390l46 61M174 390l2 70",
          "#925c39",
          7,
        );
        c.font = "bold 22px Georgia";
        c.fillStyle = ink;
        ["Petal", "Leaf", "Stem", "Root"].forEach((s, i) =>
          c.fillText(s, i % 2 ? 310 : 53, 154 + i * 96),
        );
      } else {
        c.font = "bold 20px Arial";
        c.fillStyle = ink;
        for (let j = 0; j < 7; j++)
          for (let i = 0; i < 6; i++) {
            let x = 15 + i * 59,
              y = 103 + j * 50;
            c.strokeRect(x, y, 59, 50);
            c.fillText(
              j === 0
                ? ["MON", "TUE", "WED", "THU", "FRI", "SAT"][i]
                : ["Eng", "Math", "Sci", "Hindi", "Art", "PT"][(i * 5 + j) % 6],
              x + 29,
              y + 30,
            );
          }
      }
      grain(c, 6500);
    },
    384,
    492,
  );
}
export function chalk(c, variant) {
  let r = seed(236);
  let g = c.createRadialGradient(314, 140, 20, 466, 238, 641);
  g.addColorStop(0, "#326558");
  g.addColorStop(1, "#0d312d");
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 240; i++) {
    c.fillStyle = "#fff8df07";
    c.save();
    c.translate(r() * 1024, r() * 512);
    c.rotate(r() * 0.5 - 0.25);
    c.fillRect(0, 0, r() * 201, 8 + r() * 23);
    c.restore();
  }
  c.font = 'bold 40px "Comic Sans MS",cursive';
  c.fillStyle = "#ffe899";
  c.fillText(
    ["Class VII-B", "Science Lab", "Library", "Canteen", "Examination Hall"][
      variant
    ],
    45,
    62,
  );
  c.fillText("Silence Please!", 635, 62);
  path(c, "M33 83Q518 90 989 80M570 94L571 492", "#fff6dd9c", 3);
  c.font = '33px "Comic Sans MS",cursive';
  c.fillStyle = "#fffbe7";
  [
    "16 July 2003",
    "Today’s Homework",
    "Maths  –  Ex. 6.2",
    "Science  –  Ch. 4",
    "Class Monitor : Ravi",
  ].forEach((s, i) => c.fillText(s, 50, 143 + 81 * i));
  c.fillText("a² + b² = c²", 686, 435);
  c.font = '29px "Comic Sans MS",cursive';
  c.fillText("a", 738, 369);
  c.fillText("b", 893, 241);
  c.fillText("c", 713, 219);
  path(
    c,
    "M46 238Q216 230 397 240M637 330L859 131 860 333ZM822 332V296H859",
    "#ffe398",
    4,
  );
  for (let i = 0; i < 28000; i++) {
    c.fillStyle = r() < 0.62 ? "#10332868" : "#f0fff41e";
    c.fillRect(r() * 1024, r() * 512, 1 + r() * 2, 1.7);
  }
}
export function details(g) {
  const r = seed(425);
  const trim = 0x335f58;
  box(g, 0, -0.16, -7.92, 9, 1.28, 0.1, 0x739688);
  box(g, 0, 0.48, -7.9, 9, 0.066, 0.1, trim);
  box(g, 4.43, -0.18, -3, 0.08, 1.28, 10, trim);
  box(g, 0, 3.16, -7.87, 9, 0.12, 0.16, 0xf6dbab);
  box(g, 0, 0.19, -7.71, 5.25, 0.067, 0.28, 0x874226);
  for (let i = 0; i < 3; i++)
    mesh(
      g,
      new T.PlaneGeometry(0.5, 0.72),
      poster(i),
      -4.05 + 0.54 * i,
      1.42,
      -7.743,
    ).rotation.z = (i - 1) * 0.049;
  let chart = mesh(
    g,
    new T.PlaneGeometry(1.15, 1.48),
    poster(1),
    4.34,
    1.53,
    -5.8,
  );
  chart.rotation.y = -Math.PI / 2;
  for (let x of [-2.27, 2.28]) {
    box(g, x, 2.72, -7.78, 2.38, 0.125, 0.14, 0xb9ab8e);
    box(
      g,
      x,
      2.7,
      -7.66,
      2.25,
      0.079,
      0.06,
      new T.MeshBasicMaterial({ color: 0xffffed }),
    );
  }
  for (let i = 0; i < 4; i++)
    box(g, 3.48, -0.38 + 0.63 * i, -7.768, 1.01, 0.49, 0.051, 0x73391f, 0.021);
  let face = tex(
    (c) => {
      c.fillStyle = "#fbedd2";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = ink;
      c.lineWidth = 19;
      c.beginPath();
      c.arc(128, 128, 119, 0, 7);
      c.stroke();
      c.font = "bold 26px Arial";
      c.textAlign = "center";
      c.fillStyle = ink;
      for (let i = 1; i <= 12; i++)
        c.fillText(
          String(i),
          128 + 91 * Math.sin(i * 0.524),
          136 - 91 * Math.cos(i * 0.524),
        );
    },
    256,
    256,
  );
  mesh(g, new T.CircleGeometry(0.337, 32), face, 0, 2.72, -7.851);
  let spines = tex((c) => {
    c.fillStyle = "#402216";
    c.fillRect(0, 0, 1024, 512);
    for (let row = 0; row < 4; row++) {
      let y = row * 128;
      c.fillStyle = "#be8050";
      c.fillRect(0, y + 118, 1024, 10);
      for (let x = 0; x < 1015;) {
        let w = 17 + r() * 27,
          h = 73 + r() * 39;
        c.fillStyle = [
          "#a3442c",
          "#305966",
          "#e4a944",
          "#569071",
          "#f1dbad",
          "#772537",
        ][Math.floor(r() * 6)];
        c.fillRect(x, y + 118 - h, w - 2, h);
        c.fillStyle = "#f3db9bbd";
        c.fillRect(x + 3, y + 104, w - 7, 4);
        c.fillRect(x + 3, y + 128 - h, w - 7, 7);
        c.fillStyle = "#30170d42";
        c.fillRect(x, y + 118 - h, 4, h);
        x += w;
      }
    }
  });
  let books = new T.MeshStandardMaterial({ map: spines });
  for (let z of [-4, -2]) {
    mesh(g, new T.PlaneGeometry(1.76, 2.21), books, 3.637, 0.4, z).rotation.y =
      -Math.PI / 2;
    for (let s of [-1, 1])
      box(g, 3.86, 0.4, z + s * 0.89, 0.57, 2.33, 0.09, 0x63381e);
  }
  let sky = tex((c) => {
    let a = c.createLinearGradient(0, 0, 0, 512);
    a.addColorStop(0, "#fff4bd");
    a.addColorStop(0.6, "#ffec96");
    a.addColorStop(1, "#73964a");
    c.fillStyle = a;
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 14; i++) {
      let x = (i % 7) * 162 + 24,
        y = 155 + r() * 246;
      path(c, "M" + x + " " + y + "l65 519", "#6a5426", 12);
      for (let j = 0; j < 200; j++) {
        c.fillStyle = ["#729139", "#afbf4e", "#88ac3a", "#dee66b", "#558146"][
          Math.floor(5 * r())
        ];
        c.globalAlpha = 0.64;
        c.beginPath();
        c.arc(x + r() * 210 - 105, y + r() * 117 - 57, 5 + r() * 16, 0, 7);
        c.fill();
      }
    }
  });
  const trees = mesh(
    g,
    new T.PlaneGeometry(15, 4),
    new T.MeshBasicMaterial({ map: sky }),
    -4.77,
    1.37,
    -3,
  );
  trees.rotation.y = Math.PI / 2;
  trees.castShadow = false;
  const rays = tex((c) => {
    c.fillStyle = "#fff0a6";
    for (let j = 0; j < 10; j++) {
      let a = c.createLinearGradient(0, 0, 0, 512);
      a.addColorStop(0, "#ffe29557");
      a.addColorStop(1, "#ffdf8100");
      c.fillStyle = a;
      c.beginPath();
      c.moveTo(j * 59, 0);
      c.lineTo(j * 59 + 47, 0);
      c.lineTo(j * 59 + 481, 512);
      c.lineTo(j * 59 + 423, 512);
      c.fill();
    }
  });
  let beam = new T.MeshBasicMaterial({
    map: rays,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.29,
  });
  for (let z of [-5.8, -2.1])
    mesh(g, new T.PlaneGeometry(6, 3.64), beam, -1.52, 0.97, z).castShadow =
      false;
  // A string of paper flags hung over the front wall.
  let flags = tex(
    (c) => {
      path(c, "M0 0Q512 123 1024 0", "#503e2366", 4);
      for (let i = 0; i < 16; i++) {
        let t = (i + 0.5) / 16,
          x = t * 1024,
          y = 246 * t * (1 - t);
        c.save();
        c.translate(x, y);
        c.rotate(0.22 - 0.44 * t);
        c.fillStyle = "#f59629";
        c.fillRect(-24, 0, 48, 12);
        c.fillStyle = "white";
        c.fillRect(-24, 12, 48, 12);
        c.fillStyle = "#138551";
        c.fillRect(-24, 24, 48, 12);
        c.fillStyle = ink;
        c.beginPath();
        c.arc(0, 18, 5, 0, 7);
        c.fill();
        c.restore();
      }
    },
    1024,
    128,
  );
  const garland = new T.MeshBasicMaterial({
    map: flags,
    transparent: true,
    depthWrite: false,
  });
  for (let x of [-2.32, 2.32])
    mesh(
      g,
      new T.PlaneGeometry(3.88, 0.55),
      garland,
      x,
      2.44,
      -7.24,
    ).castShadow = false;
  return trees;
}
