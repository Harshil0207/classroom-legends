import { chromium } from "playwright-core";
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on("pageerror", (e) => {
    console.log(e.stack);
    process.exitCode = 1;
  });
  p.setDefaultTimeout(6000);
  await p.goto(process.env.URL || "http://127.0.0.1:5197");
  await p.waitForTimeout(1400);
  let memory = [];
  for (let i = 0; i < 7; i++) {
    await p.locator(".label").nth(i).click();
    await p.click("footer button:first-child");
    await p.waitForSelector("#score");
    await p.waitForTimeout(600);
    console.log(i, await p.locator("#score").textContent());
    await p.screenshot({ path: "g" + i + ".png" });
    await p.click("#pause");
    await p.click("footer button:first-child");
    await p.click("#home");
    await p.click("footer button:last-child");
    await p.waitForTimeout(250);
    memory.push(
      await p.evaluate(async () => ({
        ...(await import("./core.js")).renderer.info.memory,
      })),
    );
  }
  console.log("Returned menu GPU objects", memory);
  for (let [width, height] of [
    [360, 800],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932],
    [667, 375],
    [844, 390],
    [915, 412],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(200);
    let overlaps = await p.evaluate(() => {
      let els = Array.from(document.querySelectorAll("button,.logo")).map((e) =>
        e.getBoundingClientRect(),
      );
      return els.flatMap((a, i) =>
        a.left < 0 ||
        a.right > innerWidth ||
        a.bottom > innerHeight ||
        els.some(
          (b, j) =>
            j < i &&
            a.left < b.right &&
            a.right > b.left &&
            a.bottom > b.top &&
            a.top < b.bottom,
        )
          ? [i]
          : [],
      );
    });
    console.log(width, overlaps);
    if (overlaps.length) process.exitCode = 1;
  }
} finally {
  await b.close();
}
