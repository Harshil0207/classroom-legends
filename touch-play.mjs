import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
  });
  await p.addInitScript(
    () => (localStorage.legends = JSON.stringify({ motion: true, mute: true })),
  );
  p.setDefaultTimeout(3500);
  p.on("pageerror", console.log);
  await p.goto("http://127.0.0.1:5197");
  await p.waitForSelector(".label");
  const session = await p.context().newCDPSession(p);
  const send = (type, ...touchPoints) =>
    session.send("Input.dispatchTouchEvent", {
      type: "touch" + type,
      touchPoints,
    });
  const core = await p.evaluate(async () => {
    const { FrameBudget } = await import("./mobile.js");
    const f = new FrameBudget(),
      levels = [f.level];
    for (let ms of [...Array(140).fill(50), ...Array(1300).fill(16)])
      if (f.sample(ms)) levels.push(f.level);
    return levels;
  });
  assert.deepEqual(core, [3, 2, 1, 0, 1, 2, 3]);
  await send("Start", { x: 110, y: 145 });
  await send("Move", { x: 320, y: 160 });
  await send("End");
  await p.waitForTimeout(450);
  assert.equal(await p.locator("#shade").count(), 0);
  for (const i of [1, 3, 5]) {
    await p.locator(".label").nth(i).tap();
    await p.tap("footer button:first-child");
    await p.waitForSelector("#score");
    await p.waitForTimeout(1250);
    if (i === 5) {
      await send("Start", { x: 425, y: 291 });
      await send("Move", { x: 420, y: 135 });
      await send("End");
      await p.waitForSelector('#buttons button:text("Boost")');
      let boost = await p.locator("#buttons button").boundingBox();
      let finger = { x: 320, y: 215, id: 1 };
      await send("Start", finger);
      await send("Move", (finger = { x: 345, y: 195, id: 1 }));
      await send("Start", finger, { id: 2, x: boost.x + 22, y: boost.y + 20 });
      await p.waitForFunction(() =>
        document.querySelector("#hint").textContent.match(/Boost [0-9]/),
      );
      await send("End", finger);
      await send("End");
      console.log("Flight", await p.locator("#score").innerText());
    } else {
      let pos = await p.evaluate(async (i) => {
        let { screen, V } = await import("./core.js");
        let [x, y] = screen(V(0, 0.01, i === 1 ? 0.234 : 0.198));
        return { x, y };
      }, i);
      let end = { ...pos, x: pos.x - 60 };
      let drag = async () => {
        await send("Start", pos);
        await send("Move", end);
        await p.waitForFunction(() =>
          document.querySelector("#hint").textContent.includes("Power"),
        );
      };
      await drag();
      await send("Cancel");
      await p.waitForFunction(
        () => !document.querySelector("#hint").textContent.includes("Power"),
      );
      await drag();
      await p.setViewportSize({ width: 390, height: 844 });
      await send("End");
      await p.setViewportSize({ width: 844, height: 390 });
      await p.waitForTimeout(250);
      await drag();
      console.log(
        i,
        await p.locator("#score").innerText(),
        await p.locator("#hint").innerText(),
      );
      await send("End");
      await p.waitForFunction(() =>
        document.querySelector("#hint").textContent.includes("In play"),
      );
    }
    await p.waitForTimeout(470);
    await p.tap("#home");
    await p.tap("footer button:last-child");
    await p.waitForSelector(".label");
  }
} finally {
  await b.close();
}
