import { canvas, profile, ui, screen, clamp, sound, T } from "./core.js";
type Spot = T.Vector3 | { x: number; y: number };
function locationOf(p?: Spot) {
  const [x, y] = !p
    ? [innerWidth / 2, innerHeight * 0.31]
    : p instanceof T.Vector3
      ? screen(p)
      : [p.x, p.y];
  return [clamp(x, 16, innerWidth - 16), clamp(y, 42, innerHeight - 32)];
}
let shake: Animation;
export function resetEffects() {
  shake?.cancel();
  ui.querySelectorAll(".impact,.stamp").forEach((n) => n.remove());
}
export function hit(p: Spot, metal = false, strength = 1) {
  sound(
    metal ? 1260 + strength * 260 : 137 + strength * 48,
    metal ? 0.16 : 0.11,
    !metal,
  );
  if (metal) sound(2960, 0.075);
  if (profile.motion) return;
  const d = clamp(strength, 0, 1) * 2.6;
  shake?.cancel();
  shake = canvas.animate(
    [0, 1, -0.68, 0.33, 0].map((k) => ({
      transform:
        "translate(" + k * d + "px," + -k * d * 0.6 + "px) scale(1.015)",
    })),
    { duration: 142 },
  );
  burst(p, metal ? "#ffdb67" : "#fff5cb", 6);
}
export function burst(p: Spot, col = "#ffd14d", n = 13) {
  if (profile.motion || profile.particles) return;
  let [x, y] = locationOf(p);
  for (let i = 0; i < n; i++) {
    const a = (i * 6.283) / n,
      r = ((i % 3) + 2) * 12,
      k = document.createElement("i");
    k.className = "impact";
    k.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;background:" +
      (i % 3 ? col : "#fff7dc");
    ui.append(k);
    let anim = k.animate(
      [
        { transform: "scale(.4)" },
        { opacity: 1, offset: 0.36 },
        {
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            (Math.sin(a) * r + 10) +
            "px) rotate(" +
            i * 65 +
            "deg)",
          opacity: 0,
        },
      ],
      { duration: 340 + (i % 3) * 60 },
    );
    anim.onfinish = () => k.remove();
  }
}
export function stamp(text: string, p?: Spot, tone = "gold") {
  ui.querySelector(".stamp")?.remove();
  let [x, y] = locationOf(p),
    label = document.createElement("div");
  label.className = "stamp " + tone + "Stamp";
  label.textContent = text;
  label.style.left = clamp(x, innerWidth * 0.28, innerWidth * 0.72) + "px";
  label.style.top =
    clamp(y - 44, innerHeight * 0.21, innerHeight * 0.72) + "px";
  ui.append(label);
  const rest = "translate(-50%,-50%) rotate(-4deg)";
  let a = label.animate(
    profile.motion
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [
          { transform: rest + " scale(.75)", opacity: 0.4 },
          { transform: rest + " scale(1.12)", opacity: 1, offset: 0.17 },
          { transform: rest, opacity: 1, offset: 0.73 },
          { transform: rest + " translateY(-12px)", opacity: 0 },
        ],
    { duration: 820 },
  );
  a.onfinish = () => label.remove();
}
