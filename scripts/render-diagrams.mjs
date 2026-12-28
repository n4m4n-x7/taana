import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { chromium } from "@playwright/test";
import { buildDrawioXml, buildSvg, loadManropeFontCss, PALETTE } from "./diagram-engine.mjs";
import { DIAGRAMS_PART_1 } from "./diagrams-part1.mjs";
import { DIAGRAMS_PART_2 } from "./diagrams-part2.mjs";

const ALL_DIAGRAMS = [...DIAGRAMS_PART_1, ...DIAGRAMS_PART_2];
const OUT_DIR = path.join(process.cwd(), "docs", "diagrams");
const PNG_WIDTH = 3840;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Clean stale diagram artifacts so only verified 01..13 (+ 01b, 02b) remain
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (/\.(mmd|drawio|svg|png)$/i.test(file)) {
      fs.unlinkSync(path.join(OUT_DIR, file));
    }
  }

  console.log(`Generating ${ALL_DIAGRAMS.length} technical diagrams (.mmd, .drawio, .svg, ${PNG_WIDTH}px .png)...`);

  // Step 1: Emit .mmd, .drawio, .svg
  for (const spec of ALL_DIAGRAMS) {
    const mmdPath = path.join(OUT_DIR, `${spec.id}.mmd`);
    const drawioPath = path.join(OUT_DIR, `${spec.id}.drawio`);
    const svgPath = path.join(OUT_DIR, `${spec.id}.svg`);

    fs.writeFileSync(mmdPath, spec.mermaid.trim() + "\n", "utf8");
    fs.writeFileSync(drawioPath, buildDrawioXml(spec), "utf8");
    fs.writeFileSync(svgPath, buildSvg(spec), "utf8");
  }

  // Step 2: Launch headless Chromium once for BOTH Mermaid validation and 3840px PNG rendering
  const fontCss = loadManropeFontCss();
  const browser = await chromium.launch({
    headless: true,
    executablePath: "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const mermaidFailures = [];
  const mermaidScriptPath = path.join(process.cwd(), "node_modules", "mermaid", "dist", "mermaid.min.js");
  const hasMermaidUmd = fs.existsSync(mermaidScriptPath);

  try {
    // 2a. Validate every .mmd file by actually rendering it with Mermaid!
    const valPage = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    if (hasMermaidUmd) {
      await valPage.addScriptTag({ path: mermaidScriptPath });
    } else {
      const esmUrl = pathToFileURL(
        path.join(process.cwd(), "node_modules", "mermaid", "dist", "mermaid.esm.min.mjs")
      ).href;
      console.log(`Loading Mermaid ESM fallback: ${esmUrl}`);
    }

    await valPage.evaluate(() => {
      if (window.mermaid) {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "loose",
        });
      }
    });

    for (const spec of ALL_DIAGRAMS) {
      if (!hasMermaidUmd) break;
      const res = await valPage.evaluate(async ({ id, code }) => {
        try {
          const out = await window.mermaid.render(`mmd_${id.replace(/[^a-zA-Z0-9]/g, "_")}`, code);
          return { ok: true, len: out.svg?.length ?? 0 };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : String(err) };
        }
      }, { id: spec.id, code: spec.mermaid });

      if (!res.ok) {
        mermaidFailures.push({ id: spec.id, error: res.error });
        console.error(`  [MERMAID FAIL] ${spec.id}: ${res.error}`);
      } else {
        console.log(`  [MERMAID OK]   ${spec.id}.mmd (rendered ${res.len} bytes SVG)`);
      }
    }
    await valPage.close();

    // 2b. Render each crisp vector .svg to EXACT 3840px wide high-resolution PNG
    for (const spec of ALL_DIAGRAMS) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, `${spec.id}.svg`), "utf8");
      const targetHeight = Math.round((spec.height / spec.width) * PNG_WIDTH);
      const vpW = 1920;
      const vpH = Math.round((spec.height / spec.width) * vpW);

      const page = await browser.newPage({
        viewport: { width: vpW, height: vpH },
        deviceScaleFactor: 2, // 1920 * 2 = EXACT 3840px width!
      });

      const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
${fontCss}
html, body { margin: 0; padding: 0; background: ${PALETTE.canvas}; overflow: hidden; width: ${vpW}px; height: ${vpH}px; }
svg { display: block; width: ${vpW}px; height: ${vpH}px; }
</style>
</head>
<body>${svgContent}</body>
</html>`;

      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      });

      const pngPath = path.join(OUT_DIR, `${spec.id}.png`);
      await page.screenshot({ path: pngPath, fullPage: false, type: "png" });
      await page.close();

      const sizeKb = Math.round(fs.statSync(pngPath).size / 1024);
      console.log(`  [PNG 3840px]   ${spec.id}.png (${PNG_WIDTH}x${targetHeight}, ${sizeKb} KB)`);
    }
  } finally {
    await browser.close();
  }

  // Write docs/diagrams/README.md catalog
  const readmeLines = [
    "# TAANA Technical Diagram Collection",
    "",
    "Enterprise-grade, source-verified diagrams matching the actual TAANA repository (`src/app/**`, `src/db/schema.ts`, `src/lib/*`, `vercel.json`, `.github/workflows/`).",
    "",
    "Every diagram is exported in **four synchronized formats**:",
    "- **`.mmd`** — Editable Mermaid source (validated by live `mermaid.render()`)",
    "- **`.drawio`** — Editable mxGraph XML (open directly in diagrams.net / VS Code Draw.io)",
    "- **`.svg`** — Crisp flat vector graphic (zero gradients, zero shadows)",
    "- **`.png`** — 3840px high-resolution presentation raster (`Manrope` self-hosted)",
    "",
    "## Palette & Visual Standards",
    "",
    "| Role | Color |",
    "| --- | --- |",
    "| Canvas | Warm ivory `#FAF8F2` |",
    "| Primary | Forest green `#173F35` |",
    "| Secondary | Sage `#DDE8DF` |",
    "| Accent | Terracotta `#A44832` |",
    "| Text | Deep ink `#1C2924` |",
    "| Connector | Slate green `#64756B` |",
    "",
    "## Diagram Index (15 Plates Covering 13 Topics)",
    "",
    "| # | Diagram | Formats | Focus |",
    "| --- | --- | --- | --- |",
    ...ALL_DIAGRAMS.map(
      (d) =>
        `| ${d.code} | **${d.title}** | [`.concat(
          `mmd](./${d.id}.mmd) · [drawio](./${d.id}.drawio) · [svg](./${d.id}.svg) · [png](./${d.id}.png) | ${d.subtitle} |`
        )
    ),
    "",
    "## Regenerating All Artifacts",
    "",
    "```bash",
    "npm run diagrams",
    "```",
    "",
  ];
  fs.writeFileSync(path.join(OUT_DIR, "README.md"), readmeLines.join("\n"), "utf8");

  if (mermaidFailures.length > 0) {
    console.error(`\nMermaid validation failed for ${mermaidFailures.length} diagram(s).`);
    process.exit(1);
  }
  if (!hasMermaidUmd) {
    console.warn("\nWARNING: mermaid.min.js UMD bundle not found; Mermaid syntax validation was skipped!");
    process.exit(1);
  }

  console.log(`\nSuccessfully generated and validated ${ALL_DIAGRAMS.length} diagrams (x4 formats = ${ALL_DIAGRAMS.length * 4} files).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
