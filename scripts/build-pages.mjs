import fs from "fs";
import path from "path";
import QRCode from "qrcode";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "pages-dist");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "images"), { recursive: true });
fs.mkdirSync(path.join(OUT, "brand"), { recursive: true });
fs.mkdirSync(path.join(OUT, "diagrams"), { recursive: true });
fs.mkdirSync(path.join(OUT, "screenshots"), { recursive: true });
fs.mkdirSync(path.join(OUT, "qr"), { recursive: true });

// Copy static assets
for (const dir of ["public/images", "public/brand"]) {
  const src = path.join(ROOT, dir);
  const target = path.join(OUT, path.basename(dir));
  for (const file of fs.readdirSync(src)) {
    fs.copyFileSync(path.join(src, file), path.join(target, file));
  }
}

for (const file of fs.readdirSync(path.join(ROOT, "docs/diagrams"))) {
  if (file.endsWith(".png")) {
    fs.copyFileSync(path.join(ROOT, "docs/diagrams", file), path.join(OUT, "diagrams", file));
  }
}

for (const file of fs.readdirSync(path.join(ROOT, "docs/screenshots"))) {
  if (file.endsWith(".png")) {
    fs.copyFileSync(path.join(ROOT, "docs/screenshots", file), path.join(OUT, "screenshots", file));
  }
}

// Generate real static QR SVGs pointing to GitHub Pages #passport anchor or repo docs
const SAMPLE_IDS = [
  "LKO-CHK-2026-0042",
  "LKO-CHK-2026-0043",
  "LKO-CHK-2026-0045",
  "LKO-CHK-2026-0099",
];

for (const id of SAMPLE_IDS) {
  const svg = await QRCode.toString(
    `https://n4m4n-x7.github.io/taana/?passport=${encodeURIComponent(id)}#verify`,
    {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      width: 240,
      color: { dark: "#172D27", light: "#FFFFFF" },
    }
  );
  fs.writeFileSync(path.join(OUT, "qr", `${id}.svg`), svg, "utf8");
}

const html = fs.readFileSync(path.join(ROOT, "gh-pages-src", "index.html"), "utf8");
fs.writeFileSync(path.join(OUT, "index.html"), html, "utf8");
fs.writeFileSync(path.join(OUT, ".nojekyll"), "", "utf8");

console.log("Built static GitHub Pages showcase in ./pages-dist");
