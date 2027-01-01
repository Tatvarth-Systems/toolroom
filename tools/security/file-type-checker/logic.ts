import { detectFileType } from "@/tools/developer/_kit/file-type";

import type { Finding } from "../_kit/findings";

/** The parts of a file that are needed, so that large files aren't loaded whole. */
export type FileSource = {
  name: string;
  size: number;
  read: (start: number, end: number) => Promise<Uint8Array>;
};

export type FileReport = {
  /** What the content is, in plain words. */
  type: string;
  /** Endings that fit the content; empty when any or none would. */
  endings: readonly string[];
  /** The ending in the name, in small letters and without the dot. */
  ending: string;
  findings: Finding[];
  /** Names of the files inside an archive. */
  inside: string[];
  /** First bytes as hex. */
  start: string;
};

type Kind = {
  type: string;
  endings: readonly string[];
  /** Set for content that runs when it is opened. */
  runs?: string;
};

/** Endings that start a program or script when they are opened, with where they run. */
const RUNNING: Record<string, string> = {
  apk: "Android",
  apks: "Android",
  xapk: "Android",
  aab: "Android",
  exe: "Windows",
  msi: "Windows",
  msix: "Windows",
  scr: "Windows",
  com: "Windows",
  pif: "Windows",
  bat: "Windows",
  cmd: "Windows",
  ps1: "Windows",
  vbs: "Windows",
  vbe: "Windows",
  js: "Windows",
  jse: "Windows",
  wsf: "Windows",
  hta: "Windows",
  cpl: "Windows",
  lnk: "Windows",
  reg: "Windows",
  msc: "Windows",
  appref: "Windows",
  scf: "Windows",
  url: "Windows",
  chm: "Windows",
  dmg: "macOS",
  pkg: "macOS",
  app: "macOS",
  command: "macOS",
  deb: "Linux",
  rpm: "Linux",
  sh: "macOS and Linux",
  run: "Linux",
  appimage: "Linux",
  jar: "any computer with Java",
  iso: "Windows",
  img: "Windows",
  vhd: "Windows",
  vhdx: "Windows",
};

/** Endings of files that people expect to be harmless to look at. */
const VIEWED =
  /^(?:pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|webp|heic|bmp|tiff?|svg|mp[34]|m4a|wav|mov|avi|mkv|txt|csv|rtf|odt|ods|html?|zip|rar)$/;

/** Endings with a content that can be recognised, so that a file without it is damaged or not what it claims to be. */
const RECOGNISED =
  /^(?:pdf|docx|xlsx|pptx|doc|xls|ppt|jpe?g|png|gif|webp|avif|heic|bmp|zip|rar|7z|gz|exe|msi|apk|jar|epub|odt|ods|odp|woff2?|wasm|mp4|m4[av]|wav|avi|mkv|webm|ogg|tiff?|rtf)$/;

/** Endings of sound and video that may start in many ways, but never with readable text. */
const NEVER_TEXT = /^(?:mp3|mov)$/;

/** Characters that turn the direction of writing, used to make "gpj.exe" look like "exe.jpg". */
const TURNING = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;

/** Returns the bytes as a text with one character per byte. */
const latin = (bytes: Uint8Array): string => {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return text;
};

/** Finds the ending of a file name. */
export const readEnding = (name: string): string =>
  /\.([^.\s/\\]{1,12})\s*$/
    .exec(name.replace(new RegExp(TURNING, "gu"), ""))?.[1]
    .toLowerCase() ?? "";

/** Lists the names in a ZIP file, and whether some of them are locked with a password. */
export const listZip = async (
  file: FileSource,
): Promise<{ names: string[]; locked: boolean } | undefined> => {
  const tailStart = Math.max(0, file.size - 65_557);
  const tail = await file.read(tailStart, file.size);
  const view = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  let end = tail.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return undefined;
  const size = view.getUint32(end + 12, true);
  const start = view.getUint32(end + 16, true);
  // A list of more than 20 MB belongs to no ordinary archive.
  if (start + size > file.size || size > 20_000_000) return undefined;
  const list = await file.read(start, start + size);
  const data = new DataView(list.buffer, list.byteOffset, list.byteLength);
  const names: string[] = [];
  let locked = false;
  for (let at = 0; at + 46 <= list.length;) {
    if (data.getUint32(at, true) !== 0x02014b50) break;
    if (data.getUint16(at + 8, true) & 1) locked = true;
    const length = data.getUint16(at + 28, true);
    names.push(
      new TextDecoder().decode(list.subarray(at + 46, at + 46 + length)),
    );
    at +=
      46 +
      length +
      data.getUint16(at + 30, true) +
      data.getUint16(at + 32, true);
  }
  return { names, locked };
};

/** Says what a ZIP file really is, since apps and Office files are ZIP files too. */
const nameZip = (names: readonly string[], head: string): Kind => {
  /** Returns whether a file or folder is in the archive. */
  const has = (start: string) => names.some((name) => name.startsWith(start));
  if (has("AndroidManifest.xml"))
    return { type: "Android app", endings: ["apk"], runs: "Android" };
  if (
    names.some((name) => /^[^/]+\.apk$/.test(name)) &&
    (has("manifest.json") || has("toc.pb"))
  )
    return {
      type: "Android app in several parts",
      endings: ["xapk", "apks"],
      runs: "Android",
    };
  if (has("[Content_Types].xml")) {
    if (has("word/"))
      return {
        type: "Word document",
        endings: ["docx", "docm", "dotx", "dotm"],
      };
    if (has("xl/"))
      return {
        type: "Excel workbook",
        endings: ["xlsx", "xlsm", "xltx", "xltm", "xlsb"],
      };
    if (has("ppt/"))
      return {
        type: "PowerPoint presentation",
        endings: ["pptx", "pptm", "potx", "ppsx", "ppsm"],
      };
  }
  const mime = /mimetypeapplication\/([\w.+-]+)/.exec(head)?.[1] ?? "";
  if (mime.startsWith("epub"))
    return { type: "E-book (EPUB)", endings: ["epub"] };
  if (mime.includes("opendocument"))
    return {
      type: "OpenDocument file",
      endings: ["odt", "ods", "odp", "odg", "ott", "ots"],
    };
  if (names.some((name) => /^Payload\/[^/]+\.app\//.test(name)))
    return { type: "iPhone app", endings: ["ipa"] };
  if (has("META-INF/MANIFEST.MF"))
    return {
      type: "Java program",
      endings: ["jar", "war", "aar"],
      runs: "any computer with Java",
    };
  return { type: "ZIP archive", endings: ["zip"] };
};

/** Reads the list of parts in an older Office file, which stands anywhere in it. */
const readParts = async (
  file: FileSource,
  bytes: Uint8Array,
): Promise<string> => {
  if (bytes.length < 512 || bytes[0] !== 0xd0 || bytes[1] !== 0xcf) return "";
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const start = (view.getUint32(48, true) + 1) * 2 ** view.getUint16(30, true);
  return start < file.size
    ? latin(await file.read(start, Math.min(file.size, start + 4096)))
    : "";
};

/** Recognises the content from its first bytes. ZIP files need a second look. */
const recognise = (
  bytes: Uint8Array,
  disc: Uint8Array,
  parts: string,
): Kind | undefined => {
  const head = latin(bytes);
  /** Returns whether the file has a text at a place. */
  const at = (text: string, place = 0) => head.startsWith(text, place);
  if (at("MZ"))
    return {
      type: "Windows program",
      endings: ["exe", "dll", "scr", "sys", "cpl", "ocx", "com", "drv"],
      runs: "Windows",
    };
  if (at("\x7fELF"))
    return {
      type: "Linux program",
      endings: ["so", "elf", "bin", "run", "appimage", "o"],
      runs: "Linux",
    };
  if (/^(?:\xfe\xed\xfa[\xce\xcf]|[\xce\xcf]\xfa\xed\xfe)/.test(head))
    return {
      type: "macOS program",
      endings: ["dylib", "bin", "o"],
      runs: "macOS",
    };
  if (at("L\0\0\0\x01\x14\x02\0"))
    return {
      type: "Windows shortcut, which can start any command",
      endings: ["lnk"],
      runs: "Windows",
    };
  if (at("dex\n"))
    return { type: "Android program code", endings: ["dex"], runs: "Android" };
  if (at("#!"))
    return {
      type: "Script",
      endings: ["sh", "py", "pl", "rb", "command", "bash", "zsh", "js", "run"],
      runs: "macOS and Linux",
    };
  if (at("\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1")) {
    /** Tells whether the file has a part of this name, which is stored with two bytes per letter. */
    const has = (name: string) => (head + parts).includes([...name].join("\0"));
    if (has("EncryptedPackage"))
      return {
        type: "Office document locked with a password",
        endings: [
          "docx",
          "xlsx",
          "pptx",
          "docm",
          "xlsm",
          "pptm",
          "xlsb",
          "dotx",
          "xltx",
          "potx",
          "ppsx",
        ],
      };
    return has("WordDoc") || has("Workbook") || has("PowerPoint")
      ? {
          type: "Older Office document",
          endings: ["doc", "xls", "ppt", "dot", "xlt", "pps"],
        }
      : {
          type: "Older Office document, Outlook message or Windows installer",
          endings: [
            "doc",
            "xls",
            "ppt",
            "msi",
            "msg",
            "dot",
            "xlt",
            "pps",
            "db",
          ],
        };
  }
  if (at("Rar!\x1a\x07")) return { type: "RAR archive", endings: ["rar"] };
  if (at("7z\xbc\xaf\x27\x1c"))
    return { type: "7-Zip archive", endings: ["7z"] };
  if (at("MSCF"))
    return { type: "Windows cabinet archive", endings: ["cab", "msu"] };
  if (at("!<arch>\ndebian"))
    return { type: "Linux package", endings: ["deb"], runs: "Linux" };
  if (at("\xed\xab\xee\xdb"))
    return { type: "Linux package", endings: ["rpm"], runs: "Linux" };
  if (at("xar!"))
    return { type: "macOS installer", endings: ["pkg", "xar"], runs: "macOS" };
  if (at("{\\rtf"))
    return { type: "Rich text document", endings: ["rtf", "doc"] };
  if (/^II\*\0|^MM\0\*/.test(head))
    return {
      type: "TIFF image or camera RAW photo",
      endings: ["tif", "tiff", "dng", "nef", "cr2", "arw", "pef"],
    };
  if (latin(disc) === "CD001")
    return { type: "Disc image", endings: ["iso", "img"], runs: "Windows" };
  if (at("ftyp", 4)) {
    const brand = head.slice(8, 12);
    if (/^(?:hei[cxms]|hev[cx]|mif1|msf1)$/.test(brand))
      return { type: "HEIC image", endings: ["heic", "heif", "hif"] };
    if (/^avi[fs]$/.test(brand))
      return { type: "AVIF image", endings: ["avif"] };
    if (/^M4[AB] $/.test(brand))
      return { type: "M4A audio", endings: ["m4a", "m4b", "mp4"] };
    return {
      type: "MP4 or QuickTime video",
      endings: ["mp4", "m4v", "mov", "3gp", "m4a", "3g2"],
    };
  }
  if (/^\xff[\xe2\xe3\xf2\xf3\xfa\xfb]/.test(head))
    return { type: "MP3 audio", endings: ["mp3"] };
  if (at("RIFF") && at("AVI ", 8))
    return { type: "AVI video", endings: ["avi"] };
  // PDFs may have a few other bytes in front.
  if (head.slice(0, 1024).includes("%PDF-"))
    return { type: "PDF document", endings: ["pdf", "ai"] };

  const found = detectFileType(bytes);
  // Two letters are too little to go by.
  if (found && (found.extension !== "bmp" || bytes[6] === 0)) {
    const more: Record<string, readonly string[]> = {
      jpg: ["jpg", "jpeg", "jpe", "jfif", "mpo"],
      gz: ["gz", "tgz"],
      webm: ["webm", "mkv", "mka"],
      ogg: ["ogg", "oga", "ogv", "opus"],
      ico: ["ico", "cur"],
    };
    return {
      type: found.name,
      endings: more[found.extension] ?? [found.extension],
    };
  }

  if (!bytes.length || bytes.includes(0)) return undefined;
  const text = head
    .replace(/^\xef\xbb\xbf/, "")
    .trimStart()
    .slice(0, 2000);
  if (
    /^(?:<!--[\s\S]*?-->\s*)?<(?:!doctype html|html|head|body|script)\b/i.test(
      text,
    )
  )
    return {
      type: "Web page (HTML)",
      endings: ["html", "htm", "xhtml", "hta", "php"],
    };
  if (
    /^(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*|<!doctype svg[^>]*>\s*)*<svg\b/i.test(
      text,
    )
  )
    return { type: "SVG drawing", endings: ["svg"] };
  // Plain text can be nearly anything, so no ending is wrong.
  return { type: "Plain text", endings: [] };
};

/** Finds out what a file really is and lists what is suspicious about it. It is never opened or run. */
export const inspectFile = async (file: FileSource): Promise<FileReport> => {
  const bytes = await file.read(0, Math.min(file.size, 65_536));
  const disc =
    file.size > 32_774 ? await file.read(32_769, 32_774) : new Uint8Array();
  let kind = recognise(bytes, disc, await readParts(file, bytes));
  let inside: string[] = [];
  const findings: Finding[] = [];
  const zip = kind?.endings[0] === "zip" ? await listZip(file) : undefined;
  if (zip) {
    inside = zip.names;
    kind = nameZip(inside, latin(bytes.subarray(0, 200)));
  }
  const { name } = file;
  const ending = readEnding(name);
  const report = {
    type: kind?.type ?? (file.size ? "Unknown" : "Empty file"),
    endings: kind?.endings ?? [],
    ending,
    findings,
    inside,
    start: Array.from(bytes.subarray(0, 16), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join(" "),
  };

  if (TURNING.test(name))
    findings.push({
      level: "alarm",
      title: "The name contains hidden characters",
      detail: `They turn the direction of writing, so that the name looks different from what it is. The real ending is ${ending ? `.${ending}` : "missing"}.`,
    });
  const parts = name.replace(new RegExp(TURNING, "gu"), "").split(".");
  const before = parts.at(-2)?.trim().toLowerCase() ?? "";
  if (parts.length > 2 && ending in RUNNING && VIEWED.test(before))
    findings.push({
      level: "alarm",
      title: `Pretends to be a .${before} file`,
      detail: `The name has two endings and only the last one counts: .${ending}. Windows and many apps hide the last one, so you would see a harmless name.`,
    });
  if (/\s{5,}\.?\w+\s*$/.test(name))
    findings.push({
      level: "alarm",
      title: "The ending is pushed out of sight",
      detail:
        "There are many spaces in the name before the ending, so that it doesn't fit on the screen.",
    });

  const system = kind?.runs ?? RUNNING[ending];
  if (system)
    findings.push({
      level: kind?.runs && !(ending in RUNNING) ? "alarm" : "caution",
      title:
        system === "Android" ? "This is an app" : "This is a program or script",
      detail:
        system === "Android"
          ? "Opening it installs an app that may read your messages and OTPs. Wedding invitations, challans and bank forms are never .apk files. Install apps only from the Play Store."
          : `It can do anything on ${system} that you can do yourself. Open it only if you were looking for it and got it from its maker.`,
    });
  const fits = !kind?.endings.length || kind.endings.includes(ending);
  if (kind && ending && !fits)
    findings.push({
      level: kind.runs ? "alarm" : "caution",
      title: `The name says .${ending}, the content is something else`,
      detail: `The content is: ${kind.type}. ${kind.runs ? "Somebody wants you to take a program for something harmless." : "Often this is a harmless mistake, such as a renamed photo. If you weren't expecting the file, ask the sender."}`,
    });
  else if (
    file.size &&
    !kind?.endings.length &&
    (RECOGNISED.test(ending) || (kind && NEVER_TEXT.test(ending)))
  )
    findings.push({
      level: "caution",
      title: `This isn't a real .${ending} file`,
      detail:
        "Files of this type start in a certain way and this one doesn't. It may be damaged, encrypted or something else under a false name.",
    });
  if (!ending && kind)
    findings.push({
      level: "note",
      title: "The name has no ending",
      detail: `Your device can't tell which app to use. Going by the content, it would be ${kind.endings.length ? `.${kind.endings[0]}` : ".txt"}.`,
    });

  if (inside.some((path) => /(?:^|\/)vbaProject\.bin$/i.test(path)))
    findings.push({
      level: "caution",
      title: "The document contains macros",
      detail:
        "Macros are small programs inside an Office file. Never press Enable content in a document that somebody sent you unasked.",
    });
  const programs =
    kind?.type === "ZIP archive"
      ? inside.filter((path) => readEnding(path) in RUNNING)
      : [];
  if (programs.length)
    findings.push({
      level: "caution",
      title: `${programs.length === 1 ? "A program or script is" : `${programs.length} programs or scripts are`} inside`,
      detail: `${programs.slice(0, 3).join(", ")}${programs.length > 3 ? " and more" : ""}. Normal for software, suspicious for an invoice or photos.`,
    });
  if (zip?.locked)
    findings.push({
      level: "caution",
      title: "Locked with a password",
      detail:
        "Mail services can't look for viruses in a locked archive. A password that comes in the same message protects nobody and is a common trick.",
    });
  if (kind?.type === "PDF document") {
    const text = latin(await file.read(0, Math.min(file.size, 5_000_000)));
    if (/\/(?:JavaScript|JS|Launch)\b/.test(text))
      findings.push({
        level: "caution",
        title: "The PDF contains commands",
        detail:
          "It can run a script or start something when it is opened. Some forms need this. A letter or an invoice doesn't.",
      });
  }
  if (kind?.type.startsWith("Web page") && ending !== "hta")
    findings.push({
      level: "caution",
      title: "This is a web page",
      detail:
        "A page that arrives as an attachment is often a copy of a login page. Don't enter a password or card number in it.",
    });
  if (
    kind?.type === "SVG drawing" &&
    /<script|\son\w+\s*=|javascript:/i.test(latin(bytes))
  )
    findings.push({
      level: "caution",
      title: "The drawing contains a script",
      detail:
        "Pictures don't need scripts. When it is opened in a browser, it can show a fake page or lead to one.",
    });
  return report;
};
