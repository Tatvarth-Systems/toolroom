"use client";

import { useState } from "react";
import { ArrowLeftRight, Check, X } from "lucide-react";

import { ResultHero } from "@/components/tool/calculator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { formatRatio } from "@/lib/color";
import { cn } from "@/lib/utils";

import { nearestPassing, ratioOf, REQUIREMENTS } from "./logic";

const BODY_TEXT = 4.5;

/** One suggested color, shown as it would look, with a button that applies it. */
const Suggestion = ({
  label,
  text,
  background,
  hex,
  onUse,
}: {
  label: string;
  text: string;
  background: string;
  hex: string;
  onUse: () => void;
}) => (
  <li className="flex items-center gap-3 rounded-lg border border-border p-2">
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-md border border-border font-semibold"
      style={{ color: text, backgroundColor: background }}
    >
      Aa
    </span>
    <span className="min-w-0 flex-1 text-sm">
      {label} <span className="font-mono">{hex}</span>{" "}
      <span className="text-muted">
        {formatRatio(ratioOf(text, background))}
      </span>
    </span>
    <Button variant="secondary" size="sm" onClick={onUse}>
      Use
    </Button>
  </li>
);

/** Checks two colors against the WCAG contrast minimums and offers the closest pair that passes. */
const ContrastChecker = () => {
  const [text, setText] = useState("#ea580c");
  const [background, setBackground] = useState("#fff7ed");
  const ratio = ratioOf(text, background);
  const newText = nearestPassing(text, background, BODY_TEXT);
  const newBackground = nearestPassing(background, text, BODY_TEXT);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField label="Text" value={text} onChange={setText} />
          <ColorField
            label="Background"
            value={background}
            onChange={setBackground}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setText(background);
            setBackground(text);
          }}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap colors
        </Button>
        <div
          className="space-y-3 rounded-card border border-border-strong p-5"
          style={{ color: text, backgroundColor: background }}
        >
          <p className="text-2xl font-bold">Large heading</p>
          <p className="text-base">
            Body text at the size most pages use. If you have to lean in to read
            this, so will your visitors.
          </p>
          <span
            className="inline-block rounded-md border-2 px-3 py-1.5 text-sm font-medium"
            style={{ borderColor: text }}
          >
            Button outline
          </span>
        </div>
      </div>
      <div className="space-y-5">
        <ResultHero
          label="Contrast ratio"
          value={formatRatio(ratio)}
          tone={ratio >= BODY_TEXT ? "good" : "bad"}
          note={
            ratio >= BODY_TEXT
              ? "Passes AA for text of every size."
              : ratio >= 3
                ? "Fine for large text and icons, but too low for body text."
                : "Too low for any text or control."
          }
        />
        <ul className="divide-y divide-border">
          {REQUIREMENTS.map(({ level, what, detail, minimum }) => {
            const passes = ratio >= minimum;
            const Icon = passes ? Check : X;
            return (
              <li
                key={`${level} ${what}`}
                className="flex items-center gap-3 py-2 text-sm"
              >
                <Badge>{level}</Badge>
                <span className="min-w-0 flex-1">
                  {what}{" "}
                  <span className="text-muted">
                    · {minimum}:1 · {detail}
                  </span>
                </span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 font-medium",
                    passes ? "text-success" : "text-danger",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {passes ? "Pass" : "Fail"}
                </span>
              </li>
            );
          })}
        </ul>
        {ratio < BODY_TEXT && (
          <div className="space-y-2">
            <p className="text-sm font-medium">
              Closest colors that pass for body text
            </p>
            <ul className="space-y-2">
              {newText && (
                <Suggestion
                  label="Change the text to"
                  text={newText}
                  background={background}
                  hex={newText}
                  onUse={() => setText(newText)}
                />
              )}
              {newBackground && (
                <Suggestion
                  label="Change the background to"
                  text={text}
                  background={newBackground}
                  hex={newBackground}
                  onUse={() => setBackground(newBackground)}
                />
              )}
            </ul>
            {!newText && !newBackground && (
              <p className="text-sm text-muted">
                No lighter or darker version of just one of them is enough.
                Change both.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContrastChecker;
