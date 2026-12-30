import { T, scene, profile } from "./core.js";
import { box, group, orb, mesh, tex } from "./art.js";
import { fibre } from "./prints.js";
export function printSpread(k: CanvasRenderingContext2D, n: number) {
  const topics = [
    [
      "THE SOLAR SYSTEM",
      "Earth revolves around the Sun.",
      "One orbit takes about 365 days.",
    ],
    [
      "THE WATER CYCLE",
      "Warm air carries water vapour.",
      "Cooling forms tiny drops in clouds.",
    ],
    [
      "LIGHT AND COLOUR",
      "A prism separates white light",
      "into a spectrum of colours.",
    ],
  ];
  const topic = Math.floor(n / 2) % 3;
  k.fillStyle = "#fff8e1";
  k.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2; i++) {
    k.save();
    k.translate(i * 512, 0);
    k.fillStyle = "#174761";
    k.font = "bold 22px Georgia";
    k.fillText(
      i ? "CLASS VII   /   EXERCISE" : "SCIENCE    •    UNIT 0" + (topic + 1),
      38,
      45,
    );
    k.fillRect(38, 58, 436, 2);
    k.font = "bold 31px Georgia";
    k.fillText(i ? "Think and answer" : topics[topic][0], 38, 109);
    k.font = "23px Georgia";
    k.fillStyle = "#4c4437";
    if (i) {
      const lines = [
        [
          "Name our nearest star.",
          "Which planet has rings?",
          "What causes day and night?",
        ],
        [
          "Where does rain come from?",
          "How do clouds form?",
          "Describe evaporation.",
        ],
        [
          "What is a prism?",
          "List the colours of a rainbow.",
          "How does a shadow form?",
        ],
      ][topic];
      lines.forEach((line, j) => {
        k.fillText(j + 1 + ".  " + line, 40, 159 + j * 82);
        k.fillStyle = "#afa88c";
        k.fillRect(42, 191 + j * 82, 410, 1);
        k.fillStyle = "#4c4437";
      });
    } else {
      k.fillText(topics[topic][1], 38, 151);
      k.fillText(topics[topic][2], 38, 184);
      k.lineWidth = 4;
      k.strokeStyle = "#20516c";
      if (!topic) {
        k.fillStyle = "#efad32";
        k.beginPath();
        k.arc(245, 290, 64, 0, 7);
        k.fill();
        k.beginPath();
        k.ellipse(245, 290, 164, 38, -0.3, 0, 7);
        k.stroke();
      } else if (topic === 1) {
        k.fillStyle = "#ebaf37";
        k.beginPath();
        k.arc(140, 264, 43, 0, 7);
        k.fill();
        k.fillStyle = "#79b7c4";
        for (let x of [231, 281, 330]) {
          k.beginPath();
          k.arc(x, 256, 39, 0, 7);
          k.fill();
        }
        for (let x = 210; x < 380; x += 23) k.fillRect(x, 305, 4, 38);
        k.fillRect(89, 354, 325, 9);
      } else {
        k.stroke(
          new Path2D("M172 351L251 212L333 351ZM62 308L210 282L288 275"),
        );
        ["#c64133", "#ed9e28", "#248856", "#12619f", "#58357c"].forEach(
          (col, j) => {
            k.strokeStyle = col;
            k.beginPath();
            k.moveTo(288, 275);
            k.lineTo(445, 239 + j * 22);
            k.stroke();
          },
        );
      }
    }
    k.fillStyle = "#305769";
    k.fillRect(39, 390, 434, 2);
    k.font = i ? "bold 40px Georgia" : "bold 83px Georgia";
    k.textAlign = "center";
    if (!i) {
      k.fillStyle = "#ffcf57";
      k.beginPath();
      k.roundRect(144, 398, 224, 98, 21);
      k.fill();
    }
    k.fillStyle = i ? "#635c4f" : "#a12a1c";
    k.fillText(String(n + i), 256, i ? 461 : 475);
    k.restore();
  }
  fibre(k);
  let shadow = k.createLinearGradient(450, 0, 574, 0);
  [0, 0.34, 0.49, 0.51, 0.68, 1].forEach((v, i) =>
    shadow.addColorStop(
      v,
      [
        "#46180000",
        "#5c2a0a19",
        "#36150070",
        "#30120066",
        "#45200027",
        "#36150000",
      ][i],
    ),
  );
  k.fillStyle = shadow;
  k.fillRect(450, 0, 124, 512);
}
export function palm(s: number) {
  const g = group(scene, s * 0.104, 0.059, 0.007),
    skin = s < 0 ? 0xbd6a3d : 0xe29a61;
  const fabric = s < 0 ? (profile.skin ? 0x6543b8 : 0x225b97) : 0xbf402b;
  box(g, 0, -0.003, 0.098, 0.084, 0.056, 0.119, fabric, 0.018);
  box(g, 0, 0, 0.055, 0.089, 0.058, 0.033, 0xfff4d6, 0.01);
  box(g, 0, 0.03, 0.061, 0.086, 0.002, 0.004, fabric, 0.001);
  orb(g, s * 0.026, 0.03, 0.048, 0.006, 0xe8c58f).scale.y = 0.4;
  box(g, 0, 0, 0.002, 0.079, 0.037, 0.078, skin, 0.014);
  orb(g, -s * 0.024, -0.003, 0.006, 0.023, skin).scale.z = 1.25;
  const fingers = [];
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4,
      l = [0.078, 0.086, 0.079, 0.062, 0.057][i],
      radius = [0.0103, 0.0106, 0.0098, 0.0087, 0.012][i];
    const joint = group(
      g,
      s * (thumb ? -0.036 : (i - 1.5) * 0.021),
      thumb ? -0.003 : 0.007,
      thumb ? 0.011 : -0.032,
    );
    const pivot = group(joint, 0, 0, -l * 0.53),
      tip = group(pivot, 0, 0, -l * 0.27);
    for (const [idx, node] of [joint, pivot, tip].entries()) {
      const len = l * [0.53, 0.27, 0.2][idx],
        r = radius * (1 - idx * 0.04);
      mesh(
        node,
        new T.CapsuleGeometry(r, len, 4, 10).rotateX(Math.PI / 2),
        skin,
        0,
        0,
        -len / 2,
      );
    }
    orb(
      tip,
      0,
      radius * 0.85,
      -l * 0.15,
      0.0067,
      s < 0 ? 0xe5a67f : 0xffc59d,
    ).scale.set(1, 0.31, 1.27);
    fingers.push({ joint, pivot, tip, thumb });
  }
  return (n: number, t: number, dt: number) => {
    const ease = profile.motion ? 1 : 1 - Math.exp(-dt * 28),
      swing = profile.motion ? 0 : Math.sin(t * Math.PI);
    g.position.y = 0.063 + swing * 0.034;
    g.position.z = 0.012 + swing * 0.025;
    g.rotation.set(-0.09 + swing * 0.47, s * 0.11, -s * 0.078 * swing);
    fingers.forEach(({ joint, pivot, tip, thumb }, i) => {
      let open = n === 6 ? thumb : i < n;
      joint.rotation.y +=
        ((thumb
          ? s * (open ? 1.15 : 0.89)
          : s * (1.5 - i) * (open ? 0.125 : 0.024)) -
          joint.rotation.y) *
        ease;
      joint.rotation.x +=
        ((open ? 0.04 : thumb ? -1.32 : -1.54) - joint.rotation.x) * ease;
      pivot.rotation.x += ((open ? 0.018 : -1.57) - pivot.rotation.x) * ease;
      tip.rotation.x += ((open ? -0.06 : -0.72) - tip.rotation.x) * ease;
    });
  };
}
