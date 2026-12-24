"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useDataSource } from "@/tools/data/_table/data-input";
import { plural } from "@/tools/text/_kit/format";
import { MarkedText } from "@/tools/text/_kit/marked-text";
import { ProseInput } from "@/tools/text/_kit/prose-input";

import { cutAt } from "../_kit/count";
import { LimitBar } from "../_kit/limit-bar";
import { FOLDS, INSTAGRAM_TAGS } from "../_kit/platforms";
import { PostPreview } from "../_kit/post-preview";
import { checkAll, countTags, type Kind } from "./logic";

const KINDS = [
  { value: "posts", label: "Posts" },
  { value: "titles", label: "Titles" },
  { value: "bios", label: "Bios" },
] as const satisfies readonly { value: Kind; label: string }[];

const PREVIEWS = [
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
] as const;

const SAMPLE = `Our Diwali box is back 🪔

Twelve sweets, made the same morning and packed without plastic. We deliver in Pune, Mumbai and Nashik, and orders close on Friday at 6 pm.

Order here: https://shop.example/diwali-box?utm_source=social&utm_campaign=diwali

#DiwaliSweets #PuneFood #MadeInIndia`;

/** Counts one text against the limits of all platforms, each by its own rules. */
const SocialPostCharacterCounter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [kind, setKind] = useState<Kind>("posts");
  const [preview, setPreview] =
    useState<(typeof PREVIEWS)[number]["value"]>("instagram");

  const checks = useMemo(() => checkAll(text, kind), [text, kind]);
  const tags = useMemo(() => countTags(text), [text]);
  // The tightest platform shows what has to go first.
  const tightest = checks
    .filter(({ over }) => over > 0)
    .sort((a, b) => a.limit - b.limit)[0];
  const cut = useMemo(
    () => tightest && cutAt(text, tightest.limit, tightest.count),
    [text, tightest],
  );
  const tooManyTags = tags.hashtags > INSTAGRAM_TAGS.hashtags;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="space-y-4">
        <ProseInput
          source={source}
          label="Your text"
          placeholder="Write or paste a post, a title or a bio…"
          sample={SAMPLE}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span>{plural(tags.hashtags, "hashtag")}</span>
          <span>{plural(tags.mentions, "mention")}</span>
          <CopyButton
            value={source.text}
            label="Copy text"
            className="ml-auto"
          />
        </div>
        {kind === "posts" && tooManyTags && (
          <p
            role="status"
            className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm"
          >
            Instagram takes up to {INSTAGRAM_TAGS.hashtags} hashtags on a post.
            This one has {tags.hashtags}.
          </p>
        )}
        {cut && tightest && (
          <div className="space-y-2">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
              Where {tightest.platform} ({tightest.part.toLowerCase()}) stops
            </h2>
            <MarkedText
              label={`Text with the part past the limit of ${tightest.platform} marked`}
              parts={[
                { text: cut.fits },
                {
                  text: cut.rest,
                  tone: "danger",
                  title: `Past the limit of ${tightest.platform}`,
                },
              ]}
            />
          </div>
        )}
        {kind === "posts" && (
          <div className="space-y-3">
            <SegmentedControl
              label="Preview for"
              options={PREVIEWS}
              value={preview}
              onChange={setPreview}
            />
            <PostPreview
              key={preview}
              text={text}
              fold={FOLDS[preview]}
              label="What people see first (approximate)"
            />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <SegmentedControl
          label="What you are writing"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        <ul className="space-y-4">
          {checks.map((check) => (
            <li key={check.id}>
              <LimitBar
                label={`${check.platform} ${check.part.toLowerCase()}`}
                count={check.used}
                limit={check.limit}
                note={
                  check.basis === "reported"
                    ? "Widely reported, not published by the platform"
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SocialPostCharacterCounter;
