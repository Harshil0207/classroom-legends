import { touch } from "./mobile.js";
import * as T from "three";
export { T };
export const ui = document.querySelector("#ui") as HTMLElement,
  renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: touch ? "default" : "high-performance",
  }),
  canvas = renderer.domElement,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(40, 1, 0.003, 110),
  ray = new T.Raycaster();
document.body.prepend(canvas);
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  clamp = T.MathUtils.clamp,
  rand = Math.random;
export const profile: any = {
  name: "Student",
  best: {},
  wins: 0,
  xp: 0,
  stars: 0,
  plays: 0,
  badges: {},
  quality: "Auto",
  volume: 65,
  fx: 75,
  ambient: 20,
  sensitivity: 100,
  tutorial: true,
  record: 0,
};
try {
  const data = JSON.parse(localStorage.legends || "{}");
  for (const key of Object.keys(profile)) {
    const val = data[key];
    if (
      typeof val === "number" &&
      typeof profile[key] === "number" &&
      Number.isFinite(val) &&
      val >= 0
    )
      profile[key] = val;
    if (typeof val === "boolean" && typeof profile[key] === "boolean")
      profile[key] = val;
  }
  if (typeof data.name === "string") profile.name = data.name.slice(0, 18);
  if (["Auto", "Low", "Medium", "High"].includes(data.quality))
    profile.quality = data.quality;
  for (const flag of [
    "motion",
    "contrast",
    "particles",
    "mute",
    "vibrate",
    "skin",
  ])
    profile[flag] = data[flag] === true;
  for (let i = 0; i < 10; i++) {
    if (data.badges?.[i] === true) profile.badges[i] = true;
    const score = data.best?.[i];
    if (i < 7 && Number.isFinite(score) && score >= 0) profile.best[i] = score;
  }
  const tour = data.tour;
  if (
    Array.isArray(tour?.history) &&
    tour.history.length <= 7 &&
    tour.history.every(
      (pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair.every((n) => Number.isInteger(n) && n >= 0 && n <= 100),
    )
  ) {
    const sum = (i) => tour.history.reduce((n, row) => n + row[i], 0);
    profile.tour = {
      local: tour.local === true,
      history: tour.history,
      a: sum(0),
      b: sum(1),
    };
  }
} catch {}
export function save() {
  try {
    localStorage.legends = JSON.stringify(profile);
  } catch {}
}
let ac: AudioContext, hum: GainNode, air: AudioBuffer;
function classroom() {
  if (!ac || document.hidden || !profile.ambient || profile.mute) return;
  let t = ac.currentTime;
  for (let n = 0; n < 2; n++) {
    let o = ac.createOscillator(),
      g = ac.createGain(),
      a = t + n * 0.18;
    o.frequency.setValueAtTime(1600 + n * 230, a);
    o.frequency.exponentialRampToValueAtTime(2580, a + 0.13);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(
      profile.volume * profile.ambient * 0.000014,
      a + 0.05,
    );
    g.gain.exponentialRampToValueAtTime(0.00001, a + 0.14);
    o.connect(g);
    g.connect(ac.destination);
    o.start(a);
    o.stop(a + 0.15);
  }
}
function buffer() {
  let n = ac.sampleRate,
    buf = ac.createBuffer(1, n, n),
    a = buf.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  return buf;
}
export function sound(hz = 440, d = 0.12, noise = false) {
  if (
    !window.AudioContext ||
    (!ac &&
      (document.hidden ||
        (!navigator.userActivation?.hasBeenActive &&
          navigator.userActivation !== undefined)))
  )
    return;
  if (!ac) {
    try {
      ac = new AudioContext();
    } catch {
      return;
    }
    air = buffer();
    setInterval(classroom, 13700);
    hum = ac.createGain();
    hum.connect(ac.destination);
    let fan = ac.createOscillator();
    fan.frequency.value = 53;
    fan.connect(hum);
    fan.start();
  }
  if (ac.state === "suspended" && !document.hidden) ac.resume().catch(() => {});
  hum.gain.value =
    profile.mute || document.hidden
      ? 0
      : profile.volume * profile.ambient * 0.000008;
  if (profile.mute || !hz) return;
  let t = ac.currentTime,
    g = ac.createGain(),
    o = ac.createOscillator();
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(hz * (noise ? 0.15 : 1.32), t + d);
  if (noise) {
    let src = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    src.buffer = air;
    f.type = "bandpass";
    f.frequency.value = hz * 4;
    f.frequency.exponentialRampToValueAtTime(hz, t + d);
    src.connect(f);
    f.connect(g);
    src.start();
    src.stop(t + d);
  }
  o.type = noise ? "sawtooth" : "sine";
  g.gain.value = profile.volume * profile.fx * 0.000023;
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(t + d);
}
export function aim(pos, target = V()) {
  cam.position.copy(pos);
  cam.lookAt(target);
  cam.updateMatrixWorld();
}
const ndc = new T.Vector2(),
  ground = new T.Plane(V(0, 1, 0));
export function pointer(x, y, h = 0) {
  ground.constant = -h;
  ray.setFromCamera(
    ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    cam,
  );
  return ray.ray.intersectPlane(ground, V()) || V();
}
export function screen(p) {
  let v = p.clone().project(cam);
  return [((1 + v.x) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
}
const light = new T.DirectionalLight(0xffebc9, 1.72);
const resources = new Map<string, T.BufferGeometry | T.Texture>();
export function shared<A extends T.BufferGeometry | T.Texture>(
  key: string,
  make: () => A,
): A {
  if (!resources.has(key)) resources.set(key, make());
  return resources.get(key) as A;
}
export function clear() {
  let pool = new Set<any>(resources.values());
  resources.clear();
  scene.traverse((m: any) => {
    if (m.geometry) pool.add(m.geometry);
    if (m.isInstancedMesh) pool.add(m);
    if (m.material) {
      pool.add(m.material);
      if (m.material.map) pool.add(m.material.map);
    }
    if (m.shadow && m !== light) pool.add(m.shadow);
  });
  pool.forEach((p) => p.dispose());
  scene.clear();
  cam.fov = 40;
  cam.updateProjectionMatrix();
  scene.background = new T.Color(0xffe4bb);
  scene.fog = new T.FogExp2(0xffe0ac, 0.022);
  light.position.set(-6, 8, -3);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(profile.quality === "High" ? 2048 : 1024);
  Object.assign(light.shadow.camera, {
    left: -1,
    right: 1,
    top: 1,
    bottom: -1,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.radius = 3;
  light.shadow.normalBias = 0.001;
  light.shadow.bias = -0.00015;
  scene.add(light, new T.HemisphereLight(0xfffaff, 0xffd2aa, 1.81));
}
export type Game = {
  resize: () => void;
  active?: () => boolean;
  tick?: (dt: number) => void;
  down?: (x: number, y: number) => void;
  move?: (x: number, y: number) => void;
  up?: (x: number, y: number) => void;
  cancel?: () => void;
  key?: (key: string, on: boolean) => void;
  dispose?: () => void;
};
export type Context = {
  mode: string;
  level: string;
  local: boolean;
  short: boolean;
  ai: string;
  options: any;
  hud: (s: string, tip?: string) => void;
  buttons: (items: Record<string, () => void>) => void;
  end: (s: string, a: number, b: number, win: number, max: number) => void;
  badge: (id: number) => void;
};
export function top(width, depth, tilt = 0.13) {
  let d =
    Math.max(
      width / cam.aspect,
      depth *
        (touch
          ? Math.max(1, innerHeight / Math.max(220, innerHeight - 112))
          : 1),
    ) / 0.69;
  aim(V(0, d, d * tilt));
}
export function arrow() {
  let a = new T.ArrowHelper(V(0, 0, -1), V(), 0.1, 0xff4824, 0.025, 0.025);
  scene.add(a);
  a.visible = false;
  return a;
}
export function drag(a, origin, vec, max) {
  vec.clampLength(0, max);
  a.visible = vec.length() > 0.002;
  a.position.copy(origin);
  a.setDirection(vec.clone().normalize());
  a.setLength(vec.length(), 0.024, 0.024);
  return vec;
}
