import { decoderFor } from "./codepages";

/** What the packing of Outlook takes as known at the start. */
const KNOWN =
  "{\\rtf1\\ansi\\mac\\deff0\\deftab720{\\fonttbl;}{\\f0\\fnil \\froman \\fswiss \\fmodern \\fscript \\fdecor MS Sans SerifSymbolArialTimes New RomanCourier{\\colortbl\\red0\\green0\\blue0\r\n\\par \\pard\\plain\\f0\\fs20\\b\\i\\u\\tab\\tx";
/** Largest text that is unpacked. */
const LARGEST = 100_000_000;

/** Unpacks the RTF text of an Outlook message (MS-OXRTFCP). */
export const unpackRtf = (packed: Uint8Array): Uint8Array => {
  if (packed.length < 16) return new Uint8Array();
  const view = new DataView(packed.buffer, packed.byteOffset, packed.length);
  const size = Math.min(view.getUint32(4, true), LARGEST);
  const kind = view.getUint32(8, true);
  if (kind === 0x414c454d) return packed.subarray(16, 16 + size);
  if (kind !== 0x75465a4c) return new Uint8Array();
  // One byte pair makes at most 17 bytes, so a false size can't fill the memory.
  const result = new Uint8Array(Math.min(size, packed.length * 9));
  const window = new Uint8Array(4096).fill(0x20);
  for (let i = 0; i < KNOWN.length; i += 1) window[i] = KNOWN.charCodeAt(i);
  let write = KNOWN.length;
  let done = 0;
  let at = 16;
  /** Adds a byte to the result and to what later parts can point at. */
  const put = (byte: number) => {
    if (done < result.length) result[done] = byte;
    done += 1;
    window[write] = byte;
    write = (write + 1) & 4095;
  };
  while (at < packed.length && done < result.length) {
    const flags = packed[at];
    at += 1;
    for (let bit = 0; bit < 8 && at < packed.length; bit += 1) {
      if (!(flags & (1 << bit))) {
        put(packed[at]);
        at += 1;
        continue;
      }
      const pair = (packed[at] << 8) | (packed[at + 1] ?? 0);
      at += 2;
      const from = pair >> 4;
      if (from === write) return result.subarray(0, done);
      for (let i = 0; i < (pair & 15) + 2; i += 1)
        put(window[(from + i) & 4095]);
    }
  }
  return result.subarray(0, Math.min(done, result.length));
};

/** Code pages of the character sets that fonts name. */
const CHARSETS: Readonly<Record<number, number>> = {
  77: 10000,
  128: 932,
  129: 949,
  134: 936,
  136: 950,
  161: 1253,
  162: 1254,
  163: 1258,
  177: 1255,
  178: 1256,
  186: 1257,
  204: 1251,
  222: 874,
  238: 1250,
};

/** Words that stand for a character. */
const CHARACTERS: Readonly<Record<string, string>> = {
  par: "\r\n",
  line: "\r\n",
  sect: "\r\n",
  page: "\r\n",
  row: "\r\n",
  cell: "\t",
  tab: "\t",
  lquote: "‘",
  rquote: "’",
  ldblquote: "“",
  rdblquote: "”",
  bullet: "•",
  endash: "–",
  emdash: "—",
  emspace: "\u2003",
  enspace: "\u2002",
  zwj: "\u200d",
  zwnj: "\u200c",
};

/** Groups that hold no text of the message. */
const SILENT = new Set(
  "fonttbl colortbl stylesheet info pict object header headerl headerr headerf footer footerl footerr footerf listtable listoverridetable rsidtbl generator themedata colorschememapping datastore latentstyles xmlnstbl filetbl revtbl fldinst bkmkstart bkmkend".split(
    " ",
  ),
);

type State = {
  silent: boolean;
  /** Text that only counts for the RTF look of a message that was HTML. */
  rtfOnly: boolean;
  tag: boolean;
  fonts: boolean;
  page: number;
  skip: number;
};

/** Reads RTF: the HTML that Outlook wrapped in it, or else its plain text (MS-OXRTFEX). */
export const readRtf = (
  bytes: Uint8Array,
): { html?: string; text?: string } => {
  // Every byte becomes one character, so that places in the text are places in the data.
  let source = "";
  for (let i = 0; i < bytes.length; i += 8192)
    source += String.fromCharCode(...bytes.subarray(i, i + 8192));
  if (!source.startsWith("{\\rtf")) return {};
  const isHtml = /\\fromhtml1/.test(source.slice(0, 2000));

  let page = 1252;
  let state: State = {
    silent: false,
    rtfOnly: false,
    tag: false,
    fonts: false,
    page: 0,
    skip: 1,
  };
  const states: State[] = [];
  const fontPages = new Map<number, number>();
  let font = 0;
  let starred = false;
  /** Characters after a \u that repeat it for old programs. */
  let ignore = 0;
  const parts: string[] = [];
  // Letters of Asian languages take two bytes, so bytes are gathered before they are read.
  let pending: number[] = [];
  let pendingPage = 0;

  /** Reads the bytes gathered so far. */
  const flush = () => {
    if (!pending.length) return;
    parts.push(decoderFor(pendingPage).decode(Uint8Array.from(pending)));
    pending = [];
  };
  /** Tells whether text at this place belongs to the message. */
  const counts = () =>
    !state.silent && !state.fonts && !(isHtml && state.rtfOnly && !state.tag);
  /** Adds finished text. */
  const add = (text: string) => {
    if (!counts()) return;
    flush();
    parts.push(text);
  };
  /** Adds a byte in the code page of this place. */
  const addByte = (byte: number) => {
    if (ignore > 0) {
      ignore -= 1;
      return;
    }
    if (!counts()) return;
    const now = state.page || page;
    if (now !== pendingPage) flush();
    pendingPage = now;
    pending.push(byte);
  };

  /** Follows a control word. */
  const obey = (word: string, value: number | undefined) => {
    const wasStarred = starred;
    starred = false;
    if (word === "htmltag") {
      state.tag = true;
      state.silent = false;
    } else if (wasStarred || SILENT.has(word)) {
      if (word === "fonttbl") state.fonts = true;
      else state.silent = true;
    } else if (word === "htmlrtf") state.rtfOnly = value !== 0;
    else if (word === "ansicpg" && value) page = value;
    else if (word === "deff") font = value ?? 0;
    else if (word === "f") {
      font = value ?? 0;
      if (!state.fonts) state.page = fontPages.get(font) ?? 0;
    } else if (word === "fcharset") {
      const found = CHARSETS[value ?? 0];
      if (found) fontPages.set(font, found);
    } else if (word === "plain") state.page = 0;
    else if (word === "uc") state.skip = Math.max(0, value ?? 1);
    else if (word === "u" && value !== undefined) {
      add(String.fromCharCode(value & 0xffff));
      ignore = state.skip;
    } else if (word === "bin") return Math.max(0, value ?? 0);
    else if (Object.hasOwn(CHARACTERS, word)) add(CHARACTERS[word]);
    return 0;
  };

  const control = /\\([a-z]+)(-?\d{1,10})? ?/iy;
  let at = 0;
  while (at < source.length) {
    const sign = source[at];
    if (sign === "{") {
      ignore = 0;
      states.push(state);
      state = { ...state };
      at += 1;
    } else if (sign === "}") {
      ignore = 0;
      starred = false;
      flush();
      state = states.pop() ?? state;
      at += 1;
    } else if (sign === "\\") {
      control.lastIndex = at;
      const match = control.exec(source);
      if (match) {
        at = control.lastIndex;
        at += obey(
          match[1],
          match[2] === undefined ? undefined : Number(match[2]),
        );
        continue;
      }
      const mark = source[at + 1];
      at += 2;
      if (mark === "'") {
        addByte(parseInt(source.slice(at, at + 2), 16) || 0x3f);
        at += 2;
      } else if (mark === "*") starred = true;
      else if (mark === "~") add("\u00a0");
      else if (mark === "_") add("\u2011");
      else if (mark === "\r" || mark === "\n") add("\r\n");
      else if (mark && "\\{}".includes(mark)) addByte(mark.charCodeAt(0));
    } else {
      if (sign !== "\r" && sign !== "\n" && sign !== "\0")
        addByte(source.charCodeAt(at));
      at += 1;
    }
  }
  flush();
  const result = parts.join("");
  return isHtml ? { html: result } : { text: result.trim() };
};
