import { T, V, renderer, scene, profile } from "./core.js";
// Cache the distant classroom independently of foreground hover and pointer updates.
export function vista(room: T.Group) {
  const camera = new T.PerspectiveCamera(30, 1, 0.08, 30);
  const buffer = new T.WebGLRenderTarget(2, 2, { depthBuffer: true });
  const original = scene.background;
  const sun = scene.children.find((o) => o instanceof T.DirectionalLight);
  sun.castShadow = false;
  let timer = 0;
  function resize() {
    const narrow = innerWidth / innerHeight < 0.91;
    let width = Math.min(
      Math.round(innerWidth * renderer.getPixelRatio()),
      profile.quality === "Low" ? 720 : 1440,
    );
    let h = narrow ? 0.25 : 0.295,
      aspect = innerWidth / innerHeight / h;
    buffer.setSize(width, Math.ceil(width / aspect));
    camera.aspect = aspect;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(2.15, 5.56 / aspect) / 9),
    );
    camera.position.set(0, 1.16, 1.38);
    camera.lookAt(0, 0.68, -7.6);
    camera.updateProjectionMatrix();
    buffer.texture.repeat.set(1, 1 / h);
    buffer.texture.offset.y = 1 - 1 / h;
    timer = 0;
  }
  function draw(dt: number, opening: boolean) {
    if (opening) {
      room.visible = true;
      scene.background = original;
      return;
    }
    timer -= dt;
    if (timer <= 0) {
      timer = profile.motion
        ? Infinity
        : profile.quality === "Low"
          ? 0.18
          : 0.11;
      let others = scene.children.filter(
        (m) => m.visible && m !== room && !(m as T.Light).isLight,
      );
      others.forEach((o) => (o.visible = false));
      room.visible = true;
      scene.background = original;
      let shadows = renderer.shadowMap.enabled;
      renderer.shadowMap.enabled = false;
      renderer.setRenderTarget(buffer);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.shadowMap.enabled = shadows;
      others.forEach((o) => (o.visible = true));
    }
    scene.background = buffer.texture;
    room.visible = false;
  }
  return {
    resize,
    draw,
    dispose() {
      scene.background = original;
      sun.castShadow = true;
      buffer.dispose();
    },
  };
}
