"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { BROKEN_HASHES, HASH_NAMES } from "@/tools/developer/_kit/hash-names";
import { ValueList } from "@/tools/developer/_kit/value-list";

import {
  findMatch,
  formatDigest,
  parseExpected,
  readInput,
  type DigestFormat,
  type TextEncoding,
} from "./logic";

/** Loads the hash library in the browser only, so the server bundle never carries it. */
const loadHashing = () =>
  import.meta.env.SSR ? null : import("@/tools/developer/_kit/hashing");

const ENCODINGS = [
  { value: "text", label: "Text (UTF-8)" },
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
] as const satisfies readonly { value: TextEncoding; label: string }[];

const FORMATS = [
  { value: "hex", label: "Hex" },
  { value: "upper", label: "HEX" },
  { value: "base64", label: "Base64" },
] as const satisfies readonly { value: DigestFormat; label: string }[];

/** Hash and HMAC generator that shows every common hash at once and finds which one matches a given value. */
const HashGenerator = () => {
  const source = useDataSource();
  const [encoding, setEncoding] = useState<TextEncoding>("text");
  const [format, setFormat] = useState<DigestFormat>("hex");
  const [keyed, setKeyed] = useState(false);
  const [key, setKey] = useState("");
  const [keyEncoding, setKeyEncoding] = useState<TextEncoding>("text");
  const [expectedText, setExpectedText] = useState("");

  const hashing = useBrowserModule(loadHashing);
  const text = useDeferredValue(source.text);
  const input = useMemo(() => readInput(text, encoding), [text, encoding]);
  const secret = useMemo(() => readInput(key, keyEncoding), [key, keyEncoding]);
  const digests = useMemo(() => {
    if (!hashing || !text || !input.ok || (keyed && !(key && secret.ok)))
      return [];
    return HASH_NAMES.map((name) => ({
      name,
      digest:
        keyed && secret.ok
          ? hashing.hmacBytes(name, secret.value, input.value)
          : hashing.hashBytes(name, input.value),
    }));
  }, [hashing, text, input, keyed, key, secret]);

  const expected = useMemo(() => parseExpected(expectedText), [expectedText]);
  const match = expected && findMatch(digests, expected);

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Input is"
          value={encoding}
          options={ENCODINGS}
          onChange={setEncoding}
        />
        <InlineSelect
          label="Show as"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <Checkbox
          label="HMAC (use a secret key)"
          checked={keyed}
          onChange={(event) => setKeyed(event.target.checked)}
        />
      </OptionBar>

      {keyed && (
        <div className="flex flex-wrap items-start gap-3">
          <TextField
            label="Secret key"
            value={key}
            onChange={setKey}
            placeholder="The key both sides know"
            error={secret.ok ? undefined : secret.error}
            spellCheck={false}
            autoCapitalize="off"
            className="min-w-56 flex-1"
          />
          <div className="sm:pt-7">
            <InlineSelect
              label="Key is"
              value={keyEncoding}
              options={ENCODINGS}
              onChange={setKeyEncoding}
            />
          </div>
        </div>
      )}

      <DataInput
        source={source}
        label="Input"
        accept="text/*,.txt,.json,.csv"
        placeholder="Type or paste what you want to hash"
        sample="hello"
        compact
      />
      {!input.ok && <StatusLine error={input.error} />}

      {digests.length > 0 && (
        <>
          <ValueList
            items={digests.map(({ name, digest }) => ({
              label: keyed ? `HMAC-${name}` : name,
              value: formatDigest(digest, format),
              highlighted: name === match,
              note:
                name === match ? (
                  <Badge tone="success">Match</Badge>
                ) : (
                  !keyed && BROKEN_HASHES.has(name) && <Badge>Not secure</Badge>
                ),
            }))}
          />
          <TextField
            label="Compare with a hash you were given"
            value={expectedText}
            onChange={setExpectedText}
            placeholder="Paste a hash in hex or Base64"
            spellCheck={false}
            autoCapitalize="off"
            error={
              !expectedText.trim() || match
                ? undefined
                : expected
                  ? "No match. The input or the key is different, or another algorithm was used."
                  : "This doesn't have the length of any hash listed above."
            }
            hint={match && `It matches ${keyed ? "HMAC-" : ""}${match}.`}
          />
        </>
      )}
    </div>
  );
};

export default HashGenerator;
