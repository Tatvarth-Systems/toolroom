"use client";

import { useState } from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";

import { LinkRow, LinkRows } from "../_kit/link-row";
import {
  channelLink,
  embedCode,
  playlistLink,
  readTime,
  readYoutube,
  shortLink,
  watchLink,
  writeTime,
} from "./logic";

const SWITCHES = [
  ["isPrivate", "Privacy Enhanced Mode"],
  ["captions", "Show captions from the start"],
  ["loop", "Repeat"],
  ["hideControls", "Hide the control bar"],
] as const;

/** Turns any YouTube address into the links and the embed code people need. */
const YoutubeLinkGenerator = () => {
  const [address, setAddress] = useState("");
  /** The last video, to notice when another one is pasted. */
  const [videoId, setVideoId] = useState("");
  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const [title, setTitle] = useState("");
  const [keepList, setKeepList] = useState(false);
  const [switches, setSwitches] = useState({
    isPrivate: true,
    captions: false,
    loop: false,
    hideControls: false,
  });

  const target = readYoutube(address);
  const isVideo = target?.kind === "video";
  const start = readTime(startText) ?? 0;
  const end = readTime(endText) ?? 0;
  const startError =
    startText.trim() && readTime(startText) === undefined
      ? "Write a time such as 2:30"
      : undefined;
  const endError =
    endText.trim() && readTime(endText) === undefined
      ? "Write a time such as 4:00"
      : end && end <= start
        ? "The end has to come after the start"
        : undefined;
  const list = isVideo && keepList ? target.playlist : undefined;
  const embed =
    target && target.kind !== "channel"
      ? embedCode(
          isVideo
            ? { video: target.id, playlist: list }
            : { playlist: target.id },
          {
            ...switches,
            start,
            end: endError ? 0 : end,
            isTall: isVideo && target.isShort,
            title,
          },
        )
      : undefined;

  /** Takes a new address, along with the start time it carries. */
  const changeAddress = (value: string) => {
    setAddress(value);
    const next = readYoutube(value);
    if (next?.kind !== "video") return;
    if (next.id !== videoId) {
      // The times belong to the video before.
      setVideoId(next.id);
      setStartText("");
      setEndText("");
    }
    if (next.start) setStartText(writeTime(next.start));
  };

  return (
    <div className="space-y-6">
      <TextField
        label="YouTube link"
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="Link of a video, Short, playlist or channel, or @name"
        value={address}
        onChange={changeAddress}
        error={
          address.trim() && !target
            ? "This isn't a link to a video, playlist or channel on YouTube"
            : undefined
        }
      />
      {isVideo && (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Start at"
            placeholder="2:30"
            value={startText}
            onChange={setStartText}
            error={startError}
            hint="Minutes and seconds, or seconds alone"
          />
          {target.playlist && (
            <Checkbox
              label="Keep the playlist in the link"
              checked={keepList}
              onChange={(event) => setKeepList(event.target.checked)}
            />
          )}
        </div>
      )}
      {!target && (
        <ResultEmpty>Paste a YouTube link to see what you can make</ResultEmpty>
      )}
      {target && (
        <LinkRows>
          {isVideo && (
            <>
              <LinkRow
                name={
                  start
                    ? `Short link, starts at ${writeTime(start)}`
                    : "Short link"
                }
                link={shortLink(target.id, start, list)}
                note="For messages, posts and QR codes"
              />
              <LinkRow
                name={target.isShort ? "In the normal player" : "Full link"}
                link={watchLink(target.id, start, list)}
                note={
                  target.isShort
                    ? "Opens the Short like any other video, with a timeline"
                    : "Shows that it leads to YouTube"
                }
              />
            </>
          )}
          {target.kind === "playlist" && (
            <LinkRow name="Playlist" link={playlistLink(target.id)} />
          )}
          {target.kind === "channel" && (
            <>
              <LinkRow
                name="Subscribe link"
                link={channelLink(target.path, true)}
                note="Asks signed-in visitors on a computer whether they want to subscribe. YouTube doesn't document this link, and phones may just open the channel."
              />
              <LinkRow
                name="Channel link"
                link={channelLink(target.path, false)}
              />
            </>
          )}
        </LinkRows>
      )}
      {embed && (
        <section
          aria-label="Code for a website"
          className="space-y-4 border-t border-dashed border-border-strong pt-5"
        >
          <h2 className="font-sans text-base font-semibold tracking-normal">
            Show it on a website
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            {SWITCHES.map(([key, label]) => (
              <Checkbox
                key={key}
                label={label}
                checked={switches[key]}
                onChange={(event) =>
                  setSwitches({ ...switches, [key]: event.target.checked })
                }
              />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Title for screen readers"
              placeholder="How we bake sourdough"
              value={title}
              onChange={setTitle}
            />
            {isVideo && (
              <TextField
                label="Stop at"
                placeholder="4:00"
                value={endText}
                onChange={setEndText}
                error={endError}
                hint="Only embedded videos can have an end"
              />
            )}
          </div>
          <pre className="max-h-60 overflow-auto rounded-md bg-surface-muted p-3 text-[13px] leading-5 break-all whitespace-pre-wrap">
            {embed}
          </pre>
          <CopyButton value={embed} label="Copy code" variant="primary" />
        </section>
      )}
    </div>
  );
};

export default YoutubeLinkGenerator;
