import { describe, expect, it } from "vitest";

import {
  cuesAt,
  fitTiming,
  readCues,
  retime,
  writeCues,
  writeTranscript,
  type Cue,
  type CueFormat,
} from "./cues";

const CUES: Cue[] = [
  { start: 1.5, end: 4, text: "Hello & <i>welcome</i>\nto 3 < 4" },
  { start: 3661.25, end: 3663.5, text: "नमस्ते" },
];

describe("reading and writing", () => {
  it.each(["srt", "vtt", "ass"] as CueFormat[])(
    "%s keeps times, lines and italics",
    (format) => {
      const read = readCues(writeCues(CUES, format));
      expect(read).toEqual({ format, cues: CUES, issues: [] });
    },
  );

  it("sbv keeps times and lines", () => {
    const read = readCues(writeCues(CUES, "sbv"));
    expect(read?.format).toBe("sbv");
    expect(read?.cues[0]).toEqual({
      start: 1.5,
      end: 4,
      text: "Hello & welcome\nto 3 < 4",
    });
  });

  it("writes the exact form that players expect", () => {
    expect(writeCues(CUES, "srt")).toBe(
      "1\n00:00:01,500 --> 00:00:04,000\nHello & <i>welcome</i>\nto 3 < 4\n\n2\n01:01:01,250 --> 01:01:03,500\nनमस्ते\n",
    );
    expect(writeCues(CUES, "vtt")).toContain(
      "WEBVTT\n\n00:00:01.500 --> 00:00:04.000\nHello &amp; <i>welcome</i>\nto 3 &lt; 4\n",
    );
    expect(writeCues(CUES, "ass")).toContain(
      "Dialogue: 0,0:00:01.50,0:00:04.00,Default,,0,0,0,,Hello & {\\i1}welcome{\\i0}\\Nto 3 < 4\n",
    );
    expect(
      writeCues([{ start: 59.9996, end: 61, text: "x" }], "srt"),
    ).toContain("00:01:00,000 -->");
  });

  it("reads untidy SRT files", () => {
    const read = readCues(
      '\uFEFF1\r\n00:00:01,000-->00:00:02,000\r\n<font color="red">One</font>\r\n\r\nstill one\r\n\r\n2\r\n0:03.5 --> 0:04 \r\n{\\an8}Two\r\n3\r\n00:00:05,000 --> nonsense\r\nThree\r\n4\r\n00:00:07,000 --> 00:00:06,000\r\nFour',
    );
    expect(read?.cues).toEqual([
      { start: 1, end: 2, text: "One\n\nstill one" },
      { start: 3.5, end: 4, text: "Two" },
      { start: 7, end: 6, text: "Four" },
    ]);
    expect(read?.issues).toEqual([
      "Line 11 has a time that can't be read.",
      "1 subtitle ends before it begins.",
    ]);
  });

  it("reads web subtitles with names, notes and positions", () => {
    const read = readCues(
      "WEBVTT - Title\n\nSTYLE\n::cue { color: red }\n\nNOTE nothing\n\nintro\n00:01.000 --> 00:02.000 align:start position:10%\n<v.loud Ann Lee>Hi <c.big>you</c> <00:01.500>there</v>\n\n00:03.000 --> 00:04.000\nA &lt;b&gt; tag",
    );
    expect(read?.cues).toEqual([
      { start: 1, end: 2, text: "Ann Lee: Hi you there" },
      { start: 3, end: 4, text: "A <b> tag" },
    ]);
  });

  it("reads classes and spelled-out characters of web subtitles", () => {
    const read = readCues(
      "WEBVTT\n\n00:01.000 --> 00:02.000\n<i.foreign>Don&#39;t</i> &quot;go&quot; &#x2014; &amp;lt; &unknown;",
    );
    expect(read?.cues[0].text).toBe('<i>Don\'t</i> "go" — &lt; &unknown;');
  });

  it("reads back lyrics that are longer than 100 minutes", () => {
    const cues = [{ start: 6030, end: 6032, text: "Late" }];
    expect(readCues(writeCues(cues, "lrc"))?.cues).toEqual(cues);
  });

  it("reads ASS with its own order of fields and leaves drawings out", () => {
    const read = readCues(
      "[Script Info]\nTitle: x\n[Events]\nFormat: Start, End, Text\nDialogue: 0:00:05.00,0:00:06.00,{\\b1\\pos(1,2)}Later, really\\hso\nComment: 0:00:01.00,0:00:02.00,no\nDialogue: 0:00:01.00,0:00:02.00,First\nDialogue: 0:00:01.00,0:00:02.00,{\\p1}m 0 0 l 1 1",
    );
    expect(read?.cues).toEqual([
      { start: 1, end: 2, text: "First" },
      { start: 5, end: 6, text: "<b>Later, really\u00a0so</b>" },
    ]);
    expect(read?.issues[0]).toMatch(/^1 drawn shape was/);
  });

  it("reads and writes lyrics", () => {
    const read = readCues(
      "[ar:Somebody]\n[offset:500]\n[00:10.50][00:30.50]Again\n[00:12.50]Middle\n[00:14.50]\n",
    );
    expect(read?.cues).toEqual([
      { start: 10, end: 12, text: "Again" },
      { start: 12, end: 14, text: "Middle" },
      { start: 30, end: 35, text: "Again" },
    ]);
    expect(writeCues(read!.cues, "lrc")).toBe(
      "[00:10.00]Again\n[00:12.00]Middle\n[00:14.00]\n[00:30.00]Again\n[00:35.00]\n",
    );
  });

  it("knows what isn't a subtitle file", () => {
    expect(readCues("Dear diary,\ntoday")).toBeUndefined();
    expect(readCues("")).toBeUndefined();
  });

  it("writes a text for reading", () => {
    const cues = [
      { start: 0, end: 1, text: "One\n<i>two</i>" },
      { start: 1.2, end: 2, text: "three." },
      { start: 9, end: 10, text: "Later" },
    ];
    expect(writeTranscript(cues, false)).toBe("One two three.\n\nLater\n");
    expect(writeTranscript(cues, true)).toBe(
      "00:00:00  One two\n00:00:01  three.\n00:00:09  Later\n",
    );
  });
});

describe("timing", () => {
  const cues = [
    { start: 1, end: 2, text: "a" },
    { start: 10, end: 12, text: "b" },
    { start: 100, end: 101, text: "c" },
  ];

  it("moves and drops what would be gone", () => {
    expect(retime(cues, { factor: 1, shift: -2.5 })).toEqual([
      { start: 7.5, end: 9.5, text: "b" },
      { start: 97.5, end: 98.5, text: "c" },
    ]);
    expect(retime(cues, { factor: 1, shift: -1.5 })[0]).toEqual({
      start: 0,
      end: 0.5,
      text: "a",
    });
  });

  it("moves only from a moment on", () => {
    expect(
      retime(cues, { factor: 1, shift: 5 }, 50).map(({ start }) => start),
    ).toEqual([1, 10, 105]);
  });

  it("fits two moments", () => {
    const timing = fitTiming([10, 100], [12, 105.6])!;
    const [, second, third] = retime(cues, timing);
    expect(second.start).toBeCloseTo(12);
    expect(third.start).toBeCloseTo(105.6);
    expect(fitTiming([10, 10], [1, 2])).toBeUndefined();
    expect(fitTiming([10, 20], [5, 1])).toBeUndefined();
  });

  it("finds what is shown", () => {
    expect(cuesAt(cues, 10)).toHaveLength(1);
    expect(cuesAt(cues, 12)).toHaveLength(0);
  });
});
