import { T, scene } from "./core.js";
import { flat, mesh, box, tex, grain, paper } from "./art.js";
import { fibre } from "./prints.js";
export function pages(notebook = false) {
  const depth = notebook ? 0.012 : 0.027;
  box(
    scene,
    0,
    -depth,
    0,
    0.412,
    0.007,
    0.279,
    notebook ? 0x962f27 : 0x123751,
    0.006,
  );
  box(scene, 0, -depth * 0.5, 0, 0.4, depth - 0.002, 0.264, 0xffe8bb, 0.003);
  for (let i = 1; i < 5; i++)
    box(scene, 0, (-depth * i) / 5, 0.132, 0.398, 0.00048, 0.0008, 0xbb9863);
  box(scene, 0.145, -0.009, 0.122, 0.015, 0.002, 0.071, 0xc93323, 0.001);
  let texture = tex(grain),
    c = texture.image.getContext("2d") as CanvasRenderingContext2D;
  flat(scene, 0, 0, 0, 0.4, 0.264, texture);
  const columns = 44,
    rows = 8;
  const geo = new T.PlaneGeometry(0.2, 0.264, columns, rows).rotateX(
    -Math.PI / 2,
  );
  const pos = geo.attributes.position,
    uv = geo.attributes.uv;
  const back = tex((ctx) => {
    if (notebook) paper(ctx);
    else {
      ctx.fillStyle = "#f5e9c9";
      ctx.fillRect(0, 0, 1024, 512);
      ctx.fillStyle = "#a8a18d";
      for (let j = 0; j < 19; j++)
        ctx.fillRect(554, 42 + j * 24, j % 5 ? 414 : 306, 2);
    }
    fibre(ctx);
  });
  const under = flat(scene, 0, 0.00022, 0, 0.2, 0.264, back);
  under.castShadow = false;
  under.visible = false;
  const front = mesh(
    scene,
    geo,
    new T.MeshStandardMaterial({ map: texture, side: T.FrontSide }),
  );
  const reverse = mesh(
    scene,
    geo,
    new T.MeshStandardMaterial({ map: back, side: T.BackSide }),
  );
  front.frustumCulled = reverse.frustumCulled = false;
  front.visible = reverse.visible = false;
  const gradient = tex(
    (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, "#49200c00");
      g.addColorStop(0.5, "#49200cbb");
      g.addColorStop(1, "#49200c00");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 32);
    },
    128,
    32,
  );
  const shadow = flat(
    scene,
    0,
    0.00035,
    0,
    0.2,
    0.264,
    new T.MeshBasicMaterial({
      map: gradient,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.castShadow = false;
  shadow.visible = false;
  return {
    c,
    paint() {
      texture.needsUpdate = true;
    },
    fold(progress: number, s = 1) {
      const visible = progress > 0 && progress < 1;
      front.visible =
        reverse.visible =
        shadow.visible =
        under.visible =
          visible;
      under.position.x = s * 0.1;
      if (!visible) return;
      const t = progress * progress * (3 - 2 * progress),
        curve = Math.sin(Math.PI * t);
      front.material.side = s > 0 ? T.FrontSide : T.BackSide;
      reverse.material.side = s > 0 ? T.BackSide : T.FrontSide;
      shadow.position.x = s * 0.1 * Math.cos(Math.PI * t);
      shadow.material.opacity = curve * 0.2;
      shadow.scale.x = 0.45 + 0.55 * Math.abs(Math.cos(Math.PI * t));
      // Integrate tangent angles along each row to keep the moving sheet's length fixed.
      for (let row = 0; row <= rows; row++) {
        const z = row / rows - 0.5;
        let x = 0,
          y = 0.001;
        for (let col = 0; col <= columns; col++) {
          const u = col / columns,
            i = row * (columns + 1) + col;
          const angle =
            Math.PI * t +
            curve * ((0.5 - u) * (notebook ? 0.61 : 1.46) + z * u * 0.49);
          if (col) {
            x += (s * 0.2 * Math.cos(angle)) / columns;
            y += (0.2 * Math.sin(angle)) / columns;
          }
          pos.setXYZ(i, x, Math.max(0.0007, y), z * 0.264);
          uv.setX(i, 0.5 + s * u * 0.5);
        }
      }
      pos.needsUpdate = uv.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
