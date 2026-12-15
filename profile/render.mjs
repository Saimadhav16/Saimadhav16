import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { siC, siCss, siGit, siGithub, siGmail, siHtml5, siJavascript, siMysql, siPython, siReact, siSap } from "simple-icons";
import subsetFont from "subset-font";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const profileDir = resolve(root, "profile");
const cardDir = resolve(profileDir, "cards");
const fontDir = resolve(profileDir, "fonts");
const config = JSON.parse(await readFile(resolve(profileDir, "config.json"), "utf8"));
let data = null;
try {
  data = JSON.parse(await readFile(resolve(profileDir, "data.json"), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const iconMap = {
  siC,
  siCss,
  siGit,
  siGithub,
  siGmail,
  siHtml5,
  siJavascript,
  siLinkedin: undefined,
  siMysql,
  siPowerbi: undefined,
  siPython,
  siReact,
  siSap
};
const portraitTones = config.colors.portrait;
const contributionTones = config.colors.contribution;
const fontPath = resolve(root, "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2");
const fontBytes = await readFile(fontPath);
const fontSubset = await subsetFont(
  fontBytes,
  String.fromCharCode(...Array.from({ length: 95 }, (_, index) => index + 32)),
  { targetFormat: "woff2" }
);
const fontData = fontSubset.toString("base64");
await mkdir(cardDir, { recursive: true });
await mkdir(fontDir, { recursive: true });
await copyFile(resolve(root, "node_modules/@fontsource/jetbrains-mono/LICENSE"), resolve(fontDir, "OFL.txt"));

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&apos;"
})[character]);
const safeNumber = (value) => Number.isFinite(Number(value)) ? Number(value) : null;
const fmtNumber = (value) => safeNumber(value) === null ? "Data unavailable" : String(value);
const themeFor = (mode) => ({
  ...config.colors[mode],
  mode
});

function animationDelay(index, step = 0.025) {
  return `${(index * step).toFixed(3)}s`;
}

function svgStart({ id, title, description, width, height, theme }) {
  const c = theme;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${esc(id)}-title ${esc(id)}-desc">
  <title id="${esc(id)}-title">${esc(title)}</title>
  <desc id="${esc(id)}-desc">${esc(description)}</desc>
  <style>
    @font-face{font-family:JetBrainsMono;src:url(data:font/woff2;base64,${fontData}) format('woff2');font-style:normal;font-weight:400}
    *{box-sizing:border-box}
    text{font-family:JetBrainsMono,'Courier New',monospace}
    .card{fill:${c.card};stroke:${c.border};stroke-width:2}
    .primary{fill:${c.text}}
    .secondary{fill:${c.secondary}}
    .accent{fill:${c.accent}}
    .pixel,.tile,.day,.node,.contact-icon,.outline{transform-box:fill-box;transform-origin:center}
    .pixel,.tile,.day,.node,.contact-icon,.outline{animation-duration:12s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,.8,.2,1);animation-fill-mode:both}
    .pixel,.tile,.day,.node,.contact-icon{animation-name:build}
    .noise{opacity:0;animation-name:noise}
    .pixel{opacity:1}
    .tile{animation-name:flip}
    .day{animation-duration:12s}
    .node{animation-name:nodePulse}
    .contact-icon{animation-name:flip}
    .outline{animation-name:streakGlow}
    .branch{stroke-dasharray:900;stroke-dashoffset:0;animation:draw 12s ease-in-out infinite}
    .sweep{opacity:0;animation:sweep 12s ease-in-out infinite}
    .glow{filter:url(#red-glow)}
    @keyframes build{0%,68%{opacity:1;transform:scale(1)}80%{opacity:0;transform:scale(.45)}96%,100%{opacity:1;transform:scale(1)}}
    @keyframes noise{0%{opacity:1}12%{opacity:1}25%{opacity:0}76%{opacity:0}88%{opacity:1}100%{opacity:1}}
    @keyframes flip{0%,68%{opacity:1;transform:perspective(220px) rotateY(0) scale(1)}80%{opacity:0;transform:perspective(220px) rotateY(90deg) scale(.75)}96%,100%{opacity:1;transform:perspective(220px) rotateY(0) scale(1)}}
    @keyframes nodePulse{0%,68%{opacity:1;transform:scale(1)}80%{opacity:.1;transform:scale(.6)}96%,100%{opacity:1;transform:scale(1)}}
    @keyframes streakGlow{0%,15%{opacity:0;transform:scale(.65)}24%,42%{opacity:1;transform:scale(1.35)}55%,76%{opacity:.55;transform:scale(1)}90%,100%{opacity:0;transform:scale(.65)}}
    @keyframes draw{0%,68%{stroke-dashoffset:0}80%{stroke-dashoffset:900}96%,100%{stroke-dashoffset:0}}
    @keyframes sweep{0%,16%{opacity:0;transform:translateX(-700px)}24%{opacity:.25}45%{opacity:.12;transform:translateX(900px)}76%,100%{opacity:0;transform:translateX(1200px)}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.noise{opacity:0!important}.pixel,.tile,.day,.node,.contact-icon{opacity:1!important;transform:none!important}.sweep,.outline{opacity:0!important}.branch{stroke-dashoffset:0!important}}
  </style>
  <defs>
    <filter id="red-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3" result="blur"/><feFlood flood-color="${c.accent}" flood-opacity=".5"/><feComposite in2="blur" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="sweep-gradient" x1="0" x2="1"><stop offset="0" stop-color="${c.accent}" stop-opacity="0"/><stop offset=".5" stop-color="#FF5A5E" stop-opacity=".65"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></linearGradient>
    <pattern id="micro-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${c.border}" opacity=".6"/></pattern>
  </defs>
  <rect width="${width}" height="${height}" rx="28" fill="${c.card}"/>
  <rect width="${width}" height="${height}" rx="28" fill="url(#micro-grid)" opacity=".34"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="27" class="card"/>
  <circle cx="${width - 30}" cy="18" r="90" fill="${c.accent}" opacity=".035"/>
  <g>`;
}

function svgEnd() {
  return `  </g>
</svg>
`;
}

function text(x, y, value, { size = 16, fill = "primary", weight = 400, anchor = "start", letterSpacing = 0, className = "" } = {}) {
  return `<text x="${x}" y="${y}" class="${fill}${className ? ` ${className}` : ""}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${letterSpacing}">${esc(value)}</text>`;
}

function cardShell({ id, title, description, width, height, theme }, body) {
  return `${svgStart({ id, title, description, width, height, theme })}${body}${svgEnd()}`;
}

function square(x, y, size, color, index, className = "pixel", delayStep = 0.018, extra = "") {
  return `<rect class="${className}" x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.max(1, size * 0.2)}" fill="${color}" style="animation-delay:${animationDelay(index, delayStep)}"${extra}/>`;
}

const glyphs = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  V: ["10001", "10001", "10001", "10001", "01010", "01010", "00100"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"]
};

function pixelWord(word, x, y, size, gap, { className = "pixel", delayStep = 0.014 } = {}) {
  let output = "";
  let index = 0;
  const colors = [contributionTones[2], contributionTones[3], contributionTones[4]];
  for (const [letterIndex, character] of [...word].entries()) {
    const pattern = glyphs[character];
    if (!pattern) continue;
    for (let row = 0; row < pattern.length; row += 1) {
      for (let column = 0; column < pattern[row].length; column += 1) {
        if (pattern[row][column] !== "1") continue;
        const color = colors[(row + column + letterIndex) % colors.length];
        output += square(x + letterIndex * 6 * (size + gap) + column * (size + gap), y + row * (size + gap), size, color, index++, className, delayStep, className === "noise" ? ' opacity="0"' : "");
      }
    }
  }
  return output;
}

async function portraitGrid(theme) {
  const avatarPath = resolve(root, config.avatarPath);
  const metadata = await sharp(avatarPath).metadata();
  if (!metadata.width || !metadata.height) throw new Error(`Unable to read portrait dimensions at ${config.avatarPath}.`);
  const side = Math.round(Math.min(metadata.height * 0.31, metadata.width * 0.23));
  const left = Math.max(0, Math.min(metadata.width - side, Math.round(metadata.width * 0.42)));
  const top = Math.max(0, Math.min(metadata.height - side, Math.round(metadata.height * 0.03)));
  const pixels = await sharp(avatarPath)
    .extract({ left, top, width: side, height: side })
    .resize(40, 40, { fit: "fill" })
    .greyscale()
    .normalize()
    .raw()
    .toBuffer();
  const size = 7.25;
  const gap = 1.05;
  let output = `<rect x="62" y="35" width="348" height="348" rx="22" fill="${theme.border}" opacity=".65"/>`;
  for (let row = 0; row < 40; row += 1) {
    for (let column = 0; column < 40; column += 1) {
      const tone = Math.max(0, Math.min(6, Math.floor(pixels[row * 40 + column] / 37)));
      output += square(69 + column * (size + gap), 42 + row * (size + gap), size, portraitTones[tone], row * 40 + column, "pixel", 0.0015);
    }
  }
  return output;
}

function randomPixels(x, y, columns, rows, cell, gap, seed) {
  let output = "";
  let state = seed >>> 0;
  const tones = contributionTones.slice(0, 4);
  let index = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      state = (state * 1664525 + 1013904223) >>> 0;
      if (state % 4 === 0) continue;
      output += square(x + column * (cell + gap), y + row * (cell + gap), cell, tones[state % tones.length], index++, "noise", 0.012);
    }
  }
  return output;
}

async function hero(theme) {
  const id = `hero-${theme.mode}`;
  const portrait = await portraitGrid(theme);
  const body = `
    <text x="458" y="70" class="secondary" font-size="13" letter-spacing="3">NOOKA SAI MADHAV / PROFILE</text>
    ${randomPixels(510, 100, 47, 10, 10, 4, 5147)}
    ${pixelWord("MADHAV", 510, 102, 10, 4, { delayStep: 0.012 })}
    <rect class="sweep" x="490" y="86" width="540" height="150" fill="url(#sweep-gradient)" transform="skewX(-20)"/>
    ${text(458, 290, config.person.role.toUpperCase(), { size: 15, fill: "accent", letterSpacing: 1.2 })}
    ${text(458, 331, config.brand.name.toUpperCase(), { size: 17, letterSpacing: 2.1 })}
    ${text(458, 358, config.brand.tagline, { size: 14, fill: "secondary" })}
    ${text(458, 391, config.brand.motto, { size: 14, fill: "primary" })}
    ${text(1210, 395, "IT / " + config.person.batch, { size: 11, fill: "secondary", anchor: "end", letterSpacing: 1 })}
    ${portrait}
    <rect class="glow" x="68" y="41" width="340" height="340" rx="18" fill="none" stroke="${theme.accent}" stroke-opacity=".45"/>
    <rect x="69" y="402" width="8" height="8" rx="2" fill="${theme.accent}"/>
    ${text(87, 410, "PORTRAIT / 40 X 40", { size: 10, fill: "secondary", letterSpacing: 1 })}
  `;
  return cardShell({
    id,
    title: `${config.person.displayName} - ${config.person.role}`,
    description: `${config.person.name}, ${config.person.role}. ${config.brand.name}: ${config.brand.tagline}.`,
    width: 1280,
    height: 420,
    theme
  }, body);
}

function decorativeHash(message) {
  return createHash("sha256").update(message).digest("hex").slice(0, 7);
}

function aboutCard(theme) {
  const id = `about-${theme.mode}`;
  const y0 = 142;
  const row = 58;
  let content = `<path class="branch" d="M75 ${y0 - 20} V${y0 + row * (config.about.length - 1) + 10}" fill="none" stroke="${theme.accent}" stroke-width="2" opacity=".8"/>`;
  content += text(74, 44, "about / git log --graph", { size: 22, fill: "primary", weight: 400 });
  content += text(75, 91, "(HEAD -> main)", { size: 13, fill: "accent" });
  content += text(1205, 91, "DECORATIVE HASHES / NOT GITHUB COMMITS", { size: 10, fill: "secondary", anchor: "end", letterSpacing: 0.3 });
  config.about.forEach((message, index) => {
    const y = y0 + index * row;
    const hash = decorativeHash(message);
    content += `<circle class="node" cx="75" cy="${y - 5}" r="6" fill="${theme.accent}" style="animation-delay:${animationDelay(index, 0.19)}"/>`;
    content += text(110, y, message, { size: 14, fill: "primary" });
    content += text(1205, y, hash, { size: 12, fill: "secondary", anchor: "end" });
  });
  content += text(110, 510, "Learning timeline / hashes are decorative identifiers only.", { size: 11, fill: "secondary" });
  return cardShell({
    id,
    title: "About - learning timeline",
    description: "An illustrative Git-style learning timeline. Decorative hashes do not represent actual GitHub commits.",
    width: 1280,
    height: 550,
    theme
  }, content);
}

function iconSvg(iconKey, x, y, size, theme, index = 0) {
  const icon = iconMap[iconKey];
  if (!icon?.path) {
    const initial = iconKey === "siJava" ? "J" : iconKey === "siVisualstudiocode" ? "V" : iconKey === "siPowerbi" ? "P" : iconKey === "siLinkedin" ? "in" : "?";
    return `<rect class="contact-icon" x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.22}" fill="${theme.accent}" style="animation-delay:${animationDelay(index, 0.06)}"/><text x="${x + size / 2}" y="${y + size * 0.71}" text-anchor="middle" fill="${theme.card}" font-size="${size * (initial.length > 1 ? 0.42 : 0.66)}" font-family="JetBrainsMono">${initial}</text>`;
  }
  return `<svg class="contact-icon" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" style="animation-delay:${animationDelay(index, 0.06)}"><path fill="${theme.accent}" d="${icon.path}"/></svg>`;
}

function technologyCard(theme) {
  const id = `technology-${theme.mode}`;
  let content = text(40, 47, "technology / stack", { size: 22, fill: "primary" });
  content += text(40, 76, "VERIFIED SKILLS / 13 TOOLS", { size: 11, fill: "secondary", letterSpacing: 1.4 });
  config.skills.forEach((skill, index) => {
    const column = index % 8;
    const row = Math.floor(index / 8);
    const x = 33 + column * 153;
    const y = 104 + row * 128;
    content += `<g class="tile" style="animation-delay:${animationDelay(index, 0.07)}"><rect x="${x}" y="${y}" width="143" height="104" rx="15" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/><rect x="${x + 1}" y="${y + 1}" width="141" height="102" rx="14" fill="${theme.accent}" opacity=".035"/>${iconSvg(skill.icon, x + 57, y + 15, 30, theme, index)}${text(x + 71.5, y + 77, skill.name, { size: skill.name.length > 12 ? 10 : 12, fill: "primary", anchor: "middle" })}</g>`;
  });
  content += text(40, 365, "JetBrains Mono / contribution-square motion / reduced-motion safe", { size: 11, fill: "secondary" });
  return cardShell({
    id,
    title: "Technology stack",
    description: "Animated tiles for Java, Python, C, JavaScript, HTML5, CSS3, React, MySQL, Git, GitHub, VS Code, SAP ABAP Cloud and Power BI.",
    width: 1280,
    height: 390,
    theme
  }, content);
}

function statisticsCard(theme) {
  const id = `statistics-${theme.mode}`;
  const periodYear = data?.period?.year;
  const snapshot = data?.fetchedAt?.slice(0, 10);
  const stats = [
    ["Commits", data?.statistics?.commits, periodYear ? `${periodYear} YTD` : "Data unavailable"],
    ["Pull requests", data?.statistics?.pullRequests, periodYear ? `${periodYear} YTD` : "Data unavailable"],
    ["Issues", data?.statistics?.issues, periodYear ? `${periodYear} YTD` : "Data unavailable"],
    ["Stars", data?.statistics?.stars, snapshot ? `As of ${snapshot}` : "Data unavailable"],
    ["Public repos", data?.statistics?.publicRepositories, snapshot ? `As of ${snapshot}` : "Data unavailable"],
    ["Followers", data?.statistics?.followers, snapshot ? `As of ${snapshot}` : "Data unavailable"]
  ];
  const values = stats.map(([, value]) => safeNumber(value)).filter((value) => value !== null);
  const maximum = Math.max(1, ...values);
  let content = text(32, 43, "github / statistics", { size: 19, fill: "primary" });
  content += text(32, 69, "PUBLIC PROFILE DATA / LOGARITHMIC TOWERS", { size: 9, fill: "secondary", letterSpacing: 0.7 });
  const left = 35;
  const slot = 96;
  const baseline = 276;
  stats.forEach(([label, rawValue, period], index) => {
    const value = safeNumber(rawValue);
    const x = left + index * slot;
    const blocks = value === null ? 0 : value === 0 ? 1 : Math.max(1, Math.min(8, Math.ceil(Math.log1p(value) / Math.log1p(maximum) * 8)));
    for (let level = 0; level < blocks; level += 1) {
      const y = baseline - (level + 1) * 16;
      const tone = contributionTones[Math.min(contributionTones.length - 1, Math.floor((level / 8) * contributionTones.length))];
      content += square(x + 19, y, 14, tone, index * 8 + level, "day", 0.05);
    }
    content += text(x + 26, 299, label, { size: label.length > 10 ? 8 : 10, fill: "primary", anchor: "middle" });
    content += text(x + 26, 326, fmtNumber(value), { size: value === null ? 7 : 12, fill: value === null ? "secondary" : "accent", anchor: "middle" });
    content += text(x + 26, 350, period, { size: 7, fill: "secondary", anchor: "middle" });
  });
  content += text(32, 380, "Commits / PRs / issues: calendar YTD. Stars / repos / followers: snapshot date.", { size: 8, fill: "secondary" });
  return cardShell({
    id,
    title: "GitHub statistics",
    description: "Real GitHub contribution totals and public profile counts, with their measurement periods.",
    width: 640,
    height: 405,
    theme
  }, content);
}

function languageShares() {
  const languages = data?.languages ?? [];
  const total = languages.reduce((sum, language) => sum + (Number(language.bytes) || 0), 0);
  if (!total) return [];
  const top = languages.slice(0, 7);
  const rest = languages.slice(7).reduce((sum, language) => sum + (Number(language.bytes) || 0), 0);
  const categories = top.map((language) => ({ name: language.name, bytes: Number(language.bytes) || 0 }));
  if (rest > 0) categories.push({ name: "Other", bytes: rest });
  const shares = categories.map((item, index) => {
    const exact = item.bytes / total * 100;
    return { ...item, exact, count: Math.floor(exact), remainder: exact - Math.floor(exact), index };
  });
  let left = 100 - shares.reduce((sum, item) => sum + item.count, 0);
  [...shares].sort((a, b) => b.remainder - a.remainder).slice(0, left).forEach(({ index }) => {
    shares[index].count += 1;
  });
  return shares;
}

function languageCard(theme) {
  const id = `languages-${theme.mode}`;
  const shares = languageShares();
  const palette = ["#5A0D12", "#9A1218", "#E1141A", "#FF5A5E", "#71111A", "#B21B24", "#3B1013", "#D33A40"];
  let cells = [];
  if (shares.length) {
    for (const [index, category] of shares.entries()) {
      for (let count = 0; count < category.count; count += 1) cells.push({ category: index, index: cells.length });
    }
    cells = cells.slice(0, 100);
    while (cells.length < 100) cells.push({ category: 0, index: cells.length });
  } else {
    cells = Array.from({ length: 100 }, (_, index) => ({ category: -1, index }));
  }
  let content = text(30, 43, "languages / 100%", { size: 19, fill: "primary" });
  content += text(30, 70, shares.length ? "PUBLIC REPOSITORY LANGUAGE BY CODE SIZE" : "PUBLIC REPOSITORY LANGUAGE DATA", { size: 8, fill: "secondary", letterSpacing: 0.4 });
  cells.forEach(({ category, index }) => {
    const x = 34 + (index % 10) * 22;
    const y = 103 + Math.floor(index / 10) * 22;
    const color = category < 0 ? theme.border : palette[category % palette.length];
    content += square(x, y, 17, color, index, "day", 0.012);
  });
  if (shares.length) {
    shares.forEach((language, index) => {
      const y = 112 + index * 34;
      content += `<rect x="276" y="${y - 10}" width="10" height="10" rx="3" fill="${palette[index % palette.length]}"/>`;
      content += text(296, y, `${language.name}  ${language.count}%`, { size: language.name.length > 12 ? 9 : 10, fill: "primary" });
    });
    content += text(276, 390, "Each square = approximately 1% / rounded to 100.", { size: 7, fill: "secondary" });
  } else {
    content += text(276, 165, "Data unavailable", { size: 13, fill: "secondary" });
    content += text(276, 190, "No language totals were returned.", { size: 8, fill: "secondary" });
  }
  return cardShell({
    id,
    title: "Programming languages",
    description: shares.length ? "A 10 by 10 grid representing measured public repository language byte shares, rounded to one hundred squares." : "Programming language data unavailable.",
    width: 640,
    height: 420,
    theme
  }, content);
}

function streaks(days) {
  const byDate = new Map(days.map(({ date, count }) => [date, count]));
  let best = { length: 0, start: null, end: null };
  let current = { length: 0, start: null, end: null };
  for (const day of days) {
    if (day.count > 0) {
      if (!current.length) current.start = day.date;
      current.length += 1;
      current.end = day.date;
      if (current.length > best.length) best = { ...current };
    } else {
      current = { length: 0, start: null, end: null };
    }
  }
  let streak = 0;
  let currentStart = null;
  let currentEnd = null;
  let cursor = data?.period?.to;
  if (cursor && byDate.get(cursor) === 0) {
    const previous = new Date(`${cursor}T00:00:00Z`);
    previous.setUTCDate(previous.getUTCDate() - 1);
    cursor = previous.toISOString().slice(0, 10);
  }
  if (cursor && byDate.get(cursor) > 0) {
    currentEnd = cursor;
    while (byDate.get(cursor) > 0) {
      streak += 1;
      currentStart = cursor;
      const previous = new Date(`${cursor}T00:00:00Z`);
      previous.setUTCDate(previous.getUTCDate() - 1);
      cursor = previous.toISOString().slice(0, 10);
    }
  }
  return { current: streak, currentStart, currentEnd, longest: best };
}

function contributionCard(theme) {
  const id = `contributions-${theme.mode}`;
  const days = data?.contributions?.days ?? [];
  const metrics = streaks(days);
  const year = data?.period?.year ?? new Date().getUTCFullYear();
  const firstDay = new Date(Date.UTC(year, 0, 1));
  firstDay.setUTCDate(firstDay.getUTCDate() - firstDay.getUTCDay());
  const longestDays = new Set();
  if (metrics.longest.start && metrics.longest.end) {
    for (const day of days) {
      if (day.date >= metrics.longest.start && day.date <= metrics.longest.end) longestDays.add(day.date);
    }
  }
  const weekCount = Math.floor((Date.UTC(year, 11, 31) - firstDay.getTime()) / (7 * 86400000)) + 1;
  const cell = 12;
  const gap = 4;
  const graphWidth = weekCount * (cell + gap);
  const graphX = Math.max(150, Math.floor((1280 - graphWidth) / 2));
  const graphY = 126;
  let content = text(43, 45, `contributions / ${year}`, { size: 21, fill: "primary" });
  content += text(43, 75, "FULL CALENDAR YEAR / PUBLIC CONTRIBUTIONS", { size: 10, fill: "secondary", letterSpacing: 1 });
  content += text(1235, 54, fmtNumber(data?.contributions?.total), { size: 18, fill: "accent", anchor: "end" });
  content += text(1235, 77, "TOTAL CONTRIBUTIONS", { size: 8, fill: "secondary", anchor: "end", letterSpacing: 1 });
  const monthLabels = Array.from({ length: 12 }, (_, month) => [
    new Date(Date.UTC(year, month, 1)).toLocaleString("en", { month: "short", timeZone: "UTC" }).toUpperCase(),
    Math.floor((Date.UTC(year, month, 1) - firstDay.getTime()) / (7 * 86400000))
  ]);
  for (const [month, week] of monthLabels) {
    content += text(graphX + week * (cell + gap), 111, month, { size: 8, fill: "secondary" });
  }
  const dayMap = new Map(days.map((day) => [day.date, day.count]));
  const yearDays = Array.from({ length: (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000 }, (_, index) => {
    const date = new Date(Date.UTC(year, 0, 1 + index));
    const key = date.toISOString().slice(0, 10);
    return { date: key, count: dayMap.has(key) ? dayMap.get(key) : null };
  });
  for (let index = 0; index < yearDays.length; index += 1) {
    const day = yearDays[index];
    const date = new Date(`${day.date}T00:00:00Z`);
    const offset = Math.floor((date.getTime() - firstDay.getTime()) / 86400000);
    const week = Math.floor(offset / 7);
    const row = date.getUTCDay();
    const count = day.count;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
    const color = count === null ? theme.border : contributionTones[level];
    const dayClass = count === null ? "future" : "day";
    content += square(graphX + week * (cell + gap), graphY + row * (cell + gap), cell, color, index, dayClass, 0.008, ` aria-label="${esc(count === null ? `${day.date}: no data yet` : `${day.date}: ${count} contributions`)}"`);
    if (longestDays.has(day.date)) {
      const sequence = [...longestDays].indexOf(day.date);
      content += `<rect class="outline" x="${graphX + week * (cell + gap) - 2}" y="${graphY + row * (cell + gap) - 2}" width="${cell + 4}" height="${cell + 4}" rx="4" fill="none" stroke="${theme.accent}" stroke-width="1.6" style="animation-delay:${animationDelay(sequence, 0.12)}"/>`;
    }
  }
  const summaryY = graphY + 7 * (cell + gap) + 38;
  const longestLabel = metrics.longest.length
    ? `${metrics.longest.length} days / ${metrics.longest.start} to ${metrics.longest.end}`
    : "No consecutive contribution days recorded";
  const currentLabel = metrics.current
    ? `${metrics.current} days / ${metrics.currentStart} to ${metrics.currentEnd}`
    : "0 days";
  content += text(43, summaryY, `CURRENT STREAK  ${data ? currentLabel : "Data unavailable"}`, { size: 9, fill: "primary" });
  content += text(430, summaryY, `LONGEST STREAK  ${data ? longestLabel : "Data unavailable"}`, { size: 10, fill: "primary" });
  content += text(43, summaryY + 25, `0  1  2-3  4-6  7+ contributions / day`, { size: 8, fill: "secondary" });
  contributionTones.forEach((tone, index) => {
    content += `<rect x="${43 + index * 24}" y="${summaryY + 36}" width="13" height="13" rx="3" fill="${tone}"/>`;
  });
  content += text(43 + contributionTones.length * 24 + 6, summaryY + 47, "Contribution intensity / longest streak outlined", { size: 8, fill: "secondary" });
  return cardShell({
    id,
    title: `GitHub contributions ${year}`,
    description: "The full yearly contribution calendar, total contributions, current streak, longest streak and streak dates, sourced from GitHub.",
    width: 1280,
    height: 360,
    theme
  }, content);
}

function projectCard(theme, project, index) {
  const id = `project-${index + 1}-${theme.mode}`;
  const stack = project.stack.length ? project.stack.join(" / ") : "Project";
  const hasRepository = Boolean(data?.projectRepositories?.[project.name]);
  const projectSquares = Array.from({ length: 14 }, (_, squareIndex) => square(
    54 + squareIndex * 12,
    207,
    6,
    contributionTones[squareIndex % contributionTones.length],
    squareIndex,
    "pixel",
    0.045
  )).join("");
  const body = `
    <rect class="tile" x="24" y="25" width="572" height="200" rx="20" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
    <rect x="24" y="25" width="5" height="200" rx="2" fill="${theme.accent}"/>
    ${text(54, 70, project.name, { size: project.name.length > 24 ? 17 : 20, fill: "primary" })}
    ${text(54, 108, project.description, { size: 10, fill: "secondary" })}
    ${text(54, 148, `STACK  ${stack}`, { size: stack.length > 46 ? 8 : 9, fill: "accent" })}
    ${text(54, 191, hasRepository ? "OPEN VERIFIED PUBLIC REPOSITORY" : "PROJECT / REPOSITORY LINK UNAVAILABLE", { size: 9, fill: "secondary", letterSpacing: 0.5 })}
    ${projectSquares}
  `;
  return cardShell({
    id,
    title: project.name,
    description: `${project.description}${project.stack.length ? ` Stack: ${project.stack.join(", ")}.` : ""}${hasRepository ? " Matching public repository found." : " No matching public repository link found."}`,
    width: 620,
    height: 250,
    theme
  }, body);
}

function brandingCard(theme) {
  const id = `branding-${theme.mode}`;
  let body = randomPixels(160, 97, 30, 9, 8, 4, 742);
  body += pixelWord("MADX", 160, 100, 8, 4, { delayStep: 0.02 });
  body += text(590, 134, "TECHNOLOGIES", { size: 17, fill: "primary", letterSpacing: 5 });
  body += text(590, 205, config.brand.tagline.toUpperCase(), { size: 14, fill: "accent", letterSpacing: 2 });
  body += text(590, 253, config.brand.statement[0], { size: 17, fill: "primary" });
  body += text(590, 282, config.brand.statement[1], { size: 17, fill: "primary" });
  body += config.brand.focusAreas.map((focus, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    return `<rect class="tile" x="${590 + column * 280}" y="${327 + row * 38}" width="8" height="8" rx="2" fill="${theme.accent}" style="animation-delay:${animationDelay(index, 0.16)}"/>${text(610 + column * 280, 336 + row * 38, focus, { size: 11, fill: "secondary" })}`;
  }).join("");
  body += text(590, 390, "A technology brand concept / no company achievements implied", { size: 9, fill: "secondary" });
  return cardShell({
    id,
    title: "MADX Technologies",
    description: `${config.brand.name}. ${config.brand.tagline}. ${config.brand.statement.join(" ")} Focus areas: ${config.brand.focusAreas.join(", ")}.`,
    width: 1280,
    height: 430,
    theme
  }, body);
}

function contactCard(theme, name, iconKey, destination, hint, index) {
  const id = `contact-${name.toLowerCase()}-${theme.mode}`;
  const icon = iconSvg(iconKey, 33, 39, 38, theme, index);
  const body = `
    <rect x="16" y="16" width="358" height="118" rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
    ${icon}
    ${text(91, 62, name.toUpperCase(), { size: 13, fill: "primary", letterSpacing: 1.2 })}
    ${text(91, 89, hint, { size: hint.length > 24 ? 8 : 10, fill: "secondary" })}
    <path d="M333 76h22m-8-8 8 8-8 8" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${text(32, 155, destination, { size: destination.length > 38 ? 7 : 8, fill: "secondary" })}
  `;
  return cardShell({
    id,
    title: `${name} contact`,
    description: `Clickable ${name} contact button for ${destination}.`,
    width: 390,
    height: 180,
    theme
  }, body);
}

function footerCard(theme) {
  const id = `footer-${theme.mode}`;
  const commands = [
    "> git add .",
    '> git commit -m "Building the future"',
    "> git push origin main"
  ];
  let body = `<rect x="35" y="32" width="1210" height="240" rx="20" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>`;
  body += text(70, 72, "terminal / session complete", { size: 14, fill: "secondary" });
  commands.forEach((command, index) => {
    body += text(72, 112 + index * 34, command, { size: 13, fill: "primary" });
  });
  for (let index = 0; index < 36; index += 1) {
    const color = contributionTones[Math.min(contributionTones.length - 1, Math.floor(index / 8))];
    body += square(72 + index * 20, 231, 14, color, index, "pixel", 0.04);
  }
  body += text(70, 198, "Everything up-to-date.", { size: 13, fill: "accent" });
  body += text(1210, 112, config.brand.name.toUpperCase(), { size: 13, fill: "primary", anchor: "end", letterSpacing: 1.4 });
  body += text(1210, 143, config.brand.tagline.toUpperCase(), { size: 10, fill: "secondary", anchor: "end", letterSpacing: 1 });
  return cardShell({
    id,
    title: "Terminal footer",
    description: 'Terminal-style footer: git add, commit "Building the future", push origin main. Everything up-to-date. MADX Technologies.',
    width: 1280,
    height: 310,
    theme
  }, body);
}

const generated = {};
for (const mode of ["dark", "light"]) {
  const theme = themeFor(mode);
  const set = {
    hero: await hero(theme),
    about: aboutCard(theme),
    technology: technologyCard(theme),
    statistics: statisticsCard(theme),
    languages: languageCard(theme),
    contributions: contributionCard(theme),
    ...Object.fromEntries(config.projects.map((project, index) => [`project-${index + 1}`, projectCard(theme, project, index)])),
    branding: brandingCard(theme),
    ...Object.fromEntries(["GitHub", "LinkedIn", "Email"].map((name, index) => {
      const icon = ["siGithub", "siLinkedin", "siGmail"][index];
      const destination = [config.contact.github, config.contact.linkedin, config.contact.email][index];
      const hint = [config.person.username, "saimadhav-nooka", "nookasaimadhav@gmail.com"][index];
      return [`contact-${name.toLowerCase()}`, contactCard(theme, name, icon, destination, hint, index)];
    })),
    footer: footerCard(theme)
  };
  for (const [card, svg] of Object.entries(set)) {
    const filename = `${card}-${mode}.svg`;
    await writeFile(resolve(cardDir, filename), svg, "utf8");
    generated[`${card}-${mode}`] = filename;
  }
}

const picture = (card, alt, width = "100%", pathPrefix = "profile/cards") => {
  const name = esc(card);
  const description = esc(alt);
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${pathPrefix}/${name}-dark.svg"><img src="${pathPrefix}/${name}-light.svg" alt="${description}" width="${width}"></picture>`;
};
const wrap = (card, alt, url, width, pathPrefix = "profile/cards") => {
  const image = picture(card, alt, width, pathPrefix);
  return url ? `<a href="${esc(url)}">${image}</a>` : image;
};
const projectRow = (projects, offset, dataForReadme) => projects.map((project, index) => {
  const imageAlt = `${project.name}: ${project.description}${project.stack.length ? ` Stack: ${project.stack.join(", ")}.` : ""}`;
  return wrap(`project-${offset + index + 1}`, imageAlt, dataForReadme?.projectRepositories?.[project.name], "49%");
}).join("\n");

const projectSection = [
  `<p align="center">${projectRow(config.projects.slice(0, 2), 0, data)}</p>`,
  `<p align="center">${projectRow(config.projects.slice(2, 4), 2, data)}</p>`
].join("\n\n");
const contactSection = ["github", "linkedin", "email"].map((name, index) => {
  const destination = [config.contact.github, config.contact.linkedin, config.contact.email][index];
  const alt = [`GitHub profile @${config.person.username}`, "LinkedIn profile", "Email Nooka Sai Madhav"][index];
  return wrap(`contact-${name}`, alt, destination, "32%");
}).join("\n");
const previewPicture = (card, alt, width = "100%") => picture(card, alt, width, "cards");
const previewWrap = (card, alt, url, width) => wrap(card, alt, url, width, "cards");

const readme = `# ${config.person.name}

<p align="center">
${picture("hero", `${config.person.displayName} / ${config.person.role} / ${config.brand.name}`, "100%")}
</p>

**${config.person.name}** · ${config.person.education} · **${config.person.batch} batch**

${config.person.summary}

${config.brand.ambition}

${config.brand.motto}

## About

${picture("about", "Animated Git-style learning timeline; hashes are decorative and are not actual GitHub commits.", "100%")}

## Technology stack

${picture("technology", `Animated technology tiles: ${config.skills.map((skill) => skill.name).join(", ")}.`, "100%")}

## GitHub statistics and languages

<p align="center">
${picture("statistics", "Live GitHub statistics with measurement periods.", "49%")}
${picture("languages", "100-square programming language distribution from public repository code sizes.", "49%")}
</p>

## Contributions

${picture("contributions", "Full yearly GitHub contribution calendar with current and longest streaks.", "100%")}

## Selected work

${projectSection}

## MADX Technologies

${picture("branding", `${config.brand.name} / ${config.brand.tagline} / ${config.brand.statement.join(" ")}`, "100%")}

## Contact

<p align="center">
${contactSection}
</p>

${picture("footer", "Animated terminal footer: Everything up-to-date. MADX Technologies.", "100%")}
`;

const preview = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <title>${esc(config.person.displayName)} / ${esc(config.brand.name)} preview</title>
  <style>
    :root{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;color:#fbf3ec;background:#0b0708}
    *{box-sizing:border-box}
    body{max-width:1320px;margin:0 auto;padding:24px 18px 48px;background:radial-gradient(ellipse at 50% 0,#341015 0,transparent 55%),#0b0708}
    h1{font-size:clamp(20px,4vw,36px);letter-spacing:.18em;margin:12px 0}
    p{color:#a98f8b;line-height:1.6}
    .section{margin:24px 0}
    .full{display:block;width:100%;height:auto}
    .row{display:flex;flex-wrap:wrap;gap:1.5%;align-items:flex-start;margin:14px 0}
    .half{width:49.25%;height:auto}
    .contact{width:32%;height:auto}
    img{display:block}
    @media(max-width:680px){body{padding:16px 10px 32px}.row{flex-wrap:wrap;gap:10px}.half{width:100%}.contact{width:100%}}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
  </style>
</head>
<body>
  <h1>${esc(config.person.displayName)}</h1>
  <p>${esc(config.person.name)} / ${esc(config.person.role)} / ${esc(config.person.education)} / ${esc(config.person.batch)} batch</p>
  <p>${esc(config.person.summary)} ${esc(config.brand.ambition)}</p>
  <section class="section">${previewPicture("hero", "Cinematic profile hero with pixel portrait and animated MADHAV lettering.")}</section>
  <section class="section">${previewPicture("about", "Animated learning timeline.")}</section>
  <section class="section">${previewPicture("technology", "Animated technology stack.")}</section>
  <div class="row"><section class="half">${previewPicture("statistics", "GitHub statistics.")}</section><section class="half">${previewPicture("languages", "Programming language distribution.")}</section></div>
  <section class="section">${previewPicture("contributions", "Yearly contribution calendar and streaks.")}</section>
  <h2>Selected work</h2>
  <div class="row">${config.projects.map((project, index) => `<section class="half">${previewWrap(`project-${index + 1}`, `${project.name}: ${project.description}`, data?.projectRepositories?.[project.name])}</section>`).join("")}</div>
  <section class="section">${previewPicture("branding", "MADX Technologies branding.")}</section>
  <h2>Contact</h2>
  <div class="row">${["github", "linkedin", "email"].map((name, index) => {
    const destination = [config.contact.github, config.contact.linkedin, config.contact.email][index];
    return `<section class="contact">${previewWrap(`contact-${name}`, `${name} contact button`, destination)}</section>`;
  }).join("")}</div>
  <section class="section">${previewPicture("footer", "Terminal-style footer.")}</section>
</body>
</html>
`;
await writeFile(resolve(profileDir, "preview.html"), preview, "utf8");
await writeFile(resolve(root, "README.md"), readme, "utf8");
console.log(`Rendered ${Object.keys(generated).length} self-contained dark/light SVGs; generated README.md and profile/preview.html.`);
