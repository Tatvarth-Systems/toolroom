"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { qrGrid, qrSvg } from "@/lib/qr";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";

import {
  cardSvg,
  readReviewLink,
  SIZES,
  WORDINGS,
  type Card,
  type Measure,
} from "./logic";

const EXAMPLE_LINK = "https://g.page/r/EXAMPLE/review";

const SIZE_OPTIONS = SIZES.map(({ value, label }) => ({ value, label }));
const WORDING_OPTIONS = WORDINGS.map(({ value, label }) => ({ value, label }));

let context: CanvasRenderingContext2D | null | undefined;

/** Measures text in the device's own font. Browser only. */
const measureText: Measure = (text, isBold) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * 0.55;
  context.font = `${isBold ? 700 : 400} 100px system-ui, sans-serif`;
  // A little extra, because the picture may be drawn with a slightly wider font.
  return (context.measureText(text).width / 100) * 1.03;
};

/** Turns an SVG into an address that an image can show. */
const svgUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Draws the card as a PNG with 300 dots per inch. */
const cardPng = async (svg: string, { width, height }: Card["size"]) => {
  const image = new Image();
  image.src = svgUrl(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((width / 25.4) * 300);
  canvas.height = Math.round((height / 25.4) * 300);
  const target = canvas.getContext("2d");
  if (!target) throw new Error("Canvas is not available");
  target.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png",
    ),
  );
};

/** Sheets for the printer, with as many cards on one page as fit. */
const PrintSheet = ({ svg, size }: { svg: string; size: Card["size"] }) => (
  <div className="print-only review-cards">
    <style>
      {`@page review-cards { size: A4; margin: 0; }
        .print-only.review-cards { page: review-cards; }`}
    </style>
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${size.columns}, ${size.width}mm)`,
        justifyContent: "center",
        alignContent: "center",
        height: "296mm",
      }}
    >
      {Array.from({ length: size.columns * size.rows }, (_, index) => (
        // eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise
        <img
          key={index}
          src={svgUrl(svg)}
          alt=""
          style={{
            width: `${size.width}mm`,
            height: `${size.height - (size.height === 297 ? 1 : 0)}mm`,
            outline: size.columns * size.rows > 1 ? "0.1mm dashed #a8a29e" : "",
          }}
        />
      ))}
    </div>
  </div>
);

/** Makes a printable card with a QR code that opens the review box of a business. */
const GoogleReviewQrCard = () => {
  const hydrated = useHydrated();
  const [link, setLink] = useState(EXAMPLE_LINK);
  const [name, setName] = useState("Your Shop");
  const [wording, setWording] = useState(WORDINGS[0].value);
  const [title, setTitle] = useState(WORDINGS[0].title);
  const [hint, setHint] = useState(WORDINGS[0].hint);
  const [thanks, setThanks] = useState("Thank you for your time!");
  const [color, setColor] = useState("#0f766e");
  const [sizeValue, setSizeValue] = useState(SIZES[0].value);
  const [failed, setFailed] = useState(false);

  const { url, error, warning } = readReviewLink(link);
  const size = SIZES.find(({ value }) => value === sizeValue) ?? SIZES[0];
  const svg = useMemo(() => {
    if (!hydrated || !url) return undefined;
    try {
      return cardSvg(
        { url, name, title, hint, thanks, color, size },
        measureText,
      );
    } catch {
      // The QR library throws when a link is longer than a code can hold.
      return undefined;
    }
  }, [hydrated, url, name, title, hint, thanks, color, size]);
  usePrintTitle("Google review card");
  const isExample = link.trim() === EXAMPLE_LINK;

  /** Puts in the texts of a language. */
  const changeWording = (value: string) => {
    const next = WORDINGS.find((entry) => entry.value === value) ?? WORDINGS[0];
    setWording(next.value);
    setTitle(next.title);
    setHint(next.hint);
    setThanks("");
  };

  /** Saves the card as a picture, or says so if the browser can't make one. */
  const savePng = async () => {
    if (!svg) return;
    try {
      downloadBlob(await cardPng(svg, size), "review-card.png");
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      {svg && createPortal(<PrintSheet svg={svg} size={size} />, document.body)}
      <div className="min-w-0 space-y-4">
        <TextField
          label="Your review link from Google"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={link}
          onChange={setLink}
          error={error}
          hint={
            warning ??
            "On a computer, search Google for your business while signed in. Choose Read reviews, then Get more reviews, and copy the link."
          }
        />
        <TextField
          label="Name of your business"
          value={name}
          onChange={setName}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Size"
            options={SIZE_OPTIONS}
            value={sizeValue}
            onChange={setSizeValue}
          />
          <SelectField
            label="Language"
            options={WORDING_OPTIONS}
            value={wording}
            onChange={changeWording}
          />
        </div>
        <TextField label="Question" value={title} onChange={setTitle} />
        <TextField label="What to do" value={hint} onChange={setHint} />
        <TextField label="Last line" value={thanks} onChange={setThanks} />
        <ColorField label="Color" value={color} onChange={setColor} />
      </div>
      <div className="min-w-0 space-y-4">
        {svg ? (
          <>
            <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise */}
              <img
                src={svgUrl(svg)}
                alt={`Card for ${name || "your business"} with a QR code`}
                className={
                  size.width > size.height
                    ? "w-full max-w-md shadow-sm"
                    : "w-full max-w-xs shadow-sm"
                }
              />
            </div>
            {isExample && (
              <p className="text-sm text-muted">
                This is an example. Paste your own link before you print.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                Print
              </Button>
              <Button variant="secondary" onClick={() => void savePng()}>
                <Download aria-hidden="true" />
                Card as PNG
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  url &&
                  downloadText(
                    qrSvg(qrGrid(url)),
                    "review-qr.svg",
                    "image/svg+xml",
                  )
                }
              >
                <Download aria-hidden="true" />
                Only the code (SVG)
              </Button>
            </div>
            {failed && (
              <p role="alert" className="text-sm text-danger">
                Your browser couldn’t make the picture. Print it, or save it as
                a PDF from the print window.
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              Scan the code with your own phone before you print. Choose A4 and
              100% in the print window. Ask every customer, not only the happy
              ones, and offer nothing in return: Google forbids both.
            </p>
          </>
        ) : (
          <ResultEmpty>
            {error ??
              (url
                ? "This link is too long for a QR code"
                : "Paste your review link to see the card")}
          </ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default GoogleReviewQrCard;
