import { chromium } from "playwright-core";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
});
try {
  let page = await b.newPage({ viewport: { width: 1100, height: 680 } });
  page.on("response", (r) => {
    if (!r.ok()) console.log(r.url());
  });
  page.on("pageerror", (e) => console.log(e.message, e.stack));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await page.goto("http://127.0.0.1:5197");
  await page.waitForTimeout(1900);
  await page.screenshot({ path: "menu.png" });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "small.png" });
} finally {
  await b.close();
}
