import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "..", "dist");
const targets = [
  path.join(distDir, "index.js"),
  path.join(distDir, "index.d.ts"),
];

const replacements = [
  { pattern: /\.\/devServer(?!\.js)/g, replacement: "./devServer.js" },
  { pattern: /\.\/build(?!\.js)/g, replacement: "./build.js" },
  { pattern: /\.\/prodServer(?!\.js)/g, replacement: "./prodServer.js" },
];

for (const target of targets) {
  if (!fs.existsSync(target)) {
    continue;
  }

  let contents = fs.readFileSync(target, "utf-8");

  contents = contents.replaceAll(".js.js", ".js");

  for (const { pattern, replacement } of replacements) {
    contents = contents.replace(pattern, replacement);
  }

  fs.writeFileSync(target, contents);
}
