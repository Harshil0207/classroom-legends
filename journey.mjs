import { chromium } from "playwright-core";
import assert from "node:assert/strict";
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let page = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => {
    console.log(e.stack);
    process.exitCode = 1;
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5197");
  await page.tap("#audio");
  await page.tap("#settings");
  await page.check("#motion");
  await page.selectOption("#quality", "Low");
  await page.tap("footer button:first-child");
  await page.tap("#tour");
  await page.tap("footer button:first-child");
  let click = async (s) =>
    page
      .locator(s)
      .first()
      .evaluate((e) => e.click());
  let fire = async (x, y, dx, dy, cancel = false) =>
    page.evaluate(
      ([x, y, dx, dy, cancel]) => {
        let el = document.querySelector("canvas");
        let send = (kind, x, y) =>
          el.dispatchEvent(
            new PointerEvent("pointer" + kind, {
              pointerId: 1,
              clientX: x,
              clientY: y,
            }),
          );
        el.setPointerCapture = () => {};
        send("down", x, y);
        send("move", x + dx, y + dy);
        send(cancel ? "cancel" : "up", x + dx, y + dy);
      },
      [x, y, dx, dy, cancel],
    );
  for (let i = 0; i < 7; i++) {
    await click("footer button");
    await page.waitForSelector("#score");
    if (i === 0) {
      let session = await page.context().newCDPSession(page);
      const touch = (type, points) =>
        session.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await touch("touchStart", [{ x: 195, y: 500 }]);
      await touch("touchMove", [{ x: 191, y: 360 }]);
      await touch("touchCancel", []);
      await touch("touchStart", [{ x: 195, y: 500 }]);
      await touch("touchMove", [{ x: 190, y: 368 }]);
      await touch("touchEnd", []);
    }
    for (let j = 0; j < 160; j++) {
      await page.waitForTimeout(120);
      if (await page.locator("#shade").count()) break;
      let action = page.locator("#buttons button").first();
      if (await action.count()) {
        await action.evaluate((e) => e.click()).catch(() => {});
        continue;
      }
      if (i === 0) await fire(195, 500, -6, -132);
      if (i === 2) await fire(100, 400, 0, 0);
      if (i === 1 || i === 3) {
        let [a, d] = await page.evaluate(async (i) => {
          let { screen, V } = await import("./core.js");
          return [
            screen(V(0, 0.01, i === 1 ? 0.234 : 0.198)),
            screen(V(0, 0.01, (i === 1 ? 0.234 : 0.198) + 0.142)),
          ];
        }, i);
        await fire(...a, d[0] - a[0], d[1] - a[1]);
      }
    }
    console.log(i, await page.locator("#shade h2").allTextContents());
    assert(
      await page.locator("#shade").count(),
      await page.locator("#score").textContent(),
    );
    if (i === 0) {
      await page.reload();
      await page.waitForSelector("#tour");
      let save = await page.evaluate(() => JSON.parse(localStorage.legends));
      assert(save.mute && save.tour.history.length === 1 && save.badges[0]);
      await click("#tour");
    }
    await click("footer button");
  }
  console.log(await page.locator("#shade").innerText());
  assert(
    await page.evaluate(() => {
      let p = JSON.parse(localStorage.legends);
      return p.plays === 7 && p.badges[8] && !p.tour && p.record <= 700;
    }),
  );
  await click("footer button");
  await page.locator(".label").nth(6).tap();
  await page.selectOption("#mode", "Last ball");
  await click("footer button");
  for (let j = 0; j < 45; j++) {
    await page.waitForTimeout(150);
    if (await page.locator("#shade").count()) break;
    if (await page.locator("#buttons button").count())
      await click("#buttons button");
  }
  await click("footer button");
  await page.waitForSelector("#score");
  console.log("Replay", await page.locator("#score").innerText());
} finally {
  await b.close();
}
