"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CaretsToAxisDashedHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useDataSource } from "@/tools/data/_table/data-input";
import { TextTool } from "@/tools/text/_kit/text-tool";

import {
  DEFAULT_REMOVER_OPTIONS,
  looksFlipped,
  makePlain,
  turnBack,
  type RemoverOptions,
} from "./logic";

const SAMPLE = `𝓦𝓮𝓵𝓬𝓸𝓶𝓮 𝘁𝗼 𝗼𝘂𝗿 𝘀𝗵𝗼𝗽 ✨
Ⓗⓐⓝⓓⓜⓐⓓⓔ ɪɴ ᴘᴜɴᴇ
O̶l̶d̶ ̶p̶r̶i̶c̶e̶ ｎｅｗ ｐｒｉｃｅ
Room: 20 m², नमस्ते`;

/** Turns styled Unicode letters back into plain text. */
const FancyTextRemover = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<RemoverOptions>(
    DEFAULT_REMOVER_OPTIONS,
  );
  const plain = useMemo(() => makePlain(text, options), [text, options]);
  const isFlipped = useMemo(() => looksFlipped(text), [text]);

  /** Changes one option. */
  const update = (change: Partial<RemoverOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  return (
    <TextTool
      source={source}
      options={
        <>
          <Checkbox
            label="Take out invisible characters"
            checked={options.invisible}
            onChange={(event) => update({ invisible: event.target.checked })}
          />
          <Checkbox
            label="Also turn ², ₂ and ① into digits"
            checked={options.signs}
            onChange={(event) => update({ signs: event.target.checked })}
          />
        </>
      }
      input={{
        label: "Fancy text",
        placeholder: "Paste a bio, a name or a post with styled letters…",
        sample: SAMPLE,
      }}
      output={{
        label: "Plain text",
        value: plain.text,
        placeholder: "The same words in normal letters",
        filename: "plain-text.txt",
      }}
      summary={
        plain.changed
          ? "Styled letters are plain again"
          : "Nothing to change: this text is plain already"
      }
    >
      {isFlipped && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5 text-sm">
          <span>This text looks upside down.</span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => source.setText(turnBack(source.text))}
          >
            <CaretsToAxisDashedHorizontal aria-hidden="true" />
            Turn it back
          </Button>
        </div>
      )}
    </TextTool>
  );
};

export default FancyTextRemover;
