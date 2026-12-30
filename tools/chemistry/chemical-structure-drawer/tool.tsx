"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty, ResultRows } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { formatFixed } from "../_kit/amounts";
import { PickRow } from "../_kit/pick-row";
import {
  prettyFormula,
  StructureDownloads,
  StructureImage,
  structureWarnings,
} from "../_kit/structure-output";
import type { Drawn, Editor } from "./logic";

/** Loads the editor in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const START = "CC(=O)Oc1ccccc1C(=O)O";
const PICKS = [
  { label: "Aspirin", value: START },
  { label: "Benzene", value: "c1ccccc1" },
  { label: "Glucose", value: "OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O" },
  { label: "Citric acid", value: "OC(=O)CC(O)(CC(=O)O)C(=O)O" },
];

/** Draws chemical structures on a canvas and exports them. */
const ChemicalStructureDrawer = () => {
  const logic = useBrowserModule(loadLogic);
  const box = useRef<HTMLDivElement>(null);
  const editor = useRef<Editor>(null);
  const [drawn, setDrawn] = useState<Drawn>();
  const [text, setText] = useState("");
  const [isWrong, setIsWrong] = useState(false);

  useEffect(() => {
    if (!logic || !box.current) return;
    const started = logic.startEditor(box.current, START, setDrawn);
    editor.current = started;
    return () => {
      editor.current = null;
      started.close();
    };
  }, [logic]);

  /** Opens a SMILES or MOL text on the canvas. */
  const open = (source: string) => {
    const molecule = logic?.readMolecule(source);
    setIsWrong(!molecule);
    if (molecule) editor.current?.open(molecule);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div
          ref={box}
          role="application"
          aria-label="Structure editor"
          className="h-[28rem] w-full overflow-hidden rounded-card border border-border bg-white"
        >
          {!logic && (
            <p role="status" className="p-6 text-sm text-stone-600">
              Loading the editor…
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Pick a bond, ring or element on the left, then tap the canvas.
          </p>
          <Button
            variant="ghost"
            size="sm"
            disabled={!drawn}
            onClick={() => editor.current?.clear()}
          >
            <Eraser aria-hidden="true" />
            Clear canvas
          </Button>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <PickRow label="Start from an example" picks={PICKS} onPick={open} />
          <TextField
            label="Or open a SMILES or MOL file text"
            rows={3}
            value={text}
            onChange={(next) => {
              setText(next);
              setIsWrong(false);
            }}
            spellCheck={false}
            autoCapitalize="none"
            error={
              isWrong
                ? "This isn’t a SMILES or MOL file we can read"
                : undefined
            }
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={!text.trim() || !logic}
            onClick={() => open(text)}
          >
            Put it on the canvas
          </Button>
        </div>
        <section aria-label="Result" className="min-w-0 space-y-4">
          {drawn ? (
            <>
              <StructureImage
                picture={drawn.picture}
                alt={`Structure with the SMILES ${drawn.smiles}`}
              />
              {!drawn.facts.hasPlaceholder && (
                <ResultRows
                  rows={[
                    {
                      label: "Formula",
                      value: prettyFormula(drawn.facts),
                      strong: true,
                    },
                    {
                      label: "Molar mass",
                      value: `${formatFixed(drawn.facts.mass, 2)} g/mol`,
                      strong: true,
                    },
                  ]}
                />
              )}
              {structureWarnings(drawn.facts).map((warning) => (
                <p key={warning} className="text-sm text-warning">
                  {warning}
                </p>
              ))}
              <div className="space-y-2">
                <p className="text-sm font-medium">SMILES</p>
                <code className="block rounded border border-border bg-surface-muted p-2 text-[13px] break-all">
                  {drawn.smiles}
                </code>
                <CopyButton value={drawn.smiles} label="Copy SMILES" />
              </div>
              <StructureDownloads
                picture={drawn.picture}
                molfile={drawn.molfile}
                filename="structure"
              />
            </>
          ) : (
            <ResultEmpty>Draw a structure to see its formula</ResultEmpty>
          )}
        </section>
      </div>
    </div>
  );
};

export default ChemicalStructureDrawer;
