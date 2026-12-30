import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const root = process.env.URL || "http://127.0.0.1:5321";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [],
  warnings = new Set();
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push(e.stack));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    if (m.type() === "warning") warnings.add(m.text().slice(0, 170));
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  p.on("requestfailed", (r) => errors.push(r.url()));
  const c = await p.context().newCDPSession(p);
  await c.send("Network.enable");
  await c.send("Network.setCacheDisabled", { cacheDisabled: true });
  let draws = [];
  for (let i = 0; i < 3; i++) {
    await p.goto(root);
    await p.waitForFunction(
      () => performance.getEntriesByName("classroom-first-render").length,
    );
    draws.push(
      Math.round(
        await p.evaluate(
          () =>
            performance.getEntriesByName("classroom-first-render")[0].startTime,
        ),
      ),
    );
  }
  console.log("Uncached first render submission ms", draws);
  await c.send("Network.setCacheDisabled", { cacheDisabled: false });
  const click = (s) => p.locator(s).first().click();
  await click("#audio");
  for (let selector of [
    "#list",
    "#profile",
    "#settings",
    "#ach",
    "#tour",
    "#surprise",
  ]) {
    await click(selector);
    await click("#close");
    await p.waitForSelector(".label");
  }
  const times = [];
  for (let i = 0; i < 7; i++) {
    const label = p.locator(".label").nth(i);
    await label.click();
    let name = await p.innerText("h2");
    assert((await p.innerText("#how")).length > 50);
    let mode = p.locator("#mode");
    await mode.selectOption({
      index: (await mode.locator("option").count()) - 1,
    });
    await mode.selectOption({ index: 0 });
    let ms = await p.evaluate(() => {
      const start = performance.now();
      document.querySelector("footer button").click();
      return new Promise((resolve) => {
        function check() {
          if (document.querySelector("#score"))
            requestAnimationFrame(() =>
              resolve(Math.round(performance.now() - start)),
            );
          else if (performance.now() - start > 8000) resolve(-1);
          else requestAnimationFrame(check);
        }
        check();
      });
    });
    assert(ms > 0, name);
    times.push([name, ms]);
    await click("#pause");
    await p.getByText("How to play", { exact: true }).click();
    await click("footer button");
    await click("footer button");
    await click("#restart");
    await click("footer button:last-child");
    await p.waitForSelector("#score");
    assert.equal(await p.locator("canvas").count(), 1);
    await click("#home");
    await click("footer button:last-child");
    await p.waitForSelector(".label");
  }
  console.log("Play to HUD plus one frame ms", times);
  console.log("Errors", errors, "Warnings", [...warnings].slice(0, 6));
  assert.equal(errors.length, 0);
  await p.evaluate(() => {
    localStorage.legends = JSON.stringify({
      tour: { history: [null] },
      best: null,
      name: 42,
      badges: null,
    });
  });
  await p.reload();
  await p.waitForSelector(".label");
  await click("#profile");
  await click("#close");
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
