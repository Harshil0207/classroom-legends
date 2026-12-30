import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => {
    console.error(e);
    process.exitCode = 1;
  });
  await page.addInitScript(
    () => (localStorage.legends = JSON.stringify({ motion: true, mute: true })),
  );
  await page.goto(process.env.URL || "http://127.0.0.1:5197");
  await page.waitForSelector(".label");
  const sizes = [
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
  ];
  let checks = 0;
  for (let game = -1; game < 7; game++) {
    if (game >= 0) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(100);
      const label = page.locator(".label").nth(game);
      let x = await label.evaluate(
        (el) => (parseFloat(el.style.left) * innerWidth) / 100,
      );
      let y = await label.evaluate(
        (el) => (parseFloat(el.style.top) / 100 - 0.088) * innerHeight,
      );
      await page.touchscreen.tap(x, y);
      await page.tap("footer button:first-child");
      await page.waitForSelector("#score");
      console.log(game, await page.locator("#score").innerText());
      assert.equal(await page.locator("#score").count(), 1);
      if (game === 6) {
        await page.tap("#buttons button:first-child");
        await page.tap("#buttons button:first-child");
      }
    }
    for (let [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => {
        let root = document.documentElement.style;
        root.setProperty("--st", innerWidth === 390 ? "44px" : "0px");
        root.setProperty(
          "--sb",
          innerWidth === 390 ? "34px" : innerWidth === 844 ? "21px" : "0px",
        );
        for (let k of ["--sl", "--sr"])
          root.setProperty(k, innerWidth === 844 ? "44px" : "0px");
        return new Promise((f) =>
          requestAnimationFrame(() => requestAnimationFrame(() => f())),
        );
      });
      const bad = await page.evaluate(() => {
        if (innerWidth !== document.documentElement.clientWidth)
          return ["viewport overflow"];
        let nodes = [
          ...document.querySelectorAll("button,.logo,#score,#hint"),
        ].filter((el) => el.offsetWidth);
        return nodes.flatMap((el, i) => {
          let a = el.getBoundingClientRect();
          let other = nodes.slice(0, i).find((n) => {
            let b = n.getBoundingClientRect();
            return (
              a.left < b.right &&
              a.right > b.left &&
              a.bottom > b.top &&
              a.top < b.bottom
            );
          });
          if (
            other ||
            a.left < 0 ||
            a.top < 0 ||
            a.right > innerWidth + 0.1 ||
            a.bottom > innerHeight + 0.1 ||
            (el.matches("button:not(.label)") &&
              (a.width < 43.9 || a.height < 43.9))
          )
            return [
              [
                el.id || el.textContent,
                other?.id || other?.textContent,
                Math.round(a.width),
                Math.round(a.height),
              ],
            ];
          return [];
        });
      });
      if (bad.length) {
        console.log("issues", game, width, bad);
        process.exitCode = 1;
      }
      if ([390, 844].includes(width) && [-1, 1, 6].includes(game))
        await page.screenshot({ path: "touch" + game + "-" + width + ".png" });
      checks++;
    }
    if (game >= 0) {
      await page.tap("#home");
      await page.tap("footer button:last-child");
      await page.waitForSelector(".label");
    }
  }
  console.log(checks, "layouts");
} finally {
  await b.close();
}
