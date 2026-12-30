import { chromium } from "playwright-core";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  await p.goto("http://127.0.0.1:5197");
  await p.waitForSelector(".label");
  console.log(
    await p.evaluate(async () => {
      const gl = (await import("./core.js")).renderer.getContext();
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return [
        innerWidth,
        innerHeight,
        devicePixelRatio,
        ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      ];
    }),
  );
  await p.evaluate(async () => {
    let { renderer: r } = await import("./core.js");
    window.r = r;
    let render = r.render.bind(r);
    window.samples = [];
    r.render = (...a) => {
      let main = !r.getRenderTarget();
      render(...a);
      if (main)
        samples.push([
          performance.now(),
          r.info.render.calls,
          r.info.render.triangles,
        ]);
    };
  });
  for (let i of [-1, 1, 5]) {
    if (i >= 0) {
      await p
        .locator(".label")
        .nth(i)
        .evaluate((el) => el.click());
      await p
        .locator("footer button")
        .first()
        .evaluate((el) => el.click());
      await p.waitForSelector("#score");
    }
    if (i === 5) await p.keyboard.press("Space");
    await p.waitForTimeout(2400);
    console.log(
      i,
      await p.evaluate(async () => {
        samples.length = 0;
        let start = performance.now();
        await new Promise((f) => setTimeout(f, 3000));
        return {
          fps: (samples.length * 1000) / (performance.now() - start),
          frame: samples.at(-1),
          buffer: [r.domElement.width, r.domElement.height],
          ...r.info.memory,
        };
      }),
    );
    if (i === 1) {
      await p.click("#home");
      await p.click("footer button:last-child");
    }
  }
} finally {
  await b.close();
}
