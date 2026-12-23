"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { pluralize } from "@/lib/utils";
import type { Kind } from "@/tools/security/text-redactor/logic";

import { DETAILS, type Wanted } from "./find";

/** What a search has brought. */
export type SearchResult = { found: number; added: number; isScan: boolean };

/** Says what a search has brought. */
const describe = ({ found, added, isScan }: SearchResult): string => {
  if (isScan)
    return "This file has no text to search. It is most likely a scan, so mark the places by hand.";
  if (!found)
    return "Nothing found. Look through the pages, since words in pictures can't be found this way.";
  const places = `${pluralize(found, "place")} found`;
  return added
    ? `${places} and ${added === found ? "marked" : `${added} of them marked now`}. Look through the pages for anything the search has missed.`
    : `${places}, all of them marked already.`;
};

/** Searches all pages for words and personal details, and marks what it finds. */
export const Finder = ({
  onSearch,
}: {
  onSearch: (wanted: Wanted) => Promise<SearchResult>;
}) => {
  const [text, setText] = useState("");
  const [wholeWords, setWholeWords] = useState(true);
  const [details, setDetails] = useState<ReadonlySet<Kind>>(new Set());
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const words = text.split(/[\n,;]/).filter((word) => word.trim());

  /** Searches and says what came out. */
  const search = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setResult("");
    try {
      setResult(describe(await onSearch({ words, wholeWords, details })));
    } catch {
      setResult("The pages couldn't be read. Mark the places by hand.");
    }
    setBusy(false);
  };
  /** Switches one kind of detail on or off. */
  const toggle = (id: Kind, isOn: boolean) => {
    const next = new Set(details);
    if (isOn) next.add(id);
    else next.delete(id);
    setDetails(next);
  };

  return (
    <form
      onSubmit={(event) => void search(event)}
      className="space-y-3 rounded-lg border border-border p-4"
    >
      <TextField
        label="Find and mark on all pages"
        value={text}
        onChange={setText}
        placeholder="Asha Rao, 12 Example Street"
        hint="Names, addresses or numbers, with a comma between them."
      />
      <Checkbox
        label="Whole words only"
        checked={wholeWords}
        onChange={(event) => setWholeWords(event.target.checked)}
      />
      <fieldset>
        <legend className="mb-2 text-sm text-muted">
          Also look for anything that looks like
        </legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {DETAILS.map(({ id, label }) => (
            <Checkbox
              key={id}
              label={label}
              checked={details.has(id)}
              onChange={(event) => toggle(id, event.target.checked)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="submit"
          variant="secondary"
          disabled={busy || (!words.length && !details.size)}
        >
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Search aria-hidden="true" />
          )}
          Find and mark
        </Button>
        <p role="status" className="min-w-56 flex-1 text-sm text-muted">
          {busy ? "Searching the pages" : result}
        </p>
      </div>
    </form>
  );
};
