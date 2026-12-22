"use client";

import { useId, useMemo, useState } from "react";
import { Download, Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import type { BarcodeFormat } from "@/lib/barcode";
import { downloadBlob, downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";

import { undrawableIn } from "../_documents/characters";
import { loadFonts } from "../_documents/export";
import {
  barsPath,
  FONT,
  layoutPicture,
  toSvg,
  type LabelLayout,
} from "./label";
import {
  findLabelProblem,
  layoutFor,
  MAX_LABELS,
  MAX_ROWS,
  placeLabel,
  readList,
  readPaper,
  readProduct,
  type PaperForm,
  type Product,
  type ProductRow,
} from "./logic";
import { labelPng } from "./png";

/** Loads jsPDF in the browser only, when labels are saved, so the server bundle never carries it. */
const loadPdf = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("PDFs are made in the browser."))
    : import("./pdf");

/** Problems listed before the rest are only counted. */
const MAX_PROBLEMS = 5;

const FORMATS = {
  code128: {
    label: "Code 128, for your own stock codes",
    field: "Code",
    hint: "Letters, digits and symbols. Make up any code you like",
    example: "KPW-CARTON-042",
  },
  ean13: {
    label: "EAN-13, for a product number from GS1",
    field: "EAN-13 number",
    hint: "13 digits, or 12 and the check digit is added",
    // GS1 keeps numbers starting with 950 for examples like this.
    example: "9501101530003",
  },
  upca: {
    label: "UPC-A, for the US and Canada",
    field: "UPC-A number",
    hint: "12 digits, or 11 and the check digit is added",
    example: "012345678905",
  },
} as const satisfies Record<
  BarcodeFormat,
  { label: string; field: string; hint: string; example: string }
>;

const FORMAT_OPTIONS = Object.entries(FORMATS).map(([value, { label }]) => ({
  value,
  label,
}));

const MODES = [
  { value: "one", label: "One product" },
  { value: "list", label: "A list" },
] as const;

const PAPERS = [
  { value: "sheet", label: "A4 sheet" },
  { value: "roll", label: "Label printer" },
] as const;

const EXAMPLE: Product = {
  code: FORMATS.code128.example,
  name: "Corrugated carton, 3-ply",
  price: "18.50",
};

const START_PAPER: PaperForm = {
  kind: "sheet",
  columns: "3",
  rows: "8",
  margin: "8",
  gap: "2",
  skip: "",
  width: "50",
  height: "25",
  copies: "24",
  outline: false,
};

/** Draws a label as it will print: always black on white. */
const LabelPreview = ({
  layout,
  label,
}: {
  layout: LabelLayout;
  label: string;
}) => (
  <svg
    viewBox={`0 0 ${layout.width} ${layout.height}`}
    role="img"
    aria-label={label}
    className="mx-auto max-h-64 w-full"
  >
    <rect width={layout.width} height={layout.height} fill="#fff" />
    <path d={barsPath(layout)} fill="#000" />
    <g fontFamily={FONT} textAnchor="middle" fill="#000">
      {layout.texts.map(({ text, x, y, size, bold }, index) => (
        <text
          key={index}
          x={x}
          y={y}
          fontSize={size}
          fontWeight={bold ? 600 : 400}
        >
          {text}
        </text>
      ))}
    </g>
  </svg>
);

/** Lists rows of a pasted list that can't be printed. */
const RowProblems = ({ rows }: { rows: readonly ProductRow[] }) =>
  rows.length > 0 && (
    <div className="rounded-card border border-border bg-warning-soft px-4 py-3 text-sm">
      <p className="font-medium">
        {rows.length === 1
          ? "1 line has a problem and is left out"
          : `${formatNumber(rows.length)} lines have a problem and are left out`}
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {rows.slice(0, MAX_PROBLEMS).map(({ line, code, problem }) => (
          <li key={line} className="wrap-anywhere">
            Line {line}
            {code && `, ${code}`}: {problem}.
          </li>
        ))}
      </ul>
      {rows.length > MAX_PROBLEMS && (
        <p className="mt-1 text-muted">and {rows.length - MAX_PROBLEMS} more</p>
      )}
    </div>
  );

/** Barcode generator UI: one code or a pasted list, as a picture or as a PDF of labels. */
const BarcodeGenerator = () => {
  const listId = useId();
  const [format, setFormat] = useState<BarcodeFormat>("code128");
  const [mode, setMode] = useState<"one" | "list">("one");
  const [product, setProduct] = useState(EXAMPLE);
  const [list, setList] = useState("");
  const [form, setForm] = useState(START_PAPER);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"" | "picture" | "labels">("");

  const { field, hint } = FORMATS[format];
  const single = useMemo(() => readProduct(product, format), [product, format]);
  const pasted = useMemo(() => readList(list, format), [list, format]);
  const entries = useMemo(
    () =>
      (mode === "one" ? [single] : pasted.rows).flatMap(({ entry }) =>
        entry ? [entry] : [],
      ),
    [mode, single, pasted],
  );
  const { paper, errors } = useMemo(() => readPaper(form), [form]);

  const first = entries[0];
  const layout = first && paper && layoutFor(first, paper);
  const tooSmall = useMemo(() => {
    if (!paper) return undefined;
    for (const entry of entries) {
      const problem = findLabelProblem(
        entry,
        layoutFor(entry, paper),
        paper.kind,
      );
      if (problem) return problem;
    }
    return undefined;
  }, [entries, paper]);
  const foreign = useMemo(
    () => undrawableIn(entries.map(({ name }) => name)),
    [entries],
  );
  const count = entries.length * (paper?.copies ?? 0);
  const tooMany = count > MAX_LABELS;
  const pages = paper && count > 0 ? placeLabel(count - 1, paper).page + 1 : 0;

  /** Changes one field of the product. */
  const set = (patch: Partial<Product>) => setProduct({ ...product, ...patch });
  /** Changes one paper setting. */
  const setPaper = (patch: Partial<PaperForm>) =>
    setForm({ ...form, ...patch });

  /** Switches the kind of barcode; an untouched example is swapped for one that fits. */
  const switchFormat = (next: BarcodeFormat) => {
    if (product.code === FORMATS[format].example)
      set({ code: FORMATS[next].example });
    setFormat(next);
  };

  /** Saves the barcode as a picture, or says so if the browser can't make one. */
  const savePng = async () => {
    if (!first) return;
    try {
      downloadBlob(
        await labelPng(layoutPicture(first)),
        `barcode-${first.barcode.text.replace(/[^\w-]+/g, "-")}.png`,
      );
      setFailed("");
    } catch {
      setFailed("picture");
    }
  };

  /** Builds the PDF of labels. The PDF code and fonts are only fetched the first time this runs. */
  const saveLabels = async () => {
    if (!paper) return;
    setBusy(true);
    setFailed("");
    try {
      const [{ renderLabels }, fonts] = await Promise.all([
        loadPdf(),
        loadFonts(),
      ]);
      downloadBlob(
        renderLabels(entries, paper, fonts).output("blob"),
        "barcode-labels.pdf",
      );
    } catch {
      setFailed("labels");
    }
    setBusy(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <SelectField
          label="Type of barcode"
          value={format}
          onChange={(value) => switchFormat(value as BarcodeFormat)}
          options={FORMAT_OPTIONS}
          hint={
            format === "code128"
              ? undefined
              : "This page draws the barcode. The number itself has to come from GS1"
          }
        />
        <SegmentedControl
          label="How many products"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {mode === "one" ? (
          <div className="space-y-4">
            <TextField
              label={field}
              value={product.code}
              inputMode={format === "code128" ? undefined : "numeric"}
              spellCheck={false}
              onChange={(code) => set({ code })}
              hint={hint}
              error={
                product.code.trim() && single.problem
                  ? `${single.problem}.`
                  : undefined
              }
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Name above it (optional)"
                value={product.name}
                onChange={(name) => set({ name })}
              />
              <NumberField
                label="Price below it (optional)"
                prefix="₹"
                value={product.price}
                onChange={(price) => set({ price })}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setProduct({ code: "", name: "", price: "" })}
            >
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor={listId} className="block text-sm font-medium">
              One product on each line: code, name, price
            </label>
            <Textarea
              id={listId}
              value={list}
              onChange={(event) => setList(event.target.value)}
              spellCheck={false}
              autoComplete="off"
              placeholder={`${FORMATS[format].example}, Corrugated carton, 18.50`}
              aria-describedby={`${listId}-hint`}
              className="font-mono text-sm"
            />
            <p id={`${listId}-hint`} className="text-xs text-muted">
              Or copy the columns from Excel or Google Sheets and paste them.
              Name and price are optional.
            </p>
          </div>
        )}

        <fieldset className="space-y-4 rounded-card border border-border p-4">
          <legend className="px-1 text-sm font-medium">Label paper</legend>
          <SegmentedControl
            label="Label paper"
            options={PAPERS}
            value={form.kind}
            onChange={(kind) =>
              // One label is the usual start on a printer, a full sheet on A4.
              setPaper({ kind, copies: kind === "roll" ? "1" : form.copies })
            }
          />
          <div className="grid grid-cols-2 gap-4">
            {form.kind === "sheet" ? (
              <>
                <NumberField
                  label="Labels across"
                  value={form.columns}
                  onChange={(columns) => setPaper({ columns })}
                  error={errors.columns}
                />
                <NumberField
                  label="Labels down"
                  value={form.rows}
                  onChange={(rows) => setPaper({ rows })}
                  error={errors.rows}
                />
                <NumberField
                  label="Page margin, mm"
                  value={form.margin}
                  onChange={(margin) => setPaper({ margin })}
                  error={errors.margin}
                />
                <NumberField
                  label="Gap, mm"
                  value={form.gap}
                  onChange={(gap) => setPaper({ gap })}
                  error={errors.gap}
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Label width, mm"
                  value={form.width}
                  onChange={(width) => setPaper({ width })}
                  error={errors.width}
                />
                <NumberField
                  label="Label height, mm"
                  value={form.height}
                  onChange={(height) => setPaper({ height })}
                  error={errors.height}
                />
              </>
            )}
            <NumberField
              label="Copies of each"
              value={form.copies}
              onChange={(copies) => setPaper({ copies })}
              error={errors.copies}
            />
            {form.kind === "sheet" && (
              <NumberField
                label="Labels already used"
                placeholder="0"
                value={form.skip}
                onChange={(skip) => setPaper({ skip })}
                error={errors.skip}
              />
            )}
          </div>
          {form.kind === "sheet" && (
            <Checkbox
              label="Print a thin outline to cut along"
              checked={form.outline}
              onChange={(event) => setPaper({ outline: event.target.checked })}
            />
          )}
        </fieldset>
      </div>

      <div className="min-w-0 space-y-5">
        {first ? (
          <>
            {layout && (
              <figure className="space-y-2">
                <div className="rounded-card border border-border-strong bg-white p-3">
                  <LabelPreview
                    layout={layout}
                    label={`Barcode ${first.barcode.text}`}
                  />
                </div>
                <figcaption className="text-sm text-muted">
                  {mode === "list" && "First label. "}
                  {formatNumber(layout.width, 1)} ×{" "}
                  {formatNumber(layout.height, 1)} mm, thinnest bar{" "}
                  {formatNumber(layout.module, 2)} mm
                </figcaption>
              </figure>
            )}
            {tooSmall && (
              <p role="status" className="text-sm text-warning">
                {tooSmall}
              </p>
            )}
            {foreign.length > 0 && (
              <p role="status" className="text-sm text-warning">
                The PDF font can’t draw {foreign.slice(0, 5).join(" ")}. Write
                the name in English letters
                {mode === "one" && ", or use the PNG picture"}.
              </p>
            )}
            {tooMany && (
              <p role="status" className="text-sm text-warning">
                That is {formatNumber(count)} labels. Make up to{" "}
                {formatNumber(MAX_LABELS)} at a time.
              </p>
            )}
            <div className="space-y-2">
              <Button
                onClick={saveLabels}
                disabled={
                  busy || !paper || tooMany || foreign.length > 0 || count === 0
                }
              >
                <Download aria-hidden="true" />
                {busy ? "Making PDF…" : "Download labels (PDF)"}
              </Button>
              {paper && !tooMany && (
                <p role="status" className="text-sm text-muted">
                  {formatNumber(count)} {count === 1 ? "label" : "labels"} on{" "}
                  {formatNumber(pages)}{" "}
                  {paper.kind === "roll"
                    ? pages === 1
                      ? "page, sized for your printer"
                      : "pages, sized for your printer"
                    : pages === 1
                      ? "A4 sheet"
                      : "A4 sheets"}
                  . Print at 100% or Actual size, never Fit to page.
                </p>
              )}
            </div>
            {mode === "one" && (
              <div className="space-y-2 border-t border-border pt-5">
                <p className="text-sm font-medium">
                  Only the picture, for your own design
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={savePng}>
                    <Download aria-hidden="true" />
                    PNG
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      downloadText(
                        toSvg(layoutPicture(first)),
                        `barcode-${first.barcode.text.replace(/[^\w-]+/g, "-")}.svg`,
                        "image/svg+xml",
                      )
                    }
                  >
                    <Download aria-hidden="true" />
                    SVG
                  </Button>
                  <CopyButton
                    value={first.barcode.text}
                    label="Copy number"
                    size="md"
                  />
                </div>
              </div>
            )}
            {failed && (
              <p role="alert" className="text-sm text-danger">
                {failed === "picture"
                  ? "Your browser couldn’t make the picture. Try SVG."
                  : "The PDF couldn’t be made. Check your connection and try again."}
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            {mode === "one"
              ? "Enter a code to see its barcode"
              : "Paste your products to make a label for each"}
          </ResultEmpty>
        )}
        {mode === "list" && (
          <>
            <RowProblems rows={pasted.rows.filter((row) => row.problem)} />
            {pasted.skipped > 0 && (
              <p className="text-sm text-danger">
                Only the first {MAX_ROWS} products are used.{" "}
                {formatNumber(pasted.skipped)} more were left out, so run those
                separately.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BarcodeGenerator;
