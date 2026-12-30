export function page(n: number, eight = 8) {
  return n % 10 === 8 ? eight : n % 10;
}
export function hand(a: number, b: number) {
  return a === b ? -1 : a;
}
export const mirror = (x: number) => -x;
export function crossed(a, b, c, d) {
  const side = (p, q, r) =>
    (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x);
  return (
    side(a, b, c) * side(a, b, d) < 0 &&
    side(c, d, a) * side(c, d, b) <= 0 &&
    side(c, d, a) !== side(c, d, b)
  );
}
export function survivors(y: number[]) {
  return y.flatMap((h, i) => (h > -0.03 ? [i] : []));
}
export function basket(a, b, x, z) {
  if (a.y < 0.6 || b.y >= 0.6) return false;
  let t = (a.y - 0.6) / (a.y - b.y);
  return (
    Math.hypot(a.x + t * (b.x - a.x) - x, a.z + t * (b.z - a.z) - z) < 0.245
  );
}
export const flight = (d, r, bonus) => Math.floor(d) + r * 25 + bonus;
export const points = (n, max) =>
  Math.min(100, Math.max(0, Math.round((n * 100) / max)));

// Check the swept centre against the inside edges of the posts at the crossing.
export function goalLine(a, b, end: number, halfWidth: number, radius: number) {
  if (Math.abs(a.z) >= end || Math.abs(b.z) < end) return -1;
  let t = (Math.sign(b.z) * end - a.z) / (b.z - a.z);
  return Math.abs(a.x + (b.x - a.x) * t) + radius <= halfWidth
    ? Number(b.z > 0)
    : -1;
}
export function delivery(
  runs: number,
  wickets: number,
  value: number,
  out: boolean,
) {
  return { runs: runs + (out ? 0 : value), wickets: wickets + Number(out) };
}
// Only earlier, revealed choices enter the distribution.
export function opponent(
  history: number[],
  batting: boolean,
  level: string,
  zero: boolean,
  random: () => number,
) {
  let lo = zero ? 0 : 1,
    uniform = () => lo + Math.floor(random() * (7 - lo));
  if (
    level === "Easy" ||
    !history.length ||
    random() < (level === "Hard" ? 0.16 : 0.39)
  )
    return uniform();
  let weights = Array(7).fill(0.7);
  history
    .slice(-18)
    .reverse()
    .forEach((v, i, seq) => {
      weights[v] +=
        Math.pow(0.9, i) *
        (level === "Hard" && seq[i + 1] === seq[0] ? 2.5 : 1);
    });
  let sum = weights.slice(lo).reduce((a, b) => a + b, 0),
    best = -1,
    choice = 1;
  for (let v = lo; v <= 6; v++) {
    let prob = weights[v] / sum;
    let utility = batting ? v * (1 - prob) - prob * 5 : prob * 10;
    utility += random() * (level === "Hard" ? 0.7 : 2);
    if (utility > best) {
      best = utility;
      choice = v;
    }
  }
  return choice;
}

export function flightOutcome(
  mode: string,
  rings: number,
  seconds: number,
  crashed: boolean,
  score: number,
) {
  if (mode === "Rings")
    return {
      won: rings >= 12,
      title: rings >= 12 ? "Ring master!" : rings + " of 12 rings",
    };
  if (mode === "Endless")
    return {
      won: score >= 350,
      title: score >= 350 ? "350 reached!" : "Short of 350",
    };
  if (crashed) return { won: false, title: "Crash landing" };
  if (mode === "Time trial" && seconds > 32)
    return { won: false, title: "Time up" };
  return { won: true, title: "Made it!" };
}
