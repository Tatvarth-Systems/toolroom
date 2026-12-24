"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { ProseInput } from "@/tools/text/_kit/prose-input";

import { countFor } from "../_kit/count";
import { LimitBar } from "../_kit/limit-bar";
import { FOLDS, INSTAGRAM_TAGS, textLimit } from "../_kit/platforms";
import { PostPreview } from "../_kit/post-preview";
import { findHashtags, findMentions } from "../_kit/tags";
import {
  DEFAULT_CAPTION_OPTIONS,
  formatCaption,
  type CaptionOptions,
  type Spacer,
} from "./logic";

const SPACERS = [
  { value: "invisible", label: "Invisible character" },
  { value: "dot", label: "Dot ." },
  { value: "bullet", label: "Bullet •" },
  { value: "none", label: "Leave empty" },
] as const satisfies readonly { value: Spacer; label: string }[];

const SAMPLE = `Slow mornings, strong coffee. ☕  

We are open from 7 am this week, with fresh #sourdough until it runs out.  


Save this for your next free morning, and tag the friend who is always late.

#PuneCafe #CoffeeTime #Sourdough #WeekendPlans`;

/** Brings an Instagram caption into shape: spacing, hashtags and length. */
const InstagramCaptionFormatter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<CaptionOptions>(
    DEFAULT_CAPTION_OPTIONS,
  );

  const caption = useMemo(() => formatCaption(text, options), [text, options]);
  const { limit, count } = textLimit("instagram");

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Empty lines"
          value={options.spacer}
          options={SPACERS}
          onChange={(spacer) =>
            setOptions((current) => ({ ...current, spacer }))
          }
        />
        <Checkbox
          label="Move hashtags to the end"
          checked={options.moveTags}
          onChange={(event) => {
            const moveTags = event.target.checked;
            setOptions((current) => ({ ...current, moveTags }));
          }}
        />
      </OptionBar>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <ProseInput
            source={source}
            label="Your caption"
            placeholder="Write or paste your caption, with empty lines where you want them…"
            sample={SAMPLE}
          />
          <LimitBar
            label="Length"
            count={countFor(caption, count)}
            limit={limit}
          />
          <LimitBar
            label="Hashtags"
            count={findHashtags(caption).length}
            limit={INSTAGRAM_TAGS.hashtags}
            unit="hashtags"
          />
          <LimitBar
            label="Mentions"
            count={findMentions(caption).length}
            limit={INSTAGRAM_TAGS.mentions}
            unit="mentions"
          />
        </div>
        <div className="space-y-4">
          <PostPreview
            text={caption}
            fold={FOLDS.instagram}
            label="Finished caption (approximate cut)"
          />
          <div className="flex justify-center">
            <CopyButton
              value={caption}
              label="Copy caption"
              variant="primary"
              size="md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstagramCaptionFormatter;
