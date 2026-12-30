"use client";

import { useState } from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Checkbox } from "@/components/ui/checkbox";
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
import { MOST } from "./limits";

/** Loads the chemistry library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const EXAMPLES = [
  { label: "Aspirin", value: "CC(=O)Oc1ccccc1C(=O)O aspirin" },
  { label: "Caffeine", value: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C caffeine" },
  { label: "Paracetamol", value: "CC(=O)Nc1ccc(O)cc1 paracetamol" },
  { label: "L-alanine", value: "C[C@H](N)C(=O)O L-alanine" },
];

/** Draws the structures of pasted SMILES. */
const SmilesViewer = () => {
  const [text, setText] = useState(EXAMPLES[0].value);
  const [isColored, setIsColored] = useState(true);
  const logic = useBrowserModule(loadLogic);
  const read = logic?.readSmilesList(text, isColored);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <TextField
          label="SMILES"
          rows={4}
          value={text}
          onChange={setText}
          spellCheck={false}
          autoCapitalize="none"
          hint={`One on each line, up to ${MOST}. A name may follow after a space.`}
        />
        <PickRow label="Try an example" picks={EXAMPLES} onPick={setText} />
        <Checkbox
          label="Color the atoms"
          checked={isColored}
          onChange={(event) => setIsColored(event.target.checked)}
        />
      </div>
      {!read ? (
        <p role="status" className="text-sm text-muted">
          Loading the drawing program…
        </p>
      ) : read.entries.length ? (
        <ul className="grid items-start gap-4 md:grid-cols-2">
          {read.entries.map((entry, index) => (
            <li
              key={index}
              className="min-w-0 space-y-3 rounded-card border border-border bg-surface p-4"
            >
              <h2 className="font-sans text-sm font-semibold tracking-normal wrap-anywhere">
                {entry.name || entry.smiles}
              </h2>
              {"error" in entry ? (
                <p className="text-sm text-danger">{entry.error}</p>
              ) : (
                <>
                  <StructureImage
                    picture={entry.picture}
                    alt={`Structure of ${entry.name || entry.smiles}`}
                  />
                  {!entry.facts.hasPlaceholder && (
                    <p className="text-sm">
                      <span className="font-medium">
                        {prettyFormula(entry.facts)}
                      </span>
                      <span className="text-muted">
                        {" "}
                        · {formatFixed(entry.facts.mass, 2)} g/mol
                      </span>
                    </p>
                  )}
                  {structureWarnings(entry.facts).map((warning) => (
                    <p key={warning} className="text-sm text-warning">
                      {warning}
                    </p>
                  ))}
                  <StructureDownloads
                    picture={entry.picture}
                    molfile={entry.molfile}
                    filename={entry.file}
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ResultEmpty>Enter a SMILES, such as CCO for ethanol</ResultEmpty>
      )}
      {read && read.skipped > 0 && (
        <p className="text-sm text-warning">
          {read.skipped} more lines were left out.
        </p>
      )}
    </div>
  );
};

export default SmilesViewer;
