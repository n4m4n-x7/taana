import fs from "fs";
import path from "path";

export const PALETTE = {
  canvas: "#FAF8F2",
  canvasAlt: "#F3F1EA",
  primary: "#173F35",
  secondary: "#DDE8DF",
  secondarySoft: "#EDF3EE",
  accent: "#A44832",
  accentSoft: "#FAF0EC",
  text: "#1C2924",
  textMuted: "#52635B",
  connector: "#64756B",
  border: "#CFD5CE",
  white: "#FFFFFF",
  futureFill: "#F4F2EC",
  futureBorder: "#7B8980",
};

const VARIANT_STYLES = {
  primary: {
    fill: PALETTE.primary,
    stroke: PALETTE.primary,
    sw: 1.4,
    text: PALETTE.canvas,
    sub: "#D8E5DC",
    dash: "",
  },
  secondary: {
    fill: PALETTE.secondary,
    stroke: PALETTE.primary,
    sw: 1.2,
    text: PALETTE.text,
    sub: "#3B4E46",
    dash: "",
  },
  neutral: {
    fill: PALETTE.white,
    stroke: PALETTE.connector,
    sw: 1.15,
    text: PALETTE.text,
    sub: PALETTE.textMuted,
    dash: "",
  },
  accent: {
    fill: PALETTE.accentSoft,
    stroke: PALETTE.accent,
    sw: 1.35,
    text: PALETTE.text,
    sub: "#7A3525",
    dash: "",
  },
  accentSolid: {
    fill: PALETTE.accent,
    stroke: PALETTE.accent,
    sw: 1.4,
    text: PALETTE.canvas,
    sub: "#F4DDD6",
    dash: "",
  },
  future: {
    fill: PALETTE.futureFill,
    stroke: PALETTE.futureBorder,
    sw: 1.25,
    text: "#3B4943",
    sub: PALETTE.connector,
    dash: "6 4",
  },
  zoneNeutral: {
    fill: PALETTE.canvasAlt,
    stroke: "#C7CFC8",
    sw: 1.1,
    headerFill: "#E8E6DC",
    headerText: PALETTE.text,
    dash: "",
  },
  zoneSage: {
    fill: PALETTE.secondarySoft,
    stroke: "#AEC0B3",
    sw: 1.2,
    headerFill: PALETTE.secondary,
    headerText: PALETTE.primary,
    dash: "",
  },
  zonePrimary: {
    fill: "#E9F0EB",
    stroke: PALETTE.primary,
    sw: 1.35,
    headerFill: PALETTE.primary,
    headerText: PALETTE.canvas,
    dash: "",
  },
  zoneFuture: {
    fill: "#F5F3EC",
    stroke: PALETTE.futureBorder,
    sw: 1.3,
    headerFill: "#E9E6DD",
    headerText: "#4A5952",
    dash: "6 4",
  },
  zoneAccent: {
    fill: "#FBF4F1",
    stroke: PALETTE.accent,
    sw: 1.25,
    headerFill: PALETTE.accentSoft,
    headerText: PALETTE.accent,
    dash: "",
  },
};

export function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function estimateTextWidth(text, fontSize) {
  // Generous metric for Manrope/sans glyphs to size label halos cleanly
  return Math.max(24, String(text).length * fontSize * 0.59 + 14);
}

function getFontFacesCss() {
  const fontDir = path.join(process.cwd(), "node_modules", "@fontsource", "manrope", "files");
  const weights = [400, 500, 600, 700];
  let css = "";
  for (const w of weights) {
    const file = path.join(fontDir, `manrope-latin-${w}-normal.woff2`);
    if (fs.existsSync(file)) {
      const b64 = fs.readFileSync(file).toString("base64");
      css += `@font-face{font-family:'Manrope';font-style:normal;font-weight:${w};src:url(data:font/woff2;base64,${b64}) format('woff2');}\n`;
    }
  }
  return css;
}

let cachedFontCss = null;
export function loadManropeFontCss() {
  if (cachedFontCss === null) cachedFontCss = getFontFacesCss();
  return cachedFontCss;
}

/**
 * Generates a flat, zero-gradient, zero-shadow enterprise SVG diagram
 * matching TAANA's warm-ivory, forest-green, sage, and terracotta palette.
 */
export function buildSvg(spec) {
  const {
    width,
    height,
    code,
    title,
    subtitle,
    zones = [],
    nodes = [],
    edges = [],
    sequences = null,
    legend = [],
    footerNote = "",
  } = spec;

  const headerH = 82;
  const legendH = legend.length > 0 ? 46 : 0;
  const footerH = footerNote ? 28 : 0;
  const totalH = height;

  const out = [];
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${totalH}" width="${width}" height="${totalH}" font-family="Manrope, DejaVu Sans, Liberation Sans, Arial, sans-serif">`
  );

  // Defs — flat crisp orthogonal arrowheads only (zero gradients, zero filters/shadows)
  out.push(`<defs>
  <marker id="arr-norm" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
    <path d="M0,1 L9,5 L0,9 z" fill="${PALETTE.connector}"/>
  </marker>
  <marker id="arr-pri" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
    <path d="M0,1 L9,5 L0,9 z" fill="${PALETTE.primary}"/>
  </marker>
  <marker id="arr-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
    <path d="M0,1 L9,5 L0,9 z" fill="${PALETTE.accent}"/>
  </marker>
  <marker id="arr-fut" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
    <path d="M0,1 L9,5 L0,9 z" fill="${PALETTE.futureBorder}"/>
  </marker>
</defs>`);

  // Canvas & outer hairline border
  out.push(`<rect x="0" y="0" width="${width}" height="${totalH}" fill="${PALETTE.canvas}"/>`);
  out.push(
    `<rect x="1" y="1" width="${width - 2}" height="${totalH - 2}" fill="none" stroke="${PALETTE.border}" stroke-width="1"/>`
  );

  // Header band
  out.push(`<rect x="1" y="1" width="${width - 2}" height="${headerH - 1}" fill="${PALETTE.canvas}"/>`);
  out.push(
    `<line x1="36" y1="${headerH}" x2="${width - 36}" y2="${headerH}" stroke="${PALETTE.primary}" stroke-width="1.5"/>`
  );
  // Minimal geometric TAANA warp/weft emblem (top-left inline mark)
  out.push(`<g transform="translate(36,24)" stroke="${PALETTE.primary}" fill="none" stroke-width="1.4">
    <rect x="0" y="0" width="22" height="22"/>
    <line x1="7" y1="3" x2="7" y2="19"/>
    <line x1="15" y1="3" x2="15" y2="19" stroke="${PALETTE.accent}"/>
    <line x1="3" y1="8" x2="19" y2="8"/>
    <line x1="3" y1="14" x2="19" y2="14"/>
  </g>`);
  out.push(
    `<text x="70" y="34" font-size="11" font-weight="700" letter-spacing="1.8" fill="${PALETTE.primary}">TAANA · DIAGRAM ${esc(code)}</text>`
  );
  out.push(
    `<text x="70" y="59" font-size="23" font-weight="700" letter-spacing="-0.4" fill="${PALETTE.text}">${esc(title)}</text>`
  );
  out.push(
    `<text x="${width - 36}" y="35" font-size="11.5" font-weight="500" text-anchor="end" fill="${PALETTE.textMuted}">${esc(subtitle)}</text>`
  );
  out.push(
    `<text x="${width - 36}" y="55" font-size="10.5" text-anchor="end" fill="${PALETTE.connector}">Hack Uttar Pradesh 2026 · Team QUAD · Source-verified architecture</text>`
  );

  // Zones / Swimlanes (background)
  for (const z of zones) {
    const st = VARIANT_STYLES[z.variant || "zoneNeutral"];
    const dashAttr = z.dashed || st.dash ? ` stroke-dasharray="${st.dash || "6 4"}"` : "";
    const headerBarH = z.noHeader ? 0 : z.headerH || 28;
    out.push(`<g>`);
    out.push(
      `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="3" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"${dashAttr}/>`
    );
    if (!z.noHeader && z.label) {
      out.push(
        `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${headerBarH}" rx="3" fill="${st.headerFill}"/>`
      );
      if (z.h > headerBarH) {
        out.push(
          `<rect x="${z.x}" y="${z.y + headerBarH - 4}" width="${z.w}" height="4" fill="${st.headerFill}"/>`
        );
      }
      out.push(
        `<line x1="${z.x}" y1="${z.y + headerBarH}" x2="${z.x + z.w}" y2="${z.y + headerBarH}" stroke="${st.stroke}" stroke-width="0.9"${dashAttr}/>`
      );
      out.push(
        `<text x="${z.x + 12}" y="${z.y + headerBarH / 2 + 4}" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="${st.headerText}">${esc(z.label.toUpperCase())}</text>`
      );
      if (z.meta) {
        out.push(
          `<text x="${z.x + z.w - 12}" y="${z.y + headerBarH / 2 + 4}" font-size="10" font-weight="500" text-anchor="end" fill="${st.headerText}" opacity="0.85">${esc(z.meta)}</text>`
        );
      }
    }
    out.push(`</g>`);
  }

  // Sequence diagram mode (participants, lifelines, frames, messages)
  if (sequences) {
    const { actors, topY, bottomY, frames = [], messages = [], activations = [] } = sequences;
    const actorMap = new Map();
    for (const a of actors) {
      actorMap.set(a.id, a);
    }

    // Alt / loop frame backgrounds behind lifelines
    for (const f of frames) {
      const fColor = f.variant === "accent" ? PALETTE.accent : f.variant === "primary" ? PALETTE.primary : PALETTE.connector;
      const fFill = f.variant === "accent" ? "#FBF4F1" : f.variant === "primary" ? "#EDF3EE" : "#F3F1EA";
      out.push(
        `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" fill="${fFill}" stroke="${fColor}" stroke-width="1.15" stroke-dasharray="${f.dashed ? "5 4" : ""}"/>`
      );
    }

    // Lifelines
    for (const a of actors) {
      out.push(
        `<line x1="${a.cx}" y1="${topY + (a.boxH || 54)}" x2="${a.cx}" y2="${bottomY}" stroke="${PALETTE.connector}" stroke-width="1.1" stroke-dasharray="4 4"/>`
      );
    }

    // Activation bars
    for (const act of activations) {
      const a = actorMap.get(act.actor);
      if (!a) continue;
      out.push(
        `<rect x="${a.cx - 5}" y="${act.y1}" width="10" height="${act.y2 - act.y1}" fill="${PALETTE.secondary}" stroke="${PALETTE.primary}" stroke-width="1"/>`
      );
    }

    // Frame tab labels drawn ON TOP of lifelines and activation bars so text is never clipped
    for (const f of frames) {
      const fColor = f.variant === "accent" ? PALETTE.accent : f.variant === "primary" ? PALETTE.primary : PALETTE.connector;
      const tabW = Math.max(70, estimateTextWidth(f.kind + (f.label ? " · " + f.label : ""), 10.5) + 12);
      out.push(`<rect x="${f.x}" y="${f.y}" width="${tabW}" height="22" fill="${fColor}"/>`);
      out.push(
        `<text x="${f.x + 9}" y="${f.y + 14.5}" font-size="10" font-weight="700" letter-spacing="0.4" fill="${PALETTE.canvas}">${esc(f.kind)}${f.label ? " · " + esc(f.label) : ""}</text>`
      );
    }

    // Participant boxes at top & bottom
    for (const a of actors) {
      const bw = a.boxW || 168;
      const bh = a.boxH || 54;
      const st = VARIANT_STYLES[a.variant || "primary"];
      for (const py of [topY, bottomY]) {
        out.push(
          `<rect x="${a.cx - bw / 2}" y="${py}" width="${bw}" height="${bh}" rx="3" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"/>`
        );
        if (a.sub) {
          out.push(
            `<text x="${a.cx}" y="${py + 23}" font-size="12" font-weight="700" text-anchor="middle" fill="${st.text}">${esc(a.label)}</text>`
          );
          out.push(
            `<text x="${a.cx}" y="${py + 40}" font-size="10" font-weight="500" text-anchor="middle" fill="${st.sub}">${esc(a.sub)}</text>`
          );
        } else {
          out.push(
            `<text x="${a.cx}" y="${py + bh / 2 + 4}" font-size="12" font-weight="700" text-anchor="middle" fill="${st.text}">${esc(a.label)}</text>`
          );
        }
      }
    }

    // Messages
    for (const m of messages) {
      const from = actorMap.get(m.from);
      const to = actorMap.get(m.to);
      if (!from || !to) continue;
      const color =
        m.variant === "accent"
          ? PALETTE.accent
          : m.variant === "primary"
            ? PALETTE.primary
            : PALETTE.connector;
      const marker =
        m.variant === "accent"
          ? "url(#arr-acc)"
          : m.variant === "primary"
            ? "url(#arr-pri)"
            : "url(#arr-norm)";
      const dash = m.dashed ? ` stroke-dasharray="5 3.5"` : "";

      if (m.from === m.to) {
        const loopW = 36;
        const lh = 22;
        out.push(
          `<polyline points="${from.cx + 5},${m.y} ${from.cx + loopW},${m.y} ${from.cx + loopW},${m.y + lh} ${from.cx + 6},${m.y + lh}" fill="none" stroke="${color}" stroke-width="1.45"${dash} marker-end="${marker}"/>`
        );
        const tw = estimateTextWidth(m.label, 10.5);
        out.push(
          `<rect x="${from.cx + loopW + 6}" y="${m.y + 1}" width="${tw}" height="19" rx="2" fill="${PALETTE.canvas}"/>`
        );
        out.push(
          `<text x="${from.cx + loopW + 12}" y="${m.y + 14.5}" font-size="10.5" font-weight="600" fill="${PALETTE.text}">${esc(m.label)}</text>`
        );
      } else {
        const dir = to.cx > from.cx ? 1 : -1;
        const x1 = from.cx + dir * 5;
        const x2 = to.cx - dir * 6;
        out.push(
          `<line x1="${x1}" y1="${m.y}" x2="${x2}" y2="${m.y}" stroke="${color}" stroke-width="1.5"${dash} marker-end="${marker}"/>`
        );
        const midX = (from.cx + to.cx) / 2;
        const text = m.step ? `${m.step}. ${m.label}` : m.label;
        const tw = estimateTextWidth(text, 10.5) + (m.step ? 6 : 0);
        out.push(
          `<rect x="${midX - tw / 2}" y="${m.y - 21}" width="${tw}" height="17" rx="2" fill="${PALETTE.canvas}" fill-opacity="0.96"/>`
        );
        if (m.step) {
          out.push(
            `<text x="${midX}" y="${m.y - 8.5}" font-size="10.5" font-weight="600" text-anchor="middle" fill="${color}">${esc(m.step)}.</text>`
          );
          const sw = estimateTextWidth(`${m.step}.`, 10.5);
          // Draw single clean centered line for crisp alignment
          out.pop();
          out.push(
            `<text x="${midX}" y="${m.y - 8.5}" font-size="10.5" font-weight="600" text-anchor="middle" fill="${PALETTE.text}"><tspan fill="${color === PALETTE.connector ? PALETTE.primary : color}" font-weight="700">${esc(m.step)}.</tspan> ${esc(m.label)}</text>`
          );
        } else {
          out.push(
            `<text x="${midX}" y="${m.y - 8.5}" font-size="10.5" font-weight="500" text-anchor="middle" fill="${PALETTE.text}">${esc(m.label)}</text>`
          );
        }
      }
    }
  }

  // Orthogonal Edges (rendered behind nodes except labels on top)
  const labelDraws = [];
  for (const e of edges) {
    const color =
      e.variant === "accent"
        ? PALETTE.accent
        : e.variant === "primary"
          ? PALETTE.primary
          : e.variant === "future"
            ? PALETTE.futureBorder
            : PALETTE.connector;
    const markerEnd =
      e.noArrow
        ? ""
        : ` marker-end="url(#${
            e.variant === "accent"
              ? "arr-acc"
              : e.variant === "primary"
                ? "arr-pri"
                : e.variant === "future"
                  ? "arr-fut"
                  : "arr-norm"
          })"`;
    const markerStart = e.both
      ? ` marker-start="url(#${
          e.variant === "accent"
            ? "arr-acc"
            : e.variant === "primary"
              ? "arr-pri"
              : e.variant === "future"
                ? "arr-fut"
                : "arr-norm"
        })"`
      : "";
    const dash = e.dashed || e.variant === "future" ? ` stroke-dasharray="5 3.5"` : "";
    const sw = e.sw || (e.variant === "primary" ? 1.65 : 1.35);
    const ptsStr = e.pts.map((p) => `${p[0]},${p[1]}`).join(" ");
    out.push(
      `<polyline points="${ptsStr}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="miter"${dash}${markerStart}${markerEnd}/>`
    );

    if (e.label) {
      let lx, ly;
      if (e.labelPos) {
        [lx, ly] = e.labelPos;
      } else {
        const midIdx = Math.floor((e.pts.length - 1) / 2);
        const a = e.pts[midIdx];
        const b = e.pts[midIdx + 1] || a;
        lx = (a[0] + b[0]) / 2;
        ly = (a[1] + b[1]) / 2;
      }
      labelDraws.push({ lx, ly, text: e.label, color, variant: e.variant });
    }
  }

  // Nodes
  for (const n of nodes) {
    const st = VARIANT_STYLES[n.variant || "neutral"];
    const dashAttr = st.dash ? ` stroke-dasharray="${st.dash}"` : "";

    if (n.type === "diamond") {
      const cx = n.x + n.w / 2;
      const cy = n.y + n.h / 2;
      const pts = `${cx},${n.y} ${n.x + n.w},${cy} ${cx},${n.y + n.h} ${n.x},${cy}`;
      out.push(
        `<polygon points="${pts}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"/>`
      );
      const lines = Array.isArray(n.label) ? n.label : [n.label];
      const lineH = 14;
      const startY = cy - ((lines.length - 1) * lineH) / 2 + 4;
      lines.forEach((ln, i) => {
        out.push(
          `<text x="${cx}" y="${startY + i * lineH}" font-size="11" font-weight="700" text-anchor="middle" fill="${st.text}">${esc(ln)}</text>`
        );
      });
    } else if (n.type === "db") {
      const ry = 10;
      const { x, y, w, h } = n;
      out.push(`<g>`);
      out.push(
        `<path d="M${x},${y + ry} L${x},${y + h - ry} A${w / 2},${ry} 0 0,0 ${x + w},${y + h - ry} L${x + w},${y + ry} Z" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"${dashAttr}/>`
      );
      out.push(
        `<ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="${n.variant === "primary" ? "#215044" : PALETTE.secondary}" stroke="${st.stroke}" stroke-width="${st.sw}"${dashAttr}/>`
      );
      const lines = Array.isArray(n.sub) ? n.sub : n.sub ? [n.sub] : [];
      const textTop = y + ry + (h - ry * 2) / 2 - (lines.length * 13) / 2 + 3;
      out.push(
        `<text x="${x + w / 2}" y="${textTop}" font-size="12" font-weight="700" text-anchor="middle" fill="${st.text}">${esc(n.label)}</text>`
      );
      lines.forEach((ln, i) => {
        out.push(
          `<text x="${x + w / 2}" y="${textTop + 15 + i * 13}" font-size="10" text-anchor="middle" fill="${st.sub}">${esc(ln)}</text>`
        );
      });
      out.push(`</g>`);
    } else if (n.type === "entity") {
      const { x, y, w, h, fields = [] } = n;
      const headH = 24;
      const hFill = n.headerFill || (n.variant === "primary" ? PALETTE.primary : n.variant === "accent" ? PALETTE.accent : PALETTE.secondary);
      const hText = n.headerFill === PALETTE.secondary || (!n.headerFill && n.variant !== "primary" && n.variant !== "accent") ? PALETTE.primary : PALETTE.canvas;
      out.push(`<g>`);
      out.push(
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${PALETTE.white}" stroke="${n.variant === "accent" ? PALETTE.accent : PALETTE.primary}" stroke-width="1.2"/>`
      );
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="${headH}" rx="2" fill="${hFill}"/>`);
      out.push(`<rect x="${x}" y="${y + headH - 3}" width="${w}" height="3" fill="${hFill}"/>`);
      out.push(
        `<text x="${x + 9}" y="${y + 15.5}" font-size="10.5" font-weight="700" fill="${hText}">${esc(n.label)}</text>`
      );
      const rowH = fields.length > 0 ? Math.min(16, (h - headH - 6) / fields.length) : 14;
      fields.forEach((f, i) => {
        const ry = y + headH + 13 + i * rowH;
        const badge = f.key ? `${f.key} ` : "";
        const keyColor = f.key === "PK" ? PALETTE.primary : f.key === "FK" ? PALETTE.accent : PALETTE.connector;
        if (f.key) {
          out.push(
            `<text x="${x + 8}" y="${ry}" font-size="8.5" font-weight="700" fill="${keyColor}">${esc(f.key)}</text>`
          );
        }
        out.push(
          `<text x="${x + (f.key ? 26 : 9)}" y="${ry}" font-size="9.5" font-family="DejaVu Sans Mono, Liberation Mono, monospace" fill="${PALETTE.text}">${esc(f.name)}</text>`
        );
        if (f.type) {
          out.push(
            `<text x="${x + w - 7}" y="${ry}" font-size="8.5" text-anchor="end" fill="${PALETTE.connector}">${esc(f.type)}</text>`
          );
        }
      });
      out.push(`</g>`);
    } else if (n.type === "note") {
      const barColor = n.variant === "accent" ? PALETTE.accent : PALETTE.primary;
      out.push(
        `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="${PALETTE.canvasAlt}" stroke="${PALETTE.border}" stroke-width="0.9"/>`
      );
      out.push(`<rect x="${n.x}" y="${n.y}" width="3.5" height="${n.h}" fill="${barColor}"/>`);
      const lines = Array.isArray(n.label) ? n.label : [n.label];
      lines.forEach((ln, i) => {
        out.push(
          `<text x="${n.x + 13}" y="${n.y + 18 + i * 15}" font-size="${i === 0 && n.boldFirst ? 11 : 10.2}" font-weight="${i === 0 && n.boldFirst ? 700 : 400}" fill="${PALETTE.text}">${esc(ln)}</text>`
        );
      });
    } else {
      // Standard rectangular flat node
      const r = n.rx ?? 3;
      out.push(
        `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${r}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"${dashAttr}/>`
      );
      const titleLines = Array.isArray(n.label) ? n.label : [n.label];
      const subLines = Array.isArray(n.sub) ? n.sub : n.sub ? [n.sub] : [];
      const totalLinesH = titleLines.length * 15 + (subLines.length > 0 ? 4 + subLines.length * 13 : 0);
      let cursorY = n.y + (n.h - totalLinesH) / 2 + 11.5;
      const align = n.align === "left" ? "start" : "middle";
      const tx = n.align === "left" ? n.x + 14 : n.x + n.w / 2;

      for (const ln of titleLines) {
        out.push(
          `<text x="${tx}" y="${cursorY}" font-size="${n.fontSize || 12}" font-weight="700" text-anchor="${align}" fill="${st.text}">${esc(ln)}</text>`
        );
        cursorY += 15;
      }
      if (subLines.length > 0) {
        cursorY += 4;
        for (const ln of subLines) {
          out.push(
            `<text x="${tx}" y="${cursorY}" font-size="10" font-weight="400" text-anchor="${align}" fill="${st.sub}">${esc(ln)}</text>`
          );
          cursorY += 13;
        }
      }
    }

    // Optional numbered step badge (top-left corner, minimal circle)
    if (n.step !== undefined && n.step !== null) {
      const bx = n.x + 10;
      const by = n.y + 10;
      const bg = n.variant === "primary" ? PALETTE.accent : n.variant === "accent" || n.variant === "accentSolid" ? PALETTE.primary : PALETTE.primary;
      out.push(`<circle cx="${bx}" cy="${by}" r="9.5" fill="${bg}" stroke="${PALETTE.canvas}" stroke-width="1.2"/>`);
      out.push(
        `<text x="${bx}" y="${by + 3.5}" font-size="9.5" font-weight="700" text-anchor="middle" fill="${PALETTE.canvas}">${esc(n.step)}</text>`
      );
    }
  }

  // Draw edge labels cleanly on top with ivory halo
  for (const ld of labelDraws) {
    const lines = Array.isArray(ld.text) ? ld.text : [ld.text];
    const maxLen = Math.max(...lines.map((s) => s.length));
    const lw = Math.max(26, maxLen * 5.75 + 12);
    const lh = lines.length * 13 + 5;
    out.push(
      `<rect x="${ld.lx - lw / 2}" y="${ld.ly - lh / 2}" width="${lw}" height="${lh}" rx="2" fill="${PALETTE.canvas}" stroke="none"/>`
    );
    lines.forEach((ln, i) => {
      out.push(
        `<text x="${ld.lx}" y="${ld.ly - lh / 2 + 12 + i * 13}" font-size="9.8" font-weight="600" text-anchor="middle" fill="${ld.variant === "accent" ? PALETTE.accent : ld.variant === "primary" ? PALETTE.primary : PALETTE.textMuted}">${esc(ln)}</text>`
      );
    });
  }

  // Legend strip (only when meaningful)
  if (legend.length > 0) {
    const ly = totalH - legendH - footerH + 4;
    out.push(
      `<line x1="36" y1="${ly}" x2="${width - 36}" y2="${ly}" stroke="${PALETTE.border}" stroke-width="1"/>`
    );
    let lx = 36;
    const midY = ly + 22;
    out.push(
      `<text x="${lx}" y="${midY + 3.5}" font-size="9.5" font-weight="700" letter-spacing="1.2" fill="${PALETTE.connector}">LEGEND</text>`
    );
    lx += 64;
    for (const item of legend) {
      if (item.kind === "line") {
        const dash = item.dashed ? ` stroke-dasharray="4 3"` : "";
        out.push(
          `<line x1="${lx}" y1="${midY}" x2="${lx + 24}" y2="${midY}" stroke="${item.color || PALETTE.connector}" stroke-width="1.6"${dash}/>`
        );
        lx += 30;
      } else {
        const dash = item.dashed ? ` stroke-dasharray="3 2"` : "";
        out.push(
          `<rect x="${lx}" y="${midY - 6}" width="18" height="12" rx="1.5" fill="${item.fill || PALETTE.white}" stroke="${item.stroke || PALETTE.primary}" stroke-width="1.2"${dash}/>`
        );
        lx += 24;
      }
      out.push(
        `<text x="${lx}" y="${midY + 3.5}" font-size="10.2" fill="${PALETTE.text}">${esc(item.label)}</text>`
      );
      lx += item.label.length * 5.8 + 26;
    }
  }

  // Optional footer provenance line
  if (footerNote) {
    out.push(
      `<text x="36" y="${totalH - 12}" font-size="9.8" fill="${PALETTE.connector}">${esc(footerNote)}</text>`
    );
  }

  out.push(`</svg>`);
  return out.join("\n");
}

/**
 * Exports an editable .drawio (mxGraph XML) document faithfully reproducing
 * zones, nodes, diamonds, cylinders, ERD tables, sequence actors, and orthogonal edges.
 */
export function buildDrawioXml(spec) {
  const { width, height, code, title, zones = [], nodes = [], edges = [], sequences = null } = spec;
  const cells = [];
  let idCounter = 2;
  const nid = () => `c${idCounter++}`;

  // Background title banner vertex (locked or cleanly positioned)
  cells.push(
    `<mxCell id="${nid()}" value="${esc(`TAANA · ${code} — ${title}`)}" style="text;html=1;align=left;verticalAlign=middle;fontStyle=1;fontSize=18;fontFamily=Helvetica;fontColor=${PALETTE.text};fillColor=none;strokeColor=none;" vertex="1" parent="1"><mxGeometry x="36" y="18" width="${width - 72}" height="42" as="geometry"/></mxCell>`
  );

  // Zones
  for (const z of zones) {
    const st = VARIANT_STYLES[z.variant || "zoneNeutral"];
    const dashed = z.dashed || st.dash ? "dashed=1;dashPattern=6 4;" : "";
    const style = `swimlane;horizontal=1;startSize=${z.noHeader ? 0 : 28};fillColor=${st.fill};swimlaneFillColor=${st.fill};strokeColor=${st.stroke};fontColor=${st.headerText};fontStyle=1;fontSize=10;${dashed}rounded=0;`;
    cells.push(
      `<mxCell id="${nid()}" value="${esc(z.label || "")}" style="${style}" vertex="1" parent="1"><mxGeometry x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" as="geometry"/></mxCell>`
    );
  }

  // Sequence actors & messages
  if (sequences) {
    const { actors, topY, bottomY, messages = [], frames = [] } = sequences;
    const amap = new Map();
    for (const a of actors) {
      amap.set(a.id, a);
      const st = VARIANT_STYLES[a.variant || "primary"];
      const bw = a.boxW || 168;
      const bh = a.boxH || 54;
      const lbl = a.sub ? `${a.label}\n${a.sub}` : a.label;
      const style = `rounded=0;whiteSpace=wrap;html=0;fillColor=${st.fill};strokeColor=${st.stroke};fontColor=${st.text};fontStyle=1;fontSize=11;`;
      cells.push(
        `<mxCell id="${nid()}" value="${esc(lbl)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${a.cx - bw / 2}" y="${topY}" width="${bw}" height="${bh}" as="geometry"/></mxCell>`
      );
      cells.push(
        `<mxCell id="${nid()}" value="${esc(lbl)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${a.cx - bw / 2}" y="${bottomY}" width="${bw}" height="${bh}" as="geometry"/></mxCell>`
      );
      // Dashed lifeline
      cells.push(
        `<mxCell id="${nid()}" value="" style="endArrow=none;dashed=1;strokeColor=${PALETTE.connector};strokeWidth=1;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${a.cx}" y="${topY + bh}" as="sourcePoint"/><mxPoint x="${a.cx}" y="${bottomY}" as="targetPoint"/></mxGeometry></mxCell>`
      );
    }
    for (const f of frames) {
      const fColor = f.variant === "accent" ? PALETTE.accent : f.variant === "primary" ? PALETTE.primary : PALETTE.connector;
      cells.push(
        `<mxCell id="${nid()}" value="${esc(`${f.kind}${f.label ? " · " + f.label : ""}`)}" style="swimlane;horizontal=1;startSize=22;fillColor=none;strokeColor=${fColor};fontColor=${fColor};fontStyle=1;fontSize=10;dashed=${f.dashed ? 1 : 0};" vertex="1" parent="1"><mxGeometry x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" as="geometry"/></mxCell>`
      );
    }
    for (const m of messages) {
      const from = amap.get(m.from);
      const to = amap.get(m.to);
      if (!from || !to) continue;
      const color = m.variant === "accent" ? PALETTE.accent : m.variant === "primary" ? PALETTE.primary : PALETTE.connector;
      const txt = m.step ? `${m.step}. ${m.label}` : m.label;
      cells.push(
        `<mxCell id="${nid()}" value="${esc(txt)}" style="endArrow=classic;dashed=${m.dashed ? 1 : 0};strokeColor=${color};strokeWidth=1.4;fontColor=${PALETTE.text};fontSize=10;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${from.cx}" y="${m.y}" as="sourcePoint"/><mxPoint x="${to.cx}" y="${m.y}" as="targetPoint"/></mxGeometry></mxCell>`
      );
    }
  }

  // Nodes
  for (const n of nodes) {
    const st = VARIANT_STYLES[n.variant || "neutral"];
    const dash = st.dash ? "dashed=1;dashPattern=6 4;" : "";
    let lbl = Array.isArray(n.label) ? n.label.join("\n") : String(n.label ?? "");
    if (n.type === "entity" && n.fields) {
      lbl = `${n.label}\n──────────\n${n.fields.map((f) => `${f.key ? f.key + " " : ""}${f.name}${f.type ? " : " + f.type : ""}`).join("\n")}`;
    } else if (n.sub) {
      lbl += "\n" + (Array.isArray(n.sub) ? n.sub.join("\n") : n.sub);
    }
    if (n.step !== undefined && n.step !== null) {
      lbl = `[${n.step}] ${lbl}`;
    }

    let shapeStyle = "rounded=0;whiteSpace=wrap;html=0;";
    if (n.type === "diamond") shapeStyle = "rhombus;whiteSpace=wrap;html=0;";
    if (n.type === "db") shapeStyle = "shape=cylinder3;whiteSpace=wrap;html=0;boundedLbl=1;size=10;";
    if (n.type === "entity") shapeStyle = "rounded=0;whiteSpace=wrap;html=0;align=left;verticalAlign=top;spacingLeft=6;spacingTop=4;fontFamily=Courier New;";

    const style = `${shapeStyle}fillColor=${st.fill};strokeColor=${st.stroke};fontColor=${st.text};fontSize=${n.type === "entity" ? 9 : 11};${dash}`;
    cells.push(
      `<mxCell id="${nid()}" value="${esc(lbl)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" as="geometry"/></mxCell>`
    );
  }

  // Orthogonal Edges
  for (const e of edges) {
    if (!e.pts || e.pts.length < 2) continue;
    const color =
      e.variant === "accent"
        ? PALETTE.accent
        : e.variant === "primary"
          ? PALETTE.primary
          : e.variant === "future"
            ? PALETTE.futureBorder
            : PALETTE.connector;
    const start = e.pts[0];
    const end = e.pts[e.pts.length - 1];
    const mid = e.pts.slice(1, -1);
    const pointsXml =
      mid.length > 0
        ? `<Array as="points">${mid.map((p) => `<mxPoint x="${p[0]}" y="${p[1]}"/>`).join("")}</Array>`
        : "";
    const lbl = Array.isArray(e.label) ? e.label.join(" ") : e.label || "";
    const style = `edgeStyle=orthogonalEdgeStyle;rounded=0;html=0;strokeColor=${color};strokeWidth=1.4;dashed=${e.dashed || e.variant === "future" ? 1 : 0};endArrow=${e.noArrow ? "none" : "classic"};startArrow=${e.both ? "classic" : "none"};fontColor=${PALETTE.text};fontSize=9;labelBackgroundColor=${PALETTE.canvas};`;
    cells.push(
      `<mxCell id="${nid()}" value="${esc(lbl)}" style="${style}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${start[0]}" y="${start[1]}" as="sourcePoint"/><mxPoint x="${end[0]}" y="${end[1]}" as="targetPoint"/>${pointsXml}</mxGeometry></mxCell>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="2026-12-28T00:00:00.000Z" agent="TAANA Diagram Generator" version="24.0.0" type="device">
  <diagram id="${esc(spec.id)}" name="${esc(`${code} - ${title}`)}">
    <mxGraphModel dx="${width}" dy="${height}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${width}" pageHeight="${height}" background="${PALETTE.canvas}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${cells.join("\n        ")}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}
