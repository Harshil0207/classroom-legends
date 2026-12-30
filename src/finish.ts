import { T, profile } from "./core.js";
type C = CanvasRenderingContext2D;
// Seed surface wear separately so resizing the desk never changes its markings.
export function seed(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
export function path(c: C, d: string, color: string, width = 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
}
export function oak(c: C) {
  const rand = seed(712),
    w = c.canvas.width,
    h = c.canvas.height;
  let scale = w / 1440;
  c.scale(scale, h / 880);
  c.lineCap = "round";
  for (let row = 0; row < 5; row++) {
    c.save();
    c.translate(0, row * 176);
    c.beginPath();
    c.rect(0, 0, 1440, 176);
    c.clip();
    let base = c.createLinearGradient(0, 0, 0, 176);
    let hue = profile.skin ? 17 : 27 + rand() * 3;
    for (let i = 0; i <= 12; i++)
      base.addColorStop(
        i / 12,
        "hsl(" + hue + " 53% " + (44 + rand() * 6 + (row % 2) * 3) + "%)",
      );
    c.fillStyle = base;
    c.fillRect(0, 0, 1440, 176);
    let knots = [rand() * 500 + 80, 820 + rand() * 560];
    function flow(x: number, y: number) {
      let f =
        y +
        Math.sin(x * 0.009 + row + y * 0.013) * 3 +
        Math.sin(x * 0.028 + y * 0.035) * 0.85;
      for (let i = 0; i < 2; i++) {
        let d = y - 40 - i * 96,
          r = (x - knots[i]) / 120;
        f += Math.sign(d) * 21 * Math.exp(-r * r - (d * d) / 1600);
      }
      return f;
    }
    for (let j = 0; j < 490; j++) {
      let y = rand() * 205 - 12,
        x = rand() * 1720 - 280,
        len = rand() * 430;
      c.strokeStyle = rand() > 0.45 ? "#461602" : "#ffce8a";
      c.globalAlpha = 0.04 + rand() * 0.23;
      c.lineWidth = rand() * 1.6 + 0.22;
      c.beginPath();
      for (let t = x; t < x + len; t += 12)
        c.lineTo(t, flow(t, y) + rand() * 0.72);
      c.stroke();
    }
    knots.forEach((x, i) => {
      for (let j = 0; j < 14; j++) {
        let r = rand();
        c.strokeStyle = "#451c09";
        c.lineWidth = rand() * 2 + 0.4;
        c.globalAlpha = 0.09 + rand() * 0.2;
        c.beginPath();
        c.ellipse(x + r * 10, 40 + 96 * i, r * 75, r * 16, 0.018, 0, 6.29);
        c.stroke();
      }
    });
    c.globalAlpha = 1;
    for (let j = 0; j < 200; j++) {
      c.fillStyle = rand() < 0.5 ? "#ffdeab45" : "#36100444";
      c.fillRect(rand() * 1440, rand() * 176, rand() * 16, 0.8);
    }
    c.fillStyle = "#49200da3";
    c.fillRect(0, 0, 1440, 2);
    c.fillStyle = "#ffce8388";
    c.fillRect(0, 2, 1440, 1.6);
    c.restore();
  }
  for (let i = 0; i < 160; i++) {
    let x = rand() * 1440,
      y = rand() * 880,
      dx = rand() * 56,
      dy = (rand() - 0.5) * 31;
    for (let k = 0; k < 2; k++)
      path(
        c,
        "M" + x + " " + (y + k) + "l" + dx + " " + dy,
        k ? "#ffe9bb55" : "#35170055",
        rand() * 1.4,
      );
  }
  c.save();
  c.globalAlpha = 0.59;
  c.fillStyle = "#302944";
  c.font = 'bold 21px "Comic Sans MS", cursive';
  c.translate(173, 337);
  c.rotate(-0.18);
  c.fillText("VII – B", 0, 0);
  path(c, "M-5 8 Q42 4 80 10 M3 15 L58 12", "#453349");
  c.restore();
  c.save();
  c.translate(1145, 573);
  c.rotate(0.17);
  path(
    c,
    "M0 19L68 16M2 40L69 42M23 0L21 61M45 -1L46 63M4 2L16 14M15 2L6 15M28 24L40 36M40 23L29 36M51 46L63 59M62 47L50 58M-4 -4L69 64",
    "#26264498",
    2.6,
  );
  for (let [x, y] of [
    [35, 9],
    [11, 31],
    [56, 29],
    [33, 51],
  ]) {
    c.beginPath();
    c.ellipse(x, y, 6, 7, 0.5, 0, 7);
    c.stroke();
  }
  c.restore();
  path(
    c,
    "M546 496l14 -28 8 29 -26 -18 34 2zM1095 335l71 -25 -27 41 -13 -14 40 -27 -48 21 -23 4M1118 331l-2 15 11 -9",
    "#2226498a",
    2.3,
  );
  c.setLineDash([5, 7]);
  path(c, "M1089 337q-53 53 -80 4t23 4q-1 41 -82 39", "#292e4b80");
  c.setLineDash([]);
  for (let j = 0; j < 2; j++) {
    let x = j ? 90 : 1290,
      y = j ? 614 : 186;
    for (let k = 0; k < 22; k++) {
      c.fillStyle = "#1e22498c";
      c.beginPath();
      c.arc(
        x + (rand() - 0.5) * 44,
        y + (rand() - 0.5) * 33,
        k ? rand() * 3 : 8,
        0,
        7,
      );
      c.fill();
    }
  }
  let light = c.createLinearGradient(0, 0, 1300, -450);
  for (let [x, v] of [
    [0, 0.19],
    [0.11, 0.01],
    [0.14, 0.14],
    [0.23, 0.15],
    [0.25, 0.005],
    [0.37, 0.006],
    [0.41, 0.14],
    [0.45, 0.13],
    [0.49, 0.006],
    [0.59, 0.008],
    [0.63, 0.14],
    [0.71, 0.13],
    [0.75, 0.01],
    [0.84, 0.03],
    [0.89, 0.14],
    [1, 0.24],
  ])
    light.addColorStop(x, "rgba(49,13,5," + v + ")");
  c.fillStyle = light;
  c.fillRect(0, 0, 1440, 880);
  let sun = c.createLinearGradient(0, 0, 1050, -480);
  for (let [x, v] of [
    [0, 0.13],
    [0.08, 0.055],
    [0.1, 0.26],
    [0.22, 0.29],
    [0.245, 0.02],
    [0.267, 0.025],
    [0.29, 0.22],
    [0.41, 0.2],
    [0.43, 0.025],
    [0.46, 0.015],
    [0.48, 0.14],
    [0.59, 0.11],
    [0.63, 0],
    [1, 0],
  ])
    sun.addColorStop(x, "rgba(255,226,144," + v + ")");
  c.fillStyle = sun;
  c.fillRect(0, 0, 1440, 880);
  let edge = c.createRadialGradient(650, 330, 210, 720, 398, 862);
  edge.addColorStop(0, "#fff9c617");
  edge.addColorStop(0.68, "#43130413");
  edge.addColorStop(1, "#26110499");
  c.fillStyle = edge;
  c.fillRect(0, 0, 1440, 880);
  c.save();
  c.translate(365, 338);
  c.rotate(-0.16);
  c.font = 'bold 17px "Comic Sans MS",cursive';
  c.fillStyle = "#39203798";
  c.fillText("A.K.  +  R.S.", 0, 0);
  path(
    c,
    "M-7 3 Q33 10 119 4 M109 -9 C94 -27 116 -26 113 -17 C121 -29 130 -17 109 -9",
    "#35213d8c",
    1.7,
  );
  c.restore();
  for (let j = 0; j < 4; j++) {
    c.fillStyle = ["#491701", "#ac5c24", "#eeae69", "#ffc780"][j];
    c.fillRect(0, j * 2, 1440, 2);
  }
}
// Small analytic studio reflection of a barred window for spinning coins.
export function brass(color: number) {
  let material = new T.MeshStandardMaterial({
    color,
    metalness: 0.56,
    roughness: 0.31,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
vec3 windowRay = reflect(-normalize(vViewPosition),normal);
float stripe = dot(windowRay.xy,vec2(.82,.58));
float shine = (1.-smoothstep(.0,.26,abs(stripe+.16))) + .6*(1.-smoothstep(.0,.11,abs(stripe-.21)));
outgoingLight += (vec3(.15)+diffuseColor.rgb)*(.09+.72*shine);
#include <opaque_fragment>`,
    );
  };
  return material;
}
