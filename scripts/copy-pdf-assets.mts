/**
 * Copies the files that pdf.js fetches while it draws a PDF (character maps, standard fonts and
 * image decoders) from node_modules to public/pdfjs, so they come from this site and always match
 * the installed version. Runs before dev and build. Output is gitignored.
 * Usage: node scripts/copy-pdf-assets.mts
 */
import {
  cpSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "node_modules", "pdfjs-dist");
const target = join(root, "public", "pdfjs");
const marker = join(target, "version.txt");
const FOLDERS = ["cmaps", "standard_fonts", "wasm", "iccs"] as const;

/** Copies the folders unless this version is already there. */
const main = () => {
  const { version } = JSON.parse(
    readFileSync(join(source, "package.json"), "utf8"),
  ) as { version: string };
  if (existsSync(marker) && readFileSync(marker, "utf8") === version) {
    console.log(`✓ pdf.js files: ${version} (unchanged)`);
    return;
  }
  rmSync(target, { recursive: true, force: true });
  for (const folder of FOLDERS)
    cpSync(join(source, folder), join(target, folder), { recursive: true });
  writeFileSync(marker, version);
  console.log(`✓ pdf.js files: ${version} → public/pdfjs`);
};

main();
