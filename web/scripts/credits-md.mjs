// Generates docs/03-image-credits.md from src/content/image-credits.json.
// Usage: node scripts/credits-md.mjs
import { readFileSync, writeFileSync } from "node:fs";

const credits = JSON.parse(readFileSync(new URL("../src/content/image-credits.json", import.meta.url), "utf8"));
const esc = (s = "") => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const rows = Object.entries(credits)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([key, c]) => `| \`${key}\` | ${esc(c.artist) || "Unknown"} | [${esc(c.licence)}](${c.licenceUrl}) | [${esc(c.title)}](${c.source}) | ${c.width}×${c.height} |`);

const byLicence = {};
for (const c of Object.values(credits)) byLicence[c.licence] = (byLicence[c.licence] ?? 0) + 1;

writeFileSync(
  new URL("../docs/03-image-credits.md", import.meta.url),
  `# Image credits & licences

All ${rows.length} photographs were sourced from **Wikimedia Commons** through its public API. Each was checked to be taken in Rwanda, using the file description, categories and coordinates. Only these licences were used:

${Object.entries(byLicence).map(([l, n]) => `- **${l}**: ${n} image${n === 1 ? "" : "s"}`).join("\n")}

**Changes made to every image:** resized to at most 2400 px wide, and given a subtle colour grade (slight warmth, lifted shadows, slightly reduced contrast and saturation) for a consistent look. Under CC BY-SA, the adapted versions are shared under the same licence.

Attribution appears beside each image on the site and in full at \`/credits\`. The machine-readable record is \`src/content/image-credits.json\`.

**Not used:** AI-generated images; photos whose location could not be verified as Rwanda (for example, Lake Kivu shots taken from the DRC shore, or performers photographed abroad).

**To replace an image:** add the file to \`public/images/photos/<key>.jpg\`, update its entry in \`image-credits.json\` (or delete the entry if the photo is ORELAXER's own, and update \`images.ts\`), then run \`node scripts/credits-md.mjs\`.

| Key | Author | Licence | Source file | Size |
| --- | --- | --- | --- | --- |
${rows.join("\n")}
`,
);
console.log(`Wrote ${rows.length} credits`);
