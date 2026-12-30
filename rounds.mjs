import { chromium } from "playwright-core";
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on("pageerror", (e) => {
    console.error(e);
    process.exitCode = 1;
  });
  await p.addInitScript(() => {
    let seed = 101;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  });
  await p.goto(process.env.URL || "http://127.0.0.1:5197");
  console.log(
    JSON.stringify(
      await p.evaluate(async () => {
        const core = await import("./core.js"),
          { screen, V, profile, scene } = core;
        profile.motion = true;
        await (await import("./physics.js")).init();
        document.querySelector("#audio").click();
        let reports = [];
        for (let short of [true, false])
          for (let local of [false, true])
            for (let [i, name] of [
              "back",
              "erasers",
              "notebook",
              "football",
              "book",
              "flight",
              "hand",
            ].entries()) {
              let actions = {},
                out,
                hud = "",
                hint = "",
                status = [];
              const game = (await import("./" + name + ".js")).default({
                level: ["Classroom", "Clean"][i],
                mode: [
                  "Classic",
                  "Duel",
                  "Classic",
                  "Arcade",
                  "Quick match",
                  "Distance",
                  "Quick match",
                ][i],
                local,
                short,
                ai: "Medium",
                options: { eight: 8, wickets: 2, overs: 1 },
                badge() {},
                buttons(a) {
                  actions = a;
                },
                hud(s, t) {
                  hud = s;
                  hint = t;
                  if (status.at(-1) !== s) status.push(s);
                },
                end(...args) {
                  out = args;
                },
              });
              game.resize();
              for (let n = 0; n < 6500 && !out; n++) {
                game.tick?.(1 / 60);
                if (n % 15 || out) continue;
                let key = Object.keys(actions)[0];
                if (key) {
                  actions[key]();
                  continue;
                }
                let side = hud.includes("P2") ? -1 : 1;
                if (!i) {
                  game.down(400, 480);
                  game.up(389, 277);
                }
                if (i === 1 || i === 3) {
                  let pieces = scene.children
                    .filter(
                      (o) =>
                        o.isGroup &&
                        o.children[0]?.geometry?.type === "CylinderGeometry",
                    )
                    .slice(-7);
                  let pos =
                    i === 3
                      ? pieces[side === 1 ? 1 : 4].position.clone()
                      : V(0, 0.01, side * 0.234);
                  let a = screen(pos),
                    d = screen(pos.clone().add(V(0, 0, side * 0.142)));
                  game.down(...a);
                  game.up(...d);
                }
                if (i === 2) {
                  let a = screen(V(-side * 0.1, 0, 0));
                  if (!short) {
                    let sheet = scene.children.find(
                      (o) =>
                        o.isMesh &&
                        o.geometry?.type === "PlaneGeometry" &&
                        o.geometry.parameters.width === 0.4,
                    );
                    let pixels = sheet.material.map.image
                      .getContext("2d")
                      .getImageData(0, 0, 1024, 512).data;
                    outer: for (let y = 41; y < 510; y += 3)
                      for (
                        let x = side === 1 ? 554 : 40;
                        x < (side === 1 ? 1010 : 503);
                        x += 3
                      ) {
                        let k = (1024 * y + x) * 4;
                        if (
                          [k, k + 96, k + 4096 * 5, k + 4096 * 5 + 96].every(
                            (j) =>
                              side === 1
                                ? pixels[j] > 145 && pixels[j + 1] < 57
                                : pixels[j] < 40 && pixels[j + 2] > 125,
                          )
                        ) {
                          a = screen(
                            V(
                              (500 - x) / 2560,
                              0,
                              ((y + 3 - 256) * 0.264) / 512,
                            ),
                          );
                          break outer;
                        }
                      }
                  }
                  game.down(...a);
                  game.up(...a);
                }
              }
              reports.push([
                name,
                short,
                local,
                out || [hud, hint, status.slice(-4)],
              ]);
              if (!out)
                throw Error(
                  name +
                    hud +
                    hint +
                    JSON.stringify([
                      status.slice(-7),
                      scene.children
                        .filter((o) => o.isGroup)
                        .slice(-7)
                        .map((m) => m.position),
                    ]),
                );
              game.dispose?.();
              core.clear();
            }
        return reports;
      }),
    ),
  );
} finally {
  await b.close();
}
