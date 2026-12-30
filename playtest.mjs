import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 720, height: 540 } });
const errors = [];
p.on("pageerror", (e) => {
  console.log(e.stack);
  errors.push(e.message);
});
p.setDefaultTimeout(6000);
const click = (selector) => p.locator(selector).first().click();
const wait = (ms) => p.waitForTimeout(ms);
const read = () =>
  p.evaluate(() => [
    document.querySelector("#score")?.textContent,
    document.querySelector("#hint")?.textContent,
    document.querySelector("h2")?.textContent,
  ]);
async function start(i) {
  await p.goto(process.env.URL || "http://127.0.0.1:5197/");
  await p.locator(".label").nth(i).click();
  await click("footer button");
  await p.waitForSelector("#score");
  await wait(510);
}
const photo = (i) => p.screenshot({ path: "action-" + i + ".png" });
async function drag(x, y, u, v, id) {
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(u, v, { steps: 4 });
  await wait(250);
  if (id !== undefined) await photo(id);
  await p.mouse.up();
}
try {
  for (let i = 0; i < 7; i++) {
    await start(i);
    switch (i) {
      case 0:
        await drag(360, 432, 350, 249, i);
        break;
      case 1:
        await drag(360, 374, 360, 443, i);
        break;
      case 2:
        await click("#buttons button");
        await p.waitForFunction(() =>
          document.querySelector("#hint").textContent.includes("Mark ink"),
        );
        await p.mouse.click(260, 250);
        await wait(196);
        await photo(i);
        break;
      case 3:
        await drag(360, 360, 360, 426, i);
        break;
      case 4:
      case 6:
        await click("#buttons button");
        await click("#buttons button");
        if (i === 4) {
          if (await p.locator("#buttons button").count())
            await click("#buttons button");
          await wait(770);
        } else {
          await p.keyboard.press("6");
          await wait(670);
        }
        await photo(i);
        break;
      case 5:
        await drag(360, 395, 369, 250);
        await p.keyboard.down("d");
        await wait(145);
        await p.keyboard.up("d");
        await p.keyboard.press("Space");
        await wait(710);
        await photo(i);
        break;
    }
    console.log(i, await read());
    await wait(1250);
    console.log("after", await read());
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
