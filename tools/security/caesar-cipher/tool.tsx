"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { InlineSelect } from "@/tools/data/_table/controls";

import {
  atbash,
  caesar,
  cleanKey,
  guessKey,
  LETTERS_TO_GUESS,
  tryAllShifts,
  vigenere,
} from "./logic";

const CIPHERS = [
  { value: "caesar", label: "Caesar" },
  { value: "rot13", label: "ROT13" },
  { value: "vigenere", label: "Vigenère" },
  { value: "atbash", label: "Atbash" },
] as const;

const DIRECTIONS = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
] as const;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SHIFTS = Array.from({ length: 25 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} (A becomes ${ALPHABET[index + 1]})`,
}));

/** Characters of each attempt shown in the list. */
const PREVIEW = 160;

/** All 25 ways to undo a Caesar cipher, the most likely first. */
const ShiftList = ({
  text,
  shift,
  onPick,
}: {
  text: string;
  shift: string;
  onPick: (shift: string) => void;
}) => {
  // The start of a text is enough to tell which one reads as English.
  const attempts = useMemo(() => tryAllShifts(text.slice(0, 2000)), [text]);
  return (
    <section className="space-y-2" aria-label="All 25 shifts">
      <h2 className="font-sans text-sm font-medium tracking-normal">
        All 25 shifts, the most English-looking first
      </h2>
      <ul className="max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border">
        {attempts.map((attempt) => (
          <li key={attempt.shift}>
            <button
              type="button"
              aria-pressed={shift === String(attempt.shift)}
              onClick={() => onPick(String(attempt.shift))}
              className="flex w-full gap-3 px-3 py-2 text-left text-sm hover:bg-surface-muted aria-pressed:bg-accent-soft"
            >
              <span className="w-6 shrink-0 text-right text-muted tabular-nums">
                {attempt.shift}
              </span>
              <span className="min-w-0 break-words">
                {attempt.text.slice(0, PREVIEW)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** Encoder and decoder for the Caesar, ROT13, Vigenère and Atbash ciphers. */
const CaesarCipher = () => {
  const id = useId();
  const [cipher, setCipher] =
    useState<(typeof CIPHERS)[number]["value"]>("caesar");
  const [direction, setDirection] =
    useState<(typeof DIRECTIONS)[number]["value"]>("encode");
  const [text, setText] = useState("");
  const [shift, setShift] = useState("3");
  const [key, setKey] = useState("");
  const [note, setNote] = useState("");
  const typed = useDeferredValue(text);

  const sign = direction === "encode" ? 1 : -1;
  const output = useMemo(() => {
    switch (cipher) {
      case "caesar":
        return caesar(typed, sign * Number(shift));
      case "rot13":
        return caesar(typed, 13);
      case "vigenere":
        return cleanKey(key) ? vigenere(typed, key, sign) : "";
      case "atbash":
        return atbash(typed);
    }
  }, [cipher, typed, sign, shift, key]);
  const hasDirection = cipher === "caesar" || cipher === "vigenere";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Cipher"
          options={CIPHERS}
          value={cipher}
          onChange={setCipher}
        />
        {hasDirection && (
          <SegmentedControl
            label="Direction"
            options={DIRECTIONS}
            value={direction}
            onChange={setDirection}
          />
        )}
        {cipher === "caesar" && (
          <InlineSelect
            label="Shift"
            value={shift}
            options={SHIFTS}
            onChange={setShift}
          />
        )}
      </div>
      {cipher === "vigenere" && (
        <div className="max-w-md space-y-2">
          <TextField
            label="Key word"
            value={key}
            onChange={(value) => {
              setKey(value);
              setNote("");
            }}
            placeholder="e.g. LEMON"
            spellCheck={false}
          />
          {direction === "decode" && (
            <Button
              variant="secondary"
              size="sm"
              disabled={!text}
              onClick={() => {
                const guess = guessKey(text);
                if (guess) setKey(guess);
                setNote(
                  guess
                    ? "This is the best guess for an English text. If only some letters look right, change the key by hand."
                    : `Guessing needs at least ${LETTERS_TO_GUESS} letters.`,
                );
              }}
            >
              <KeyRound aria-hidden="true" />
              Guess the key
            </Button>
          )}
          {note && (
            <p role="status" className="text-sm text-muted">
              {note}
            </p>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Field
          id={id}
          label={
            hasDirection && direction === "decode" ? "Secret text" : "Text"
          }
        >
          <Textarea
            id={id}
            value={text}
            rows={8}
            onChange={(event) => {
              setText(event.target.value);
              setNote("");
            }}
            placeholder="Type or paste a text"
            spellCheck={false}
          />
        </Field>
        <div className="space-y-2">
          <Field id={`${id}-output`} label="Result">
            <Textarea
              id={`${id}-output`}
              value={output}
              rows={8}
              readOnly
              placeholder={
                cipher === "vigenere" && !cleanKey(key)
                  ? "Enter a key word first"
                  : "The result appears here"
              }
              className="bg-surface-muted/50"
              spellCheck={false}
            />
          </Field>
          <CopyButton value={output} label="Copy result" />
        </div>
      </div>
      {cipher === "caesar" && direction === "decode" && typed.trim() && (
        <ShiftList text={typed} shift={shift} onPick={setShift} />
      )}
      <p className="text-sm text-muted">
        These ciphers are for puzzles and learning. Anyone can break them in
        seconds, so don&apos;t use them for real secrets.
      </p>
    </div>
  );
};

export default CaesarCipher;
