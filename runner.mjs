import fs from "node:fs";
import http from "node:http";
import { execFileSync } from "node:child_process";
const mode = process.argv[2];
if (fs.existsSync("node_modules/vite") && !process.env.OFFLINE_BUILD) {
  const v = await import("vite");
  if (mode === "build") await v.build();
  else {
    const s = mode === "preview" ? await v.preview() : await v.createServer();
    if (mode === "dev") await s.listen();
    s.printUrls();
  }
} else {
  function build() {
    execFileSync(process.execPath, ["node_modules/typescript/bin/tsc"], {
      stdio: "inherit",
    });
    for (const name of ["three.module.js", "three.core.js"])
      fs.copyFileSync("node_modules/three/build/" + name, "dist/" + name);
    fs.copyFileSync(
      "node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs",
      "dist/rapier.js",
    );
    fs.cpSync("public", "dist", { recursive: true });
    fs.copyFileSync("style.css", "dist/style.css");
    fs.writeFileSync(
      "dist/index.html",
      fs
        .readFileSync("index.html", "utf8")
        .replace("./src/main.ts", "./main.js")
        .replace(
          '<script type="module"',
          '<script type="importmap">{"imports":{"three":"./three.module.js","@dimforge/rapier3d-compat":"./rapier.js"}}</script><script type="module"',
        ),
    );
  }
  if (mode !== "preview") build();
  if (mode === "dev")
    fs.watch("src", () => {
      try {
        build();
      } catch {}
    });
  if (mode !== "build")
    http
      .createServer((req, res) => {
        let p = req.url.split("?")[0].slice(1) || "index.html";
        if (
          !/^[\w.-]+\.(js|html|css)$/.test(p) ||
          !fs.existsSync("dist/" + p)
        ) {
          res.writeHead(404);
          res.end();
          return;
        }
        res.setHeader(
          "Content-Type",
          p.endsWith("js")
            ? "text/javascript"
            : p.endsWith("css")
              ? "text/css"
              : "text/html",
        );
        res.end(fs.readFileSync("dist/" + p));
      })
      .listen(5197, "127.0.0.1", () => console.log("http://127.0.0.1:5197"));
}
