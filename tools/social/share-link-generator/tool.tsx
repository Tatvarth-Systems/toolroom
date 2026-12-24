"use client";

import { useState } from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { LinkRow, LinkRows } from "../_kit/link-row";
import { makeShareLinks, readAddress, shareHtml, type Share } from "./logic";

const EMPTY: Share = { url: "", text: "", hashtags: "", image: "" };
const EXAMPLE: Share = {
  ...EMPTY,
  url: "https://example.com/recipes/masala-chai",
  text: "The masala chai recipe my grandmother swears by",
};

/** Makes "share this page" links for ten platforms and the HTML for a website. */
const ShareLinkGenerator = () => {
  const [share, setShare] = useState(EXAMPLE);
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const links = makeShareLinks(share);
  const chosen = links.filter(({ id }) => !skipped.has(id));

  /** Prepares the props of one box. */
  const field = (key: keyof Share) => ({
    value: share[key],
    onChange: (value: string) => setShare({ ...share, [key]: value }),
  });

  /** Takes a platform into the HTML or out of it. */
  const toggle = (id: string) =>
    setSkipped((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Page to share"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/page"
          error={readAddress(share.url).error}
          {...field("url")}
        />
        <TextField
          label="Text"
          placeholder="What the post should say"
          hint="People can change it before they post"
          {...field("text")}
        />
        <TextField
          label="Hashtags"
          placeholder="chai, recipe"
          hint="With commas or spaces between them"
          {...field("hashtags")}
        />
        <TextField
          label="Picture address, for Pinterest"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/chai.jpg"
          error={readAddress(share.image).error}
          {...field("image")}
        />
      </div>
      {links.length ? (
        <>
          <LinkRows>
            {links.map(({ id, name, link, fills, source, warning }) => (
              <LinkRow
                key={id}
                name={
                  <Checkbox
                    label={name}
                    checked={!skipped.has(id)}
                    onChange={() => toggle(id)}
                  />
                }
                link={link}
                note={`${fills}${source || id === "email" ? "" : " Not described officially, so test it now and then."}`}
                warning={warning}
              />
            ))}
          </LinkRows>
          <TextOutput
            label="HTML for the ticked platforms"
            value={shareHtml(chosen)}
            placeholder="Tick a platform above"
            filename="share-links.html"
            mono
          />
        </>
      ) : (
        <ResultEmpty>Enter the address of a page</ResultEmpty>
      )}
    </div>
  );
};

export default ShareLinkGenerator;
