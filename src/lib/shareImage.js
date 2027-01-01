import { encode } from "../vendor/uqr.mjs";

const paper = "#f7f6ee";
const forest = "#123f32";
const mint = "#b3d0ae";
const serif = 'Georgia, "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif';
const sans = 'Arial, "Microsoft YaHei", "Noto Sans SC", sans-serif';

function wrap(ctx, text, width, limit) {
  const lines = [];
  // Keep Latin words, tickers and decimal values together when possible.
  const words =
    text
      .replace(/\s+/gu, " ")
      .match(/(?:[\w$+.%'’-]+|.)[，。！？、；：）]*/gu) || [];
  const tokens = words.flatMap((word) =>
    ctx.measureText(word).width > width ? Array.from(word) : word,
  );
  let line = "";
  for (const token of tokens) {
    const next = line + token;
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (lines.length === limit - 1 || !line) {
      line = line.trimEnd();
      while (line && ctx.measureText(line + "…").width > width) {
        line = line.replace(/(?:\s+[\w$+.%'’-]+|.)$/u, "").trimEnd();
      }
      lines.push(line + "…");
      return lines;
    }
    lines.push(line.trimEnd());
    line = token.trimStart();
  }
  if (line) lines.push(line);
  return lines;
}

function sunrise(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#edac78";
  ctx.beginPath();
  ctx.arc(0, 0, 124, Math.PI, 2 * Math.PI);
  ctx.fill();
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = i < 7 ? mint : "#719782";
    ctx.beginPath();
    ctx.moveTo(-340, 32 + i * 8);
    ctx.bezierCurveTo(-120, 46 + i * 6, -64, -42 + i * 13, 50, -14 + i * 8);
    ctx.bezierCurveTo(170, 15 + i * 8, 180, -105 + i * 8, 360, -95 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCode(ctx, url) {
  const { data, size } = encode(url, { ecc: "M", border: 4 });
  const pixel = Math.floor(184 / size);
  const offset = Math.floor((184 - size * pixel) / 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(952, 552, 184, 184);
  ctx.fillStyle = "#0d3329";
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark)
        ctx.fillRect(
          952 + offset + x * pixel,
          552 + offset + y * pixel,
          pixel,
          pixel,
        );
    }),
  );
}

export default function shareImage(card) {
  const { date, lang, number, name, title, description } = card;
  const zh = lang === "zh";
  const ink = number ? forest : paper;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 754;
  const ctx = canvas.getContext("2d");
  function label(str, x, y, font, color = ink) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  ctx.fillStyle = number ? paper : forest;
  ctx.fillRect(0, 0, 1200, 754);
  ctx.fillStyle = number ? "#709474" : mint;
  ctx.save();
  ctx.translate(62, 42);
  ctx.scale(1.45, 1.45);
  ctx.fill(
    new Path2D(
      "M3 28 17 7a5 5 0 0 1 7-1l12 19a4 4 0 0 1-4 6H20l-5-8H26L20 13 8 31H5a2 2 0 0 1-2-3Z",
    ),
  );
  ctx.restore();
  label("ClawBot", 127, 83, `bold 46px ${serif}`);
  ctx.textAlign = "right";
  label(date.replaceAll("-", "  /  "), 1136, 80, `bold 30px ${sans}`);
  ctx.textAlign = "left";
  ctx.fillStyle = number ? "#b7c6b5" : "#618270";
  ctx.fillRect(64, 121, 1072, 2);

  if (number) {
    const section = zh
      ? "美股晨报    /    焦点新闻"
      : "MARKET MORNING BRIEF    /    TOP STORY";
    label(
      section + "   " + String(number).padStart(2, "0"),
      64,
      188,
      `bold 26px ${sans}`,
      "#9f5339",
    );
    let lines, size;
    for (size of [75, 64, 54, 46, 40]) {
      ctx.font = `bold ${size}px ${serif}`;
      lines = wrap(ctx, title, 1070, 4);
      if (lines.length * size * 1.32 <= 284 && !lines.at(-1)?.endsWith("…"))
        break;
    }
    const baseline = 356 - ((lines.length - 1) * 1.32 * size) / 2 + size * 0.31;
    lines.forEach((line, i) =>
      label(line, 62, baseline + i * size * 1.32, ctx.font),
    );
  } else {
    sunrise(ctx, 966, 286, 0.84);
    label(
      zh ? "THE PREMARKET BRIEF" : "DAILY INTELLIGENCE",
      66,
      191,
      `bold 25px ${sans}`,
      mint,
    );
    if (zh) {
      label(name, 60, 327, `bold 118px ${serif}`);
    } else {
      label("Market Morning", 61, 277, `bold 76px ${serif}`);
      label("Brief", 61, 356, `bold 76px ${serif}`);
    }
    ctx.font = `32px ${sans}`;
    const summary = wrap(ctx, description, 1070, 2);
    summary.forEach((line, i) =>
      label(line, 65, (summary.length === 1 ? 466 : 448) + i * 46, ctx.font),
    );
  }
  ctx.fillStyle = number ? forest : "#0d3329";
  ctx.fillRect(0, 534, 1200, 220);
  label(
    zh ? "扫码阅读整期晨报" : "Scan to read the full brief",
    64,
    634,
    `bold 43px ${serif}`,
    paper,
  );
  label("yutaozhou.com/finance", 65, 690, `30px ${sans}`, mint);
  drawCode(ctx, card.url);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("Could not render share image"));
      resolve(
        new File(
          [blob],
          `ClawBot-${date}-${lang}${number ? "-" + number : ""}.png`,
          { type: "image/png" },
        ),
      );
    }, "image/png");
  });
}
