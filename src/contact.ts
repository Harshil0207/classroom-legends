import { T, scene, V } from "./core.js";
import { flat, tex } from "./art.js";
// Project the miniature from the window direction. Bake soft contact and cast
// shadows once, then translate and fade the texture as the piece lifts.
export function contact(root: T.Object3D) {
  root.updateMatrixWorld(true);
  const mask = document.createElement("canvas");
  mask.width = mask.height = 256;
  const ink = mask.getContext("2d"),
    v = V(),
    span = 0.36;
  function silhouette(slope: number) {
    ink.clearRect(0, 0, 256, 256);
    ink.fillStyle = "#230e05";
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh) return;
      const { index, attributes } = o.geometry,
        pos = attributes.position;
      const coords = [];
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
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
  const map = tex(
    (c) => {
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
    },
    256,
    256,
  );
  const m = flat(
    scene,
    0,
    0.0004,
    0,
    span,
    span,
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  m.castShadow = m.receiveShadow = false;
  return m;
}
