"use client";

import { useState } from "react";

import { TextField } from "@/components/ui/text-field";
import { centerCrop, wholeOf, type Size } from "@/tools/image/_kit/size-plan";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { sizesOf } from "../_kit/image-sizes";
import { Maker } from "../_maker/maker";
import { PartView } from "../_maker/part-view";
import { domainOf, NO_TAGS, writeTags } from "../open-graph-preview/logic";
import { TEMPLATES } from "./templates";

const SIZES = sizesOf("facebook-link").map((size) => ({
  ...size,
  id: "og-image",
  note: undefined,
}));

/** Shows the picture in shared links and writes the tags that go with it. */
const LinkPreview = ({
  picture,
  size,
}: {
  picture: ImageBitmap;
  size: Size;
}) => {
  const [title, setTitle] = useState("Title of your page");
  const [url, setUrl] = useState("https://example.com/page");
  const [image, setImage] = useState("https://example.com/og-image.jpg");
  const [alt, setAlt] = useState("");
  const domain = domainOf(url) || "Your website";
  const tags = writeTags(
    {
      ...NO_TAGS,
      title,
      url,
      image,
      imageAlt: alt,
      card: "summary_large_image",
    },
    size,
  );
  return (
    <section aria-label="Shared link" className="space-y-4">
      <p className="text-sm font-medium">When somebody shares the link</p>
      <div className="flex flex-wrap items-start gap-5">
        <figure className="max-w-full space-y-1.5">
          <div className="w-80 max-w-full overflow-hidden rounded-lg border border-border">
            <PartView
              picture={picture}
              size={size}
              part={wholeOf(size)}
              width={320}
              label="Large preview"
              className="block"
            />
            <div className="bg-surface-muted px-3 py-2">
              <p className="truncate text-xs text-muted">{domain}</p>
              <p className="truncate text-sm font-medium">{title}</p>
            </div>
          </div>
          <figcaption className="text-xs text-muted">
            Large, in feeds
          </figcaption>
        </figure>
        <figure className="max-w-full space-y-1.5">
          <div className="flex w-80 max-w-full items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface-muted">
            <PartView
              picture={picture}
              size={size}
              part={centerCrop(size, 1)}
              width={80}
              label="Small preview"
              className="block shrink-0"
            />
            <div className="min-w-0 pr-3">
              <p className="truncate text-sm font-medium">{title}</p>
              <p className="truncate text-xs text-muted">{domain}</p>
            </div>
          </div>
          <figcaption className="text-xs text-muted">
            Small, as some chats show it
          </figcaption>
        </figure>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Title of the page"
          value={title}
          onChange={setTitle}
        />
        <TextField
          label="What the picture shows"
          value={alt}
          onChange={setAlt}
        />
        <TextField
          label="Address of the page"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={url}
          onChange={setUrl}
        />
        <TextField
          label="Address of the picture, once it is online"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={image}
          onChange={setImage}
        />
      </div>
      <TextOutput
        label="Tags for the head of your page"
        value={tags}
        placeholder="Fill in the boxes above."
        filename="og-tags.html"
        mono
      />
    </section>
  );
};

/** OG Image Maker: makes the picture of a shared link, with previews and tags. */
const OgImageMaker = () => (
  <Maker sizes={SIZES} templates={TEMPLATES} Preview={LinkPreview} />
);

export default OgImageMaker;
