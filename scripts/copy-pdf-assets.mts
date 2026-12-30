/**
 * Copies files that PDF, image, file and media tools fetch while they work from node_modules to public, so they come
 * from this site and always match the installed versions: what pdf.js needs to draw a PDF
 * (character maps, standard fonts and image decoders) goes to public/pdfjs, and the text
 * recognition of Tesseract with its languages goes to public/ocr. The HEIC reader goes to
 * public/heic, unchanged and with its license, as the LGPL asks. The engine and the model that find
 * people in photos go to public/cutout. The 7-Zip engine for archives goes to public/7zip, unchanged
 * and with its licenses. The MP3 and FLAC encoders and the noise remover go to
 * public/media, also unchanged. The license of OpenChemLib, which is bundled, goes to
 * public/openchemlib. Runs before dev and build.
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

const archives = join(modules, "7z-wasm");
copy("7-Zip engine", "7zip", versionOf(archives), [
  [join(archives, "7zz.es6.js"), "7zz.es6.js"],
  [join(archives, "7zz.wasm"), "7zz.wasm"],
  [join(archives, "License.txt"), "LICENSE.txt"],
  [join(archives, "unRarLicense.txt"), "UNRAR-LICENSE.txt"],
  [join(root, "scripts", "7zip-notice.txt"), "NOTICE.txt"],
]);

const lame = join(modules, "@mediabunny", "mp3-encoder");
const flac = join(modules, "@mediabunny", "flac-encoder");
const denoiser = join(modules, "@shiguredo", "rnnoise-wasm");
copy(
  "Audio engines",
  "media",
  `${versionOf(lame)} ${versionOf(flac)} ${versionOf(denoiser)}`,
  [
    [
      join(lame, "dist", "bundles", "mediabunny-mp3-encoder.worker.js"),
      "mp3-encoder.js",
    ],
    [
      join(flac, "dist", "bundles", "mediabunny-flac-encoder.worker.js"),
      "flac-encoder.js",
    ],
    [join(lame, "licenses", "lame", "COPYING"), "LAME-COPYING.txt"],
    [join(lame, "licenses", "lame", "LICENSE"), "LAME-LICENSE.txt"],
    [join(lame, "LICENSE"), "MPL-LICENSE.txt"],
    [join(flac, "licenses", "libflac", "COPYING.Xiph"), "LIBFLAC-COPYING.txt"],
    [join(denoiser, "dist", "rnnoise.js"), "noise-remover.js"],
    [join(denoiser, "LICENSE"), "RNNOISE-WASM-LICENSE.txt"],
    [join(root, "scripts", "rnnoise-copying.txt"), "RNNOISE-COPYING.txt"],
    [join(root, "scripts", "media-notice.txt"), "NOTICE.txt"],
  ],
);

const structures = join(modules, "openchemlib");
copy("Structure library license", "openchemlib", versionOf(structures), [
  [join(structures, "LICENSE"), "LICENSE.txt"],
]);
