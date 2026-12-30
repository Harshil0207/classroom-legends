import * as T from "three";
import { oak } from "./surfaces.js";
export { brass } from "./surfaces.js";

export function lightRig() {
  const rig = new T.Group();
  const sun = new T.DirectionalLight(0xffebc9, 1.72);
  sun.position.set(-6, 8, -3);
  rig.add(sun, sun.target, new T.HemisphereLight(0xfffaff, 0xffd2aa, 1.81));
  return rig;
}
export function oakMap(low = false) {
  const el = document.createElement("canvas");
  el.width = low ? 1024 : 1728;
  el.height = low ? 640 : 1056;
  oak(el.getContext("2d")!);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// Object and shadow are siblings under a placement group. The object rests at local y=0.
export function lift(
  object: T.Object3D,
  shadow: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>,
  selected: boolean,
  dt: number,
) {
  const y = (object.position.y +=
    (Number(selected) * 0.027 - object.position.y) * Math.min(1, dt * 12));
  shadow.position.set(y * 0.68, 0.00038, y * 0.36);
  shadow.material.opacity = 0.82 - y * 13;
}
export function contact(root: T.Object3D, span = 0.36) {
  const el = document.createElement("canvas");
  el.width = el.height = 256;
  const c = el.getContext("2d")!;
  const v = new T.Vector3();
  root.updateWorldMatrix(true, true);
  const parentInverse = (
    root.parent?.matrixWorld.clone() ?? new T.Matrix4()
  ).invert();
  const mask = document.createElement("canvas");
  mask.width = mask.height = 256;
  const ink = mask.getContext("2d")!;
  function silhouette(slope: number) {
    ink.clearRect(0, 0, 256, 256);
    ink.fillStyle = "#230e05";
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh) return;
      const { index, attributes } = o.geometry,
        pos = attributes.position;
      const coords: number[][] = [];
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i)
          .applyMatrix4(o.matrixWorld)
          .applyMatrix4(parentInverse);
        coords.push([
          128 + (256 * (v.x + slope * v.y)) / span,
          128 + (256 * (v.z + slope * v.y * 0.54)) / span,
        ]);
      }
      for (let i = 0; i < (index?.count || pos.count); i += 3) {
        let a = coords[index ? index.getX(i) : i],
          b = coords[index ? index.getX(i + 1) : i + 1],
          c = coords[index ? index.getX(i + 2) : i + 2];
        ink.beginPath();
        ink.moveTo(a[0], a[1]);
        ink.lineTo(b[0], b[1]);
        ink.lineTo(c[0], c[1]);
        ink.fill();
      }
    });
  }
  for (const [slope, blur, alpha] of [
    [0.46, 4, 0.32],
    [0.12, 8, 0.28],
    [0.06, 2, 0.24],
  ]) {
    silhouette(slope);
    c.globalAlpha = alpha;
    c.filter = "blur(" + blur + "px)";
    c.drawImage(mask, 0, 0);
  }

  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(
    new T.PlaneGeometry(span, span).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    }),
  );
  m.position.y = 0.00038;
  return m;
}
