import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const tab = await browser.newPage({ viewport: { width: 720, height: 540 } });
  await tab.goto(process.env.URL || "http://127.0.0.1:5197");
  await tab.waitForSelector(".label");
  const result = await tab.evaluate(async () => {
    const core = await import("./core.js"),
      { screen, V, profile, clear, scene } = core;
    document.querySelector("#settings").click();
    profile.mute = true;
    await (await import("./physics.js")).init();
    let hud, hint, out, buttons, game;
    const run = async (name, mode, local = false) => {
      game?.dispose?.();
      clear();
      hud = hint = "";
      out = null;
      buttons = {};
      game = (await import("./" + name + ".js")).default({
        mode,
        ai: "Hard",
        short: false,
        local,
        options: { eight: 8, wickets: 2, overs: 1 },
        level: name === "back" ? "Classroom" : "Clean",
        badge() {},
        hud(a, b) {
          hud = a;
          hint = b;
        },
        buttons(a) {
          buttons = a;
        },
        end(...a) {
          out = a;
        },
      });
      game.resize();
    };
    const tick = (n, rate = 60) => {
      for (let i = 0; i < n && !out; i++) game.tick(1 / rate);
    };
    const trials = [];
    for (let rate of [30, 60, 120]) {
      await run("back", "Classic");
      tick(rate / 2, rate);
      for (let [x, y] of [
        [350, 249],
        [630, 277],
        [306, 244],
        [393, 242],
      ]) {
        game.down(360, 432);
        game.move(x, y);
        tick(2, rate);
        let predicted = /On target|Bank lined/.test(hint);
        game.up(x, y);
        tick(Math.round(rate * 1.16), rate);
        let actual = /BASKET|BANK|LONG SHOT/.test(hint);
        trials.push([rate, predicted, actual, hud]);
        tick(Math.round(rate * 1.18), rate);
      }
    }
    const matches = [];
    for (let [name, mode, z] of [
      ["erasers", "Duel", 0.234],
      ["football", "Arcade", 0.198],
      ["football", "Classic", 0.18],
    ]) {
      for (let rate of [30, 60, 120]) {
        await run(name, mode, true);
        tick(rate / 2, rate);
        game.down(...screen(V(0, 0.01, z)));
        game.move(...screen(V(0, 0.01, z + 0.142)));
        game.up(...screen(V(0, 0.01, z + 0.142)));
        tick(rate * 4, rate);
        matches.push([name, mode, rate, out?.[0] || hud]);
      }
    }
    await run("hand", "Quick match", true);
    buttons.Odd();
    buttons.Bat();
    buttons[6]();
    let privateState = [Object.keys(buttons), hint];
    buttons["Ready P2"]();
    buttons[6]();
    tick(40);
    const wicket = [hud, hint];
    return { trials, matches, privateState, wicket };
  });
  console.log(result);
  for (let [i, [, predicted, actual]] of result.trials.entries()) {
    assert.equal(predicted, actual);
    assert.equal(actual, i % 4 !== 1);
  }
  for (let i = 0; i < 9; i++)
    assert.equal(result.matches[i][3], result.matches[i - (i % 3)][3]);
  assert.deepEqual(result.privateState[0], ["Ready P2"]);
  assert.match(result.wicket[0], /0\/1/);
} finally {
  await browser.close();
}
