"use client";

import { useEffect, useRef, useState } from "react";

import { isCollection, nameFromFile, readFont, type FontInfo } from "./logic";

export type OpenedFont = {
  /** Name the browser knows the font by on this page. */
  id: string;
  file: string;
  family: string;
  info?: FontInfo;
};

/** Opens font files for this page only and forgets them when the visitor leaves. */
export const useFonts = () => {
  const [fonts, setFonts] = useState<readonly OpenedFont[]>([]);
  const [failed, setFailed] = useState<readonly string[]>([]);
  const faces = useRef(new Set<FontFace>());
  const count = useRef(0);

  useEffect(() => {
    const opened = faces.current;
    return () => opened.forEach((face) => document.fonts.delete(face));
  }, []);

  /** Opens files and returns those that hold a font. */
  const open = async (files: readonly File[]): Promise<OpenedFont[]> => {
    const results = await Promise.all(
      files.map(async (file): Promise<OpenedFont | string> => {
        count.current += 1;
        const id = `opened-font-${count.current}`;
        try {
          const bytes = await file.arrayBuffer();
          if (isCollection(bytes)) return file.name;
          const info = await readFont(bytes);
          // The range lets variable fonts follow font-weight; fonts with one weight ignore it.
          const face = new FontFace(id, bytes, { weight: "1 1000" });
          await face.load();
          document.fonts.add(face);
          faces.current.add(face);
          const style = info?.style === "Regular" ? "" : info?.style;
          return {
            id,
            file: file.name,
            family: info?.family
              ? `${info.family}${style && !info.axes.length ? ` ${style}` : ""}`
              : nameFromFile(file.name),
            info,
          };
        } catch {
          return file.name;
        }
      }),
    );
    const opened = results.filter((result) => typeof result !== "string");
    setFonts((old) => [...old, ...opened]);
    setFailed(results.filter((result) => typeof result === "string"));
    return opened;
  };

  return { fonts, failed, open };
};
