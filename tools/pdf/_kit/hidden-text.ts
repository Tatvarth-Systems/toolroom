import { PDFString, type PDFContext, type PDFRef } from "@cantoo/pdf-lib";

import { write } from "./page-form";
import type { Size } from "./paper";

/** A word that was read from a picture. It stands on a line between two points, measured from the upper left corner of the page as shown. */
export type ReadWord = {
  text: string;
  /** How sure the reading is, from 0 to 100. */
  sure: number;
  from: readonly [number, number];
  to: readonly [number, number];
};

/** Words of one line with the height of its letters in points. */
export type ReadLine = { size: number; words: readonly ReadWord[] };

/**
 * Font whose letters are all the same empty box. Tesseract makes it for the same purpose and has it
 * under the Apache License 2.0. PDF programs know it well, so searching and copying work in all of them.
 */
const EMPTY_FONT =
  "AAEAAAAKAIAAAwAgT1MvMlbeyJQAAAEoAAAAYGNtYXAACgA0AAABkAAAAB5nbHlmFSJBJAAAAbgAAAAYaGVhZAt48WUAAACsAAAANmhoZWEMAgQCAAAA5AAAACRobXR4BAAAAAAAAYgAAAAIbG9jYQAMAAAAAAGwAAAABm1heHAABAAFAAABCAAAACBuYW1l8usW2gAAAdAAAABLcG9zdAABAAEAAAIcAAAAIAABAAAAAQAAsJRxEF8PPPUEBwgAAAAAAM+a/G4AAAAA1MOn8gAAAAAEAAgAAAAAEAACAAAAAAAAAAEAAAgA//8AAAQAAAAAAAQAAAEAAAAAAAAAAAAAAAAAAAACAAEAAAACAAQAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAwAAAZAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAR09PRwBAAAAAAAAB//8AAAABAAGAAAAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAAIAAQAAAAAAFAADAAAAAAAUAAYACgAAAAAAAAAAAAAAAAAMAAAAAQAAAAAEAAgAAAMAADEhESEEAPwACAAAAAADACoAAAADAAAABQAWAAAAAQAAAAAABQALABYAAwABBAkABQAWAAAAVgBlAHIAcwBpAG8AbgAgADEALgAwVmVyc2lvbiAxLjAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAA=";

/** Width of every letter of that font, as a share of its size. */
const LETTER = 0.5;

/** Says that the code of a letter is its number in Unicode, so that programs can copy and search it. */
const TO_UNICODE = `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <FFFF>
endcodespacerange
1 beginbfrange
<0000> <FFFF> <0000>
endbfrange
endcmap
CMapName currentdict /CMap defineresource pop
end
end`;

/** Adds the empty font to a file. One is enough for all pages. */
export const addEmptyFont = (context: PDFContext): PDFRef => {
  const bytes = Uint8Array.from(atob(EMPTY_FONT), (letter) =>
    letter.charCodeAt(0),
  );
  const file = context.register(
    context.flateStream(bytes, { Length1: bytes.length }),
  );
  const descriptor = context.register(
    context.obj({
      Type: "FontDescriptor",
      FontName: "GlyphLessFont",
      Flags: 5,
      FontBBox: [0, 0, 500, 1000],
      ItalicAngle: 0,
      Ascent: 1000,
      Descent: -1,
      CapHeight: 1000,
      StemV: 80,
      FontFile2: file,
    }),
  );
  // Every code leads to the same letter, number 1 of the font.
  const map = new Uint8Array(2 * 65536).map((_, index) => index % 2);
  const letters = context.register(
    context.obj({
      Type: "Font",
      Subtype: "CIDFontType2",
      BaseFont: "GlyphLessFont",
      CIDSystemInfo: {
        Registry: PDFString.of("Adobe"),
        Ordering: PDFString.of("Identity"),
        Supplement: 0,
      },
      CIDToGIDMap: context.register(context.flateStream(map)),
      FontDescriptor: descriptor,
      DW: LETTER * 1000,
    }),
  );
  return context.register(
    context.obj({
      Type: "Font",
      Subtype: "Type0",
      BaseFont: "GlyphLessFont",
      Encoding: "Identity-H",
      DescendantFonts: [letters],
      ToUnicode: context.register(context.flateStream(TO_UNICODE)),
    }),
  );
};

/** Writes a text as the numbers of its letters. */
const toHex = (text: string): string =>
  Array.from({ length: text.length }, (_, at) =>
    text.charCodeAt(at).toString(16).padStart(4, "0"),
  ).join("");

/** Writes lines of words that can be searched and copied but not seen, for a page of the given size. */
export const writeHiddenText = (
  lines: readonly ReadLine[],
  { height }: Size,
  font: string,
): string => {
  // Mode 3 draws neither the inside nor the outline of a letter.
  const code = ["BT 3 Tr"];
  for (const { size, words } of lines)
    words.forEach(({ text, from, to }, index) => {
      const [across, down] = [to[0] - from[0], to[1] - from[1]];
      const length = Math.hypot(across, down);
      if (!text || !length || !size) return;
      const [cos, sin] = [across / length, down / length];
      const stretch = (length / (text.length * LETTER * size)) * 100;
      // The space tells simple readers where a word ends.
      const written = index < words.length - 1 ? `${text} ` : text;
      code.push(
        `/${font} ${write(size)} Tf ${write(stretch)} Tz ${write(cos, -sin, sin, cos, from[0], height - from[1])} Tm <${toHex(written)}> Tj`,
      );
    });
  code.push("ET");
  return code.join("\n");
};
