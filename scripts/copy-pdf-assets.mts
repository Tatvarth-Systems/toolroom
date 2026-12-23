/**
 * Copies files that PDF and image tools fetch while they work from node_modules to public, so they come
 * from this site and always match the installed versions: what pdf.js needs to draw a PDF
 * (character maps, standard fonts and image decoders) goes to public/pdfjs, and the text
 * recognition of Tesseract with its languages goes to public/ocr. The HEIC reader goes to
 * public/heic, unchanged and with its license, as the LGPL asks. The engine and the model that find
 * people in photos go to public/cutout. Runs before dev and build.
 * Output is gitignored.
 * Usage: node scripts/copy-pdf-assets.mts
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const modules = join(root, "node_modules");

/** Reads the version of a package. */
const versionOf = (folder: string): string =>
  (
    JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as {
      version: string;
    }
  ).version;

/** Copies files and folders into a folder of public, unless these versions are already there. */
const copy = (
  label: string,
  folder: string,
  version: string,
  entries: readonly (readonly [from: string, to: string])[],
) => {
  const target = join(root, "public", folder);
  const marker = join(target, "version.txt");
  if (existsSync(marker) && readFileSync(marker, "utf8") === version) {
    console.log(`✓ ${label}: ${version} (unchanged)`);
    return;
  }
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const [from, to] of entries)
    cpSync(from, join(target, to), { recursive: true });
  writeFileSync(marker, version);
  console.log(`✓ ${label}: ${version} → public/${folder}`);
};

const viewer = join(modules, "pdfjs-dist");
copy(
  "pdf.js files",
  "pdfjs",
  versionOf(viewer),
  ["cmaps", "standard_fonts", "wasm", "iccs"].map((name) => [
    join(viewer, name),
    name,
  ]),
);

const reader = realpathSync(join(modules, "tesseract.js"));
// The core is a dependency of Tesseract.js, so only that package can find it.
const core = dirname(
  createRequire(join(reader, "package.json")).resolve(
    "tesseract.js-core/package.json",
  ),
);
const languages = join(modules, "@tesseract.js-data");
copy(
  "OCR files",
  "ocr",
  `${versionOf(reader)} ${versionOf(core)} ${versionOf(join(languages, "eng"))} ${versionOf(join(languages, "hin"))}`,
  [
    [join(reader, "dist", "worker.min.js"), "worker.min.js"],
    [join(core, "LICENSE"), "LICENSE.txt"],
    // The reader picks the fastest of these that the browser can run.
    ...["", "-simd", "-relaxedsimd"].map((kind) => {
      const name = `tesseract-core${kind}-lstm.wasm.js`;
      return [join(core, name), name] as const;
    }),
    ...["eng", "hin"].map((code) => {
      const name = `${code}.traineddata.gz`;
      return [join(languages, code, "4.0.0_best_int", name), name] as const;
    }),
  ],
);

const heic = join(modules, "libheif-js");
copy("HEIC reader", "heic", versionOf(heic), [
  [join(heic, "libheif-wasm", "libheif-bundle.mjs"), "libheif-bundle.mjs"],
  [join(heic, "libheif-wasm", "LICENSE"), "LICENSE.txt"],
  [join(root, "scripts", "heic-notice.txt"), "NOTICE.txt"],
]);

const engine = join(modules, "onnxruntime-web");
const model = join(root, "assets", "models", "modnet");
copy("People finder", "cutout", `${versionOf(engine)} modnet-fp16`, [
  [join(engine, "dist", "ort.wasm.bundle.min.mjs"), "ort.mjs"],
  [join(engine, "dist", "ort-wasm-simd-threaded.wasm"), "ort.wasm"],
  [join(model, "modnet-fp16.onnx"), "modnet.onnx"],
  [join(model, "LICENSE.txt"), "MODNET-LICENSE.txt"],
  [join(model, "SOURCE.md"), "MODNET-SOURCE.txt"],
]);
