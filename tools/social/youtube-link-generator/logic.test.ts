import { describe, expect, it } from "vitest";

import {
  channelLink,
  embedCode,
  readTime,
  readYoutube,
  shortLink,
  watchLink,
  writeTime,
  type EmbedOptions,
} from "./logic";

const ID = "M7lc1UVf-VE";
const LIST = "PLabcdefghijklmnop";
const PLAIN: EmbedOptions = {
  start: 0,
  end: 0,
  isPrivate: true,
  captions: false,
  loop: false,
  hideControls: false,
  isTall: false,
  title: "",
};

describe("readYoutube", () => {
  it.each([
    ID,
    `https://www.youtube.com/watch?v=${ID}&si=abc`,
    `youtube.com/watch?app=desktop&v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://m.youtube.com/live/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
  ])("finds the video in %s", (text) => {
    expect(readYoutube(text)).toMatchObject({ kind: "video", id: ID });
  });

  it("reads start time, playlist and Shorts", () => {
    expect(readYoutube(`https://youtu.be/${ID}?t=1m5s&list=${LIST}`)).toEqual({
      kind: "video",
      id: ID,
      playlist: LIST,
      start: 65,
      isShort: false,
    });
    expect(readYoutube(`https://youtube.com/shorts/${ID}`)).toMatchObject({
      isShort: true,
    });
  });

  it("finds playlists and channels", () => {
    expect(readYoutube(`https://youtube.com/playlist?list=${LIST}`)).toEqual({
      kind: "playlist",
      id: LIST,
    });
    for (const text of ["@YouTube", "https://www.youtube.com/@YouTube/videos"])
      expect(readYoutube(text)).toEqual({ kind: "channel", path: "@YouTube" });
    expect(readYoutube("youtube.com/channel/UC123/about")).toEqual({
      kind: "channel",
      path: "channel/UC123",
    });
  });

  it("refuses other links", () => {
    for (const text of [
      "",
      "hello",
      `https://evil.example/watch?v=${ID}`,
      "https://www.youtube.com/",
      "https://www.youtube.com/watch?v=short",
      "https://youtube.com.evil.example/watch?v=" + ID,
    ])
      expect(readYoutube(text), text).toBeUndefined();
  });
});

describe("embed addresses without a video", () => {
  it("reads a playlist and a live channel", () => {
    expect(
      readYoutube(`https://www.youtube.com/embed/videoseries?list=${LIST}`),
    ).toEqual({ kind: "playlist", id: LIST });
    const channel = `UC${"a".repeat(22)}`;
    expect(
      readYoutube(
        `https://www.youtube.com/embed/live_stream?channel=${channel}`,
      ),
    ).toEqual({ kind: "channel", path: `channel/${channel}` });
  });
});

describe("times", () => {
  it("reads and writes them", () => {
    expect(readTime("2:30")).toBe(150);
    expect(readTime("1:02:03")).toBe(3723);
    expect(readTime("90")).toBe(90);
    expect(readTime("1h2m3s")).toBe(3723);
    expect(readTime("2:75")).toBeUndefined();
    expect(readTime("soon")).toBeUndefined();
    expect(readTime("")).toBeUndefined();
    expect(writeTime(150)).toBe("2:30");
    expect(writeTime(3723)).toBe("1:02:03");
  });
});

describe("links", () => {
  it("writes them", () => {
    expect(shortLink(ID)).toBe(`https://youtu.be/${ID}`);
    expect(shortLink(ID, 150)).toBe(`https://youtu.be/${ID}?t=150`);
    expect(watchLink(ID, 150, LIST)).toBe(
      `https://www.youtube.com/watch?v=${ID}&list=${LIST}&t=150s`,
    );
    expect(channelLink("@YouTube", true)).toBe(
      "https://www.youtube.com/@YouTube?sub_confirmation=1",
    );
  });
});

describe("embedCode", () => {
  it("writes the chosen options", () => {
    const code = embedCode(
      { video: ID },
      {
        ...PLAIN,
        start: 5,
        end: 9,
        loop: true,
        hideControls: true,
        title: '"A" & <b>',
      },
    );
    expect(code).toContain(
      `https://www.youtube-nocookie.com/embed/${ID}?start=5&amp;end=9&amp;loop=1&amp;playlist=${ID}&amp;controls=0"`,
    );
    expect(code).toContain('title="&quot;A&quot; &amp; &lt;b&gt;"');
  });

  it("shows playlists", () => {
    expect(
      embedCode({ playlist: LIST }, { ...PLAIN, isPrivate: false }),
    ).toContain(
      `https://www.youtube.com/embed?listType=playlist&amp;list=${LIST}"`,
    );
  });
});
