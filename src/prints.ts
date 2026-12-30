import { profile } from "./core.js";
import { path, seed } from "./finish.js";
type C = CanvasRenderingContext2D;
const yellow = "#ffbd32",
  blue = "#122e58",
  red = "#db4428";
export function fibre(c: C) {
  const w = c.canvas.width,
    h = c.canvas.height,
    r = seed(122);
  for (let i = 0; i < 5200; i++) {
    let x = r() * w,
      y = r() * h;
    c.fillStyle = i % 2 ? "#fffceb47" : "#61320d17";
    c.fillRect(x, y, r() * 7, 1);
  }
  let shadow = c.createLinearGradient(0, 0, w, 0);
  for (let [x, a] of [
    [0, 0.22],
    [0.028, 0.01],
    [0.98, 0.01],
    [1, 0.2],
  ])
    shadow.addColorStop(x, "rgba(81,40,15," + a + ")");
  c.fillStyle = shadow;
  c.fillRect(0, 0, w, h);
}
function circle(c: C, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}
export function science(c: C) {
  let r = seed(74);
  c.fillStyle = profile.skin ? "#7b2538" : blue;
  c.fillRect(0, 0, 640, 800);
  c.fillStyle = yellow;
  c.fillRect(46, 82, 594, 150);
  c.fillStyle = blue;
  c.textAlign = "center";
  c.font = "900 115px Arial";
  c.fillText("SCIENCE", 340, 198, 548);
  c.fillStyle = "#fff3c7";
  c.font = "bold 36px Georgia";
  c.fillText("MIDDLE SCHOOL    •    VII", 345, 57);
  for (let j = 0; j < 90; j++)
    circle(c, 70 + 566 * r(), 230 + r() * 503, r() * 3, "#fbf7e8");
  circle(c, 364, 496, 187, "#297cb5");
  circle(c, 381, 480, 165, "#48b7cc");
  c.save();
  c.translate(366, 491);
  c.rotate(-0.43);
  path(c, "M-177 -55C-600 147 605 148 174 -51", yellow, 29);
  path(c, "M-170 -66C-685 170 670 173 170 -63", "#fff0bd", 6);
  c.restore();
  circle(c, 138, 314, 39, "#fa6932");
  circle(c, 542, 623, 22, "#ffe3b1");
  c.save();
  c.translate(365, 432);
  c.rotate(0.52);
  c.fillStyle = red;
  c.fill(new Path2D("M-25 0L-93 53V121L0 75 93 121V53L25 0Z"));
  c.fillStyle = "#ffca37";
  c.fill(new Path2D("M-21 78L0 178 21 78Z"));
  c.fillStyle = "#fff2cd";
  c.fill(new Path2D("M0 -146Q74 -54 37 85H-37Q-74 -54 0 -146Z"));
  circle(c, 0, -24, 31, blue);
  circle(c, 0, -24, 20, "#58bdd7");
  c.restore();
  c.fillStyle = "#fff4d8";
  c.fillRect(57, 720, 583, 67);
  c.font = "bold 38px Georgia";
  c.fillStyle = blue;
  c.fillText("2003   •   NEW EDITION", 343, 768);
  c.fillStyle = "#093353";
  c.fillRect(0, 0, 55, 800);
  c.fillStyle = "#598dac";
  c.fillRect(12, 0, 6, 800);
  c.fillStyle = "#06091eb5";
  c.fillRect(49, 0, 13, 800);
  fibre(c);
}
export function gestures(c: C) {
  c.fillStyle = "#fff1c8";
  c.fillRect(0, 0, 1024, 640);
  c.fillStyle = blue;
  c.fillRect(0, 0, 1024, 155);
  c.fillStyle = "#ffe59b";
  c.textAlign = "center";
  c.font = "900 96px Arial";
  c.fillText("HAND CRICKET", 512, 111, 887);
  c.fillStyle = red;
  c.fillRect(0, 150, 1024, 18);
  for (let i = 0; i < 3; i++) {
    let x = i * 312 + 200;
    circle(c, x, 355, 141, ["#92d1c3", "#ffc750", "#ee8d74"][i]);
    c.save();
    c.translate(x, 379);
    c.strokeStyle = blue;
    c.lineWidth = 12;
    c.fillStyle = "#ffca85";
    c.lineJoin = "round";
    let hand = new Path2D(
      "M-39 108L-80 49Q-102 27 -89 -3L-85 -30Q-79 -45 -64 -34L-57 -28",
    );
    for (let j = 0; j <= i; j++) {
      let a = -57 + j * 44,
        b = j === 1 ? -152 : -126;
      hand.lineTo(a, b);
      hand.bezierCurveTo(a, b - 32, a + 41, b - 32, a + 41, b);
      hand.lineTo(a + 41, -39);
    }
    hand.lineTo(56, -39);
    hand.quadraticCurveTo(91, -38, 86, 4);
    hand.lineTo(78, 48);
    hand.lineTo(47, 108);
    hand.closePath();
    c.fill(hand);
    c.stroke(hand);
    path(c, "M-84 -8Q-59 -28 -34 13L-9 28Q-10 61 -57 35", blue, 10);
    c.fillStyle = blue;
    c.fillRect(-60, 83, 122, 29);
    c.restore();
    circle(c, x, 552, 57, red);
    c.font = "bold 85px Arial";
    c.fillStyle = "#fff9e3";
    c.fillText(String(i + 1), x, 581);
  }
  fibre(c);
}
export function wing(c: C) {
  c.fillStyle = "#fffdf6";
  c.fillRect(0, 0, 512, 1024);
  c.fillStyle = "#599ace6e";
  for (let y = 0; y < 1024; y += 65) c.fillRect(0, y, 512, 3);
  c.fillStyle = "#c94c3a";
  c.fillRect(0, 885, 512, 21);
  c.fillStyle = blue;
  c.fillRect(0, 918, 512, 8);
  let a = c.createLinearGradient(0, 0, 512, 0);
  a.addColorStop(0, "#473b3063");
  a.addColorStop(0.07, "#55393100");
  a.addColorStop(0.38, "#2c355900");
  a.addColorStop(0.4, "#7d654527");
  a.addColorStop(0.57, "#fffcdf26");
  a.addColorStop(1, "#d4b79869");
  c.fillStyle = a;
  c.fillRect(0, 0, 512, 1024);
  path(
    c,
    "M265 748L281 786H325L292 811L303 854L265 828L229 854L241 811L205 786H249Z",
    "#235695",
    10,
  );
  fibre(c);
}
