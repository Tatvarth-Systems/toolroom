"use client";

import { useState } from "react";
import { Download, Eraser, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { QrCode } from "@/components/ui/qr-code";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { formatMoney } from "@/lib/money";
import { qrGrid, qrPath } from "@/lib/qr";
import { normaliseUpiId } from "@/lib/upi";
import { useHydrated } from "@/lib/use-hydrated";

import { cardPng } from "./card";
import { MAX_NOTE, readUpiForm, type UpiForm } from "./logic";

/** "bank" isn't a real UPI handle, so nobody can pay the example by mistake. */
const EXAMPLE: UpiForm = {
  id: "yourshop@bank",
  name: "Your Shop",
  amount: "",
  note: "",
};
const BLANK: UpiForm = { id: "", name: "", amount: "", note: "" };

/** Writes the QR code as a standalone SVG file. */
const toSvg = (link: string): string => {
  const grid = qrGrid(link);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid.length} ${grid.length}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${qrPath(grid)}" fill="#000"/></svg>`;
};

/** The payment card itself, always black on white. Sizes are in em so print can enlarge it. */
const PayCard = ({
  link,
  name,
  caption,
}: {
  link: string;
  name: string;
  caption: string;
}) => (
  <div className="flex flex-col items-center bg-white px-[1.5em] py-[1.75em] text-center text-stone-900">
    <p className="max-w-full text-[1.4em] font-semibold wrap-anywhere">
      {name}
    </p>
    <QrCode
      value={link}
      label={`UPI QR code to pay ${name}`}
      className="w-[17em] max-w-full"
    />
    <p className="max-w-full wrap-anywhere">{caption}</p>
  </div>
);

/** UPI QR generator UI: type an ID and get a code to download or print for the counter. */
const UpiQrCodeGenerator = () => {
  const hydrated = useHydrated();
  const [form, setForm] = useState(EXAMPLE);
  const [failed, setFailed] = useState(false);
  const { link, amount, errors } = readUpiForm(form);
  const name = form.name.trim();
  const id = normaliseUpiId(form.id);
  const caption = amount ? `${id} · ${formatMoney(amount)}` : id;
  const isExample = form.id === EXAMPLE.id;

  /** Changes one field of the form. */
  const set = (patch: Partial<UpiForm>) => setForm({ ...form, ...patch });

  /** Saves the card as a picture, or says so if the browser can't make one. */
  const savePng = async () => {
    if (!link) return;
    try {
      downloadBlob(await cardPng(link, name, caption), "upi-qr.png");
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      {hydrated &&
        link &&
        createPortal(
          <div className="print-only pt-[20mm] text-[17pt]">
            <PayCard link={link} name={name} caption={caption} />
          </div>,
          document.body,
        )}
      <div className="space-y-4">
        <TextField
          label="UPI ID"
          placeholder="name@bank"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={form.id}
          onChange={(value) => set({ id: value })}
          hint="Find it in your payment app, under your profile"
          error={errors.id}
        />
        <TextField
          label="Name the payer sees"
          placeholder="Your shop or your name"
          value={form.name}
          onChange={(value) => set({ name: value })}
        />
        <NumberField
          label="Amount (optional)"
          prefix="₹"
          value={form.amount}
          onChange={(value) => set({ amount: value })}
          hint="Leave blank and the customer types it"
          error={errors.amount}
        />
        <TextField
          label="Note (optional)"
          placeholder="Invoice 42"
          maxLength={MAX_NOTE}
          value={form.note}
          onChange={(value) => set({ note: value })}
        />
        <Button variant="ghost" size="sm" onClick={() => setForm(BLANK)}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <div className="min-w-0 space-y-4">
        {link ? (
          <>
            <div className="overflow-hidden rounded-card border border-border-strong">
              <PayCard link={link} name={name} caption={caption} />
            </div>
            {isExample && (
              <p className="text-sm text-muted">
                This is an example. It can’t receive money until you put in your
                own UPI ID.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={savePng}>
                <Download aria-hidden="true" />
                Download PNG
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  downloadText(toSvg(link), "upi-qr.svg", "image/svg+xml")
                }
              >
                <Download aria-hidden="true" />
                SVG
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                Print
              </Button>
              <CopyButton value={link} label="Copy payment link" size="md" />
            </div>
            {failed && (
              <p role="alert" className="text-sm text-danger">
                Your browser couldn’t make the picture. Try SVG or Print.
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              Scan it with your own phone and check the name before you put it
              up. This page can’t tell whether the ID exists.
            </p>
          </>
        ) : (
          <ResultEmpty>Enter a UPI ID and a name to get the code</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default UpiQrCodeGenerator;
