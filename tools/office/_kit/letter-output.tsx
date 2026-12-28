"use client";

import { useState } from "react";
import { FileText, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { cn } from "@/lib/utils";

import type { Block, Letter } from "./letter";

/** Loads the Word writer in the browser only, which keeps it out of the server. */
const loadWriter = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Word files are made in the browser."))
    : import("./letter-docx");

/** Finds the size of a picture in pixels. */
const sizeOf = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return { width: image.naturalWidth, height: image.naturalHeight };
};

/** Makes the Word file of a letter. */
export const letterToWord = async (letter: Letter): Promise<Blob> =>
  (await loadWriter()).writeLetter(letter, sizeOf);

/** Shows a picture that came from the visitor's own file. */
const Picture = ({ url, className }: { url: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- a data URL from this page
  <img src={url} alt="" className={cn("block object-contain", className)} />
);

/** Draws one block of a letter. */
const BlockView = ({ block }: { block: Block }) => {
  switch (block.kind) {
    case "title":
      return (
        <p className="break-after-avoid py-2 text-center text-[1.2em] font-semibold">
          {block.text}
        </p>
      );
    case "heading":
      return (
        <p className="break-after-avoid pt-1 font-semibold">{block.text}</p>
      );
    case "text":
      return (
        <p
          className={cn(
            "wrap-anywhere whitespace-pre-line",
            block.isBold && "font-semibold",
          )}
        >
          {block.text}
        </p>
      );
    case "ends":
      return (
        <p className="flex flex-wrap justify-between gap-x-6">
          <span>{block.left}</span>
          <span>{block.right}</span>
        </p>
      );
    case "page":
      return (
        <hr className="my-6 border-dashed border-stone-300 print:my-0 print:break-after-page print:border-0" />
      );
    case "table":
      return (
        <table className="w-full border-collapse text-[0.95em]">
          {block.head && (
            <thead>
              <tr className="bg-stone-100">
                {block.head.map((cell, index) => (
                  <th
                    key={cell}
                    scope="col"
                    className={cn(
                      "border border-stone-400 px-2 py-1 font-semibold",
                      index && block.isMoney ? "text-right" : "text-left",
                    )}
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {block.rows.map(({ cells, isBold }, row) => (
              <tr
                key={row}
                className={cn("break-inside-avoid", isBold && "font-semibold")}
              >
                {cells.map((cell, index) => (
                  <td
                    key={index}
                    className={cn(
                      "border border-stone-400 px-2 py-1 align-top wrap-anywhere whitespace-pre-line",
                      index &&
                        block.isMoney &&
                        "text-right whitespace-nowrap tabular-nums",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "sign":
      return (
        <div className="flex break-inside-avoid gap-8 pt-2">
          {block.people.map(({ picture, lines }, index) => (
            <div key={index} className="min-w-0 flex-1">
              <div className="flex h-16 items-end pb-1">
                {picture && (
                  <Picture url={picture} className="max-h-14 max-w-44" />
                )}
              </div>
              <p className="wrap-anywhere whitespace-pre-line">
                {lines.join("\n")}
              </p>
            </div>
          ))}
        </div>
      );
  }
};

/** Draws a letter on white paper. */
const Sheet = ({ letter: { sender, blocks } }: { letter: Letter }) => (
  <div className="space-y-3 leading-relaxed text-stone-900">
    <header className="mb-6 space-y-1 border-b border-stone-500 pb-3">
      {sender.logo && (
        <Picture url={sender.logo} className="max-h-16 max-w-52" />
      )}
      <p className="text-[1.3em] font-semibold">{sender.company}</p>
      <p className="text-[0.85em] whitespace-pre-line text-stone-600">
        {[sender.address, sender.contact].filter(Boolean).join("\n")}
      </p>
    </header>
    {blocks.map((block, index) => (
      <BlockView key={index} block={block} />
    ))}
  </div>
);

/** Shows a letter and offers it as a PDF through the print window or as a Word file. */
export const LetterOutput = ({
  letter,
  filename,
}: {
  letter: Letter;
  filename: string;
}) => {
  const hydrated = useHydrated();
  const [hasFailed, setHasFailed] = useState(false);
  usePrintTitle(filename);

  /** Makes the Word file and saves it. */
  const saveWord = async () => {
    try {
      downloadBlob(await letterToWord(letter), `${filename}.docx`);
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  };

  return (
    <section aria-label="Letter" className="space-y-3">
      {hydrated &&
        createPortal(
          <div className="print-only letter-sheet font-sans text-[11pt]">
            <style>
              {`@page letter-sheet { size: A4; margin: 20mm 22mm; }
                .print-only.letter-sheet { page: letter-sheet; }`}
            </style>
            <Sheet letter={letter} />
          </div>,
          document.body,
        )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print or save PDF
        </Button>
        <Button variant="secondary" onClick={() => void saveWord()}>
          <FileText aria-hidden="true" />
          Word
        </Button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm text-danger">
          The Word file couldn’t be made. Check your connection, reload the page
          and try again.
        </p>
      )}
      <div
        className="max-h-[60rem] overflow-y-auto rounded-lg border border-border bg-white p-5 text-sm sm:p-10"
        // A box that scrolls has to be reachable with the keyboard.
        tabIndex={0}
        role="group"
        aria-label="Preview of the letter"
      >
        <Sheet letter={letter} />
      </div>
    </section>
  );
};
