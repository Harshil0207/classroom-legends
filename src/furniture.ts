import { T } from "./core.js";
import { tex, box, cyl, group, flat, orb } from "./art.js";
import { seed } from "./finish.js";
export function tiles() {
  return tex((c) => {
    let r = seed(71);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        let x = i * 64,
          y = j * 32;
        c.fillStyle = "#6f5d4b";
        c.fillRect(x, y, 64, 32);
        c.fillStyle = "hsl(34 23% " + (57 + 8 * r()) + "%)";
        c.fillRect(x, y, 63, 31);
        c.fillStyle = "#fff5d353";
        c.fillRect(x, y, 63, 1);
      }
    for (let i = 0; i < 15666; i++) {
      c.fillStyle = i % 2 ? "#30190c35" : "#fff4d838";
      c.fillRect(r() * 1024, r() * 512, 1.5, 0.8);
    }
  });
}
export function namePlate() {
  return tex(
    (c) => {
      c.fillStyle = "#fff2c9";
      c.fillRect(0, 0, 512, 256);
      c.strokeStyle = "#994336";
      c.lineWidth = 6;
      c.strokeRect(10, 10, 492, 236);
      c.font = "bold 38px Georgia";
      c.fillStyle = "#94412c";
      c.fillText("SCHOOL NOTEBOOK", 42, 60);
      c.fillStyle = "#1d4678";
      c.font = "36px Comic Sans MS, cursive";
      c.fillText("Class VII-B", 64, 142);
      c.fillText("Roll No.  27", 64, 205);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(47, 154);
      c.lineTo(445, 154);
      c.moveTo(47, 214);
      c.lineTo(445, 214);
      c.stroke();
    },
    512,
    256,
  );
}
export function pupil(a, j, s) {
  let uniform = j % 2 ? 0xb8d5e6 : 0xd7e3e3;
  for (let k of [-1, 1]) {
    orb(a, k * 0.19, 0.14, 0, 0.085, uniform).scale.set(1, 1.59, 1);
    orb(a, k * 0.176, 0.464, 0.006, 0.043, 0xac5a30);
    box(a, k * 0.141, 0.188, 0.135, 0.038, 0.28, 0.013, 0x294860).rotation.z =
      k * 0.22;
  }
  cyl(a, 0, 0.328, 0, 0.116, 0.068, 0xf6f2e6);
  if ((j + s + 1) % 3 === 0)
    for (let k of [-1, 1]) {
      orb(a, k * 0.124, 0.497, 0.152, 0.066, 0x241717);
      orb(a, k * 0.136, 0.396, 0.157, 0.046, 0x241717).scale.y = 1.9;
      box(a, k * 0.136, 0.443, 0.2, 0.115, 0.035, 0.023, 0xb02326).rotation.z =
        k * 0.21;
    }
  box(a, 0.46, -0.129, 0.133, 0.259, 0.205, 0.071, 0x39506b, 0.032);
  box(a, 0.46, -0.054, 0.176, 0.24, 0.013, 0.006, 0xedbe46);
  box(a, 0.46, -0.144, 0.176, 0.131, 0.054, 0.006, 0xf5ddac);
}
export function batchRoom(root: T.Group) {
  // Only static opaque shapes are batched. Animated nodes retain their transforms.
  root.updateMatrixWorld(true);
  let bins = new Map<string, T.Mesh[]>();
  root.traverse((obj: any) => {
    if (
      !obj.isMesh ||
      obj.isInstancedMesh ||
      !obj.material.isMeshStandardMaterial
    )
      return;
    if (obj.parent !== root && !obj.parent.userData.stationary) return;
    let mat = obj.material,
      geo = obj.geometry;
    let type = geo.type;
    if (type === "ExtrudeGeometry") {
      geo.computeBoundingBox();
      type += geo.boundingBox.getSize(new T.Vector3()).toArray().join(",");
    } else if (
      !["BoxGeometry", "CylinderGeometry", "SphereGeometry"].includes(type)
    )
      return;
    let key = [
      type,
      mat.map?.id,
      mat.metalness,
      mat.roughness,
      obj.castShadow,
    ].join("/");
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(obj);
  });
  for (let meshes of bins.values()) {
    if (meshes.length < 2) continue;
    let first = meshes[0],
      geometry = first.geometry,
      mat = (first.material as T.MeshStandardMaterial).clone();
    mat.color.set(0xffffff);
    if (geometry.type === "BoxGeometry") geometry = new T.BoxGeometry();
    if (geometry.type === "SphereGeometry")
      geometry = new T.SphereGeometry(1, 14, 10);
    if (geometry.type === "CylinderGeometry")
      geometry = new T.CylinderGeometry(1, 1, 1, 16);
    let batch = new T.InstancedMesh(geometry, mat, meshes.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = true;
    meshes.forEach((m: any, i) => {
      let matrix = m.matrixWorld.clone(),
        p = m.geometry.parameters;
      if (geometry.type === "BoxGeometry")
        matrix.scale(new T.Vector3(p.width, p.height, p.depth));
      if (geometry.type === "SphereGeometry")
        matrix.scale(new T.Vector3().setScalar(p.radius));
      if (geometry.type === "CylinderGeometry")
        matrix.scale(new T.Vector3(p.radiusTop, p.height, p.radiusTop));
      batch.setMatrixAt(i, matrix);
      batch.setColorAt(i, m.material.color);
      m.removeFromParent();
    });
    root.add(batch);
  }
}
