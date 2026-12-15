import { readdir, readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const config = JSON.parse(await readFile(resolve(root, "profile/config.json"), "utf8"));
const data = JSON.parse(await readFile(resolve(root, "profile/data.json"), "utf8"));
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};
const cardDir = resolve(root, "profile/cards");
const cardFiles = (await readdir(cardDir)).filter((file) => file.endsWith(".svg"));
const expectedCards = 15 * 2;
check(cardFiles.length === expectedCards, `Expected ${expectedCards} dark/light SVG cards, found ${cardFiles.length}.`);

for (const required of [
  "package.json",
  "package-lock.json",
  ".gitignore",
  "README.md",
  "profile/config.json",
  "profile/fetch.mjs",
  "profile/render.mjs",
  "profile/validate.mjs",
  "profile/preview.html",
  "profile/fonts/OFL.txt",
  ".github/workflows/profile-cards.yml"
]) {
  try {
    await stat(resolve(root, required));
  } catch {
    failures.push(`Required file is missing: ${required}`);
  }
}

const xmlParser = new DOMParser({
  onError(level, message) {
    if (level === "error" || level === "fatalError") failures.push(`XML parser: ${message}`);
  }
});
const allSVG = new Map();
for (const filename of cardFiles) {
  const file = resolve(cardDir, filename);
  const source = await readFile(file, "utf8");
  const document = xmlParser.parseFromString(source, "image/svg+xml");
  const svg = document.documentElement;
  check(svg?.nodeName === "svg", `${filename} has no SVG root element.`);
  check(svg?.getAttribute("width") && svg?.getAttribute("height"), `${filename} has no fixed dimensions.`);
  check(!/<script\b/i.test(source), `${filename} contains a script element.`);
  check(!/\b(?:href|src)="https?:\/\//i.test(source), `${filename} references an external asset.`);
  check(source.includes("@media(prefers-reduced-motion:reduce)"), `${filename} does not respect reduced motion.`);
  check(source.includes("12s"), `${filename} is missing the 12-second animation cycle.`);
  check(/class="(?:pixel|tile|day|node|contact-icon)(?:\s|")/.test(source), `${filename} has no animated card element.`);
  check(source.includes("base64,"), `${filename} does not embed its font.`);
  check(source.includes("font-family:JetBrainsMono"), `${filename} does not use JetBrains Mono.`);
  check(source.includes("url(#"), `${filename} is missing a self-contained SVG definition reference.`);

  const width = Number(svg?.getAttribute("width"));
  const height = Number(svg?.getAttribute("height"));
  const textNodes = [...document.getElementsByTagName("text")];
  for (const node of textNodes) {
    const text = node.textContent.trim();
    const x = Number(node.getAttribute("x"));
    const y = Number(node.getAttribute("y"));
    const size = Number(node.getAttribute("font-size")) || 16;
    const spacing = Number(node.getAttribute("letter-spacing")) || 0;
    const anchor = node.getAttribute("text-anchor");
    const estimate = text.length * size * 0.62 + Math.max(0, text.length - 1) * spacing;
    if (anchor === "end") check(x - estimate >= -4, `${filename} text may overflow left: "${text}".`);
    else if (anchor === "middle") check(x - estimate / 2 >= -4 && x + estimate / 2 <= width + 4, `${filename} text may overflow: "${text}".`);
    else check(x + estimate <= width + 4, `${filename} text may overflow right: "${text}".`);
    check(y >= 0 && y <= height + 4, `${filename} text may overflow vertically: "${text}".`);
  }

  const identifier = filename.replace(/-(dark|light)\.svg$/, "");
  const mode = filename.endsWith("-dark.svg") ? "dark" : "light";
  allSVG.set(`${identifier}-${mode}`, { source, document, width, height });
}

for (const card of [
  "hero", "about", "technology", "statistics", "languages", "contributions",
  "project-1", "project-2", "project-3", "project-4", "branding",
  "contact-github", "contact-linkedin", "contact-email", "footer"
]) {
  for (const mode of ["dark", "light"]) {
    const result = allSVG.get(`${card}-${mode}`);
    check(Boolean(result), `Missing ${card}-${mode}.svg.`);
    if (!result) continue;
    check(result.source.includes(config.colors[mode].card), `${card}-${mode}.svg is missing its ${mode} card color.`);
  }
}

const hero = allSVG.get("hero-dark");
if (hero) {
  check(hero.source.includes(config.person.displayName), "Hero does not include MADHAV in its accessible title.");
  check((hero.source.match(/class="pixel"/g) ?? []).length >= 100, "Hero does not include the portrait/title contribution-square grid.");
  check((hero.source.match(/width="7\.25"/g) ?? []).length === 1600, "Hero portrait is not a complete 40 by 40 square grid.");
}
const contributionSVG = allSVG.get("contributions-dark")?.source ?? "";
check(contributionSVG.includes(String(data.period.year)), "Contribution card is missing the measured year.");
check(contributionSVG.includes(String(data.contributions.total)), "Contribution card is missing the actual total.");
const expectedDays = (Date.UTC(data.period.year + 1, 0, 1) - Date.UTC(data.period.year, 0, 1)) / 86400000;
check((contributionSVG.match(/class="(?:day|future)"/g) ?? []).length === expectedDays, "Contribution card does not show the complete calendar year.");
check(contributionSVG.includes(`${data.period.year}-12-31: no data yet`), "Contribution calendar does not distinguish unreported future days.");
const languageSVG = allSVG.get("languages-dark")?.source ?? "";
check((languageSVG.match(/class="day"/g) ?? []).length === 100, "Language card does not contain exactly 100 contribution squares.");
const technologySVG = allSVG.get("technology-dark")?.source ?? "";
check((technologySVG.match(/class="tile"/g) ?? []).length === config.skills.length, "Technology card tile count does not match configured skills.");

const avatarPath = resolve(root, config.avatarPath);
const avatarBytes = await readFile(avatarPath);
check(avatarBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "The configured portrait is not a PNG image.");
const avatarMetadata = await sharp(avatarPath).metadata();
check(avatarMetadata.width > 0 && avatarMetadata.height > 0, "The portrait cannot be decoded.");

const readme = await readFile(resolve(root, "README.md"), "utf8");
const preview = await readFile(resolve(root, "profile/preview.html"), "utf8");
const workflow = await readFile(resolve(root, ".github/workflows/profile-cards.yml"), "utf8");
for (const value of [
  config.person.name,
  config.person.username,
  config.person.education,
  config.person.batch,
  config.person.summary,
  config.brand.name,
  config.brand.tagline,
  config.brand.motto,
  config.brand.ambition,
  config.contact.github,
  config.contact.linkedin,
  config.contact.email
]) {
  check(readme.includes(value), `Generated README is missing configured information: ${value}`);
}

const imageRefs = [...readme.matchAll(/(?:src|srcset)="([^"]+\.svg)"/g)].map((match) => match[1]);
check(imageRefs.length >= 30, `README should reference dark/light cards; found ${imageRefs.length} SVG paths.`);
for (const imagePath of imageRefs) {
  check(!imagePath.startsWith("/") && !imagePath.includes("://"), `README image path is not relative: ${imagePath}`);
  try {
    await stat(resolve(root, imagePath));
  } catch {
    failures.push(`README image path does not exist: ${imagePath}`);
  }
}
const previewImageRefs = [...preview.matchAll(/(?:src|srcset)="([^"]+\.svg)"/g)].map((match) => match[1]);
check(previewImageRefs.length >= 30, `Preview should reference dark/light cards; found ${previewImageRefs.length} SVG paths.`);
for (const imagePath of previewImageRefs) {
  try {
    await stat(resolve(root, "profile", imagePath));
  } catch {
    failures.push(`Preview image path does not exist: profile/${imagePath}`);
  }
}
check(preview.includes("@media(max-width:680px)"), "Preview page is missing its mobile layout.");
check(workflow.includes("workflow_dispatch:"), "Workflow is missing manual dispatch.");
check(workflow.includes("schedule:"), "Workflow is missing a daily schedule.");
check(workflow.includes("contents: write"), "Workflow is missing contents: write permission.");
check(workflow.includes("GITHUB_TOKEN"), "Workflow is not using the built-in GITHUB_TOKEN.");
check(workflow.includes("git diff --cached --quiet"), "Workflow does not skip empty generated commits.");
check(workflow.includes("profile/config.json"), "Workflow does not watch profile configuration changes.");
for (const project of config.projects) {
  check(readme.includes(project.description), `Project description is missing from README: ${project.name}`);
  for (const skill of project.stack) check(readme.includes(skill), `Project stack item is missing from README: ${skill}`);
  const repository = data.projectRepositories?.[project.name];
  if (repository) {
    check(data.repositories.some((candidate) => candidate.url === repository), `Project URL is not in fetched public repositories: ${repository}`);
    check(readme.includes(repository), `Verified project URL is not clickable from README: ${repository}`);
  }
}
for (const skill of config.skills) {
  check(readme.includes(skill.name), `Skill is missing from README: ${skill.name}`);
}
check((readme.match(/<a href="https:\/\/|<a href="mailto:/g) ?? []).length >= 3, "Contact/project cards are missing clickable links.");

if (failures.length) {
  console.error(`Validation failed (${failures.length} finding${failures.length === 1 ? "" : "s"}):`);
  for (const failure of [...new Set(failures)]) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${cardFiles.length} SVGs, README paths/links, portrait decoding, accessible cards, reduced-motion styles and workflow configuration.`);
}
