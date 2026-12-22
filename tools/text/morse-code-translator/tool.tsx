"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Download, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import { encodeWav, morseSignals, renderSamples, signalLength } from "./audio";
import { fromMorse, looksLikeMorse, MORSE_TABLE, toMorse } from "./logic";

type Direction = "detect" | "encode" | "decode";

const DIRECTIONS = [
  { value: "detect", label: "Detect" },
  { value: "encode", label: "Text to Morse" },
  { value: "decode", label: "Morse to text" },
] as const satisfies readonly { value: Direction; label: string }[];

const TONES = [
  { value: "500", label: "500 Hz" },
  { value: "600", label: "600 Hz" },
  { value: "700", label: "700 Hz" },
  { value: "800", label: "800 Hz" },
];

const SPACING = [
  { value: "standard", label: "Standard" },
  { value: "wide", label: "Wider, for learning" },
];

/** Longest sound the page plays or saves, so a huge paste can't use up memory. */
const MAX_SECONDS = 20 * 60;

/** Sample rate of the downloaded file; plenty for a single tone and keeps files small. */
const FILE_SAMPLE_RATE = 22_050;

/** Formats seconds as m:ss. */
const duration = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

/** Translate text to Morse code and back, and play or download it as sound. */
const MorseCodeTranslator = () => {
  const source = useDataSource();
  const input = useDeferredValue(source.text);
  const [direction, setDirection] = useState<Direction>("detect");
  const [wpm, setWpm] = useState(20);
  const [spacing, setSpacing] = useState("standard");
  const [tone, setTone] = useState("600");
  const [playing, setPlaying] = useState(false);
  const player = useRef<{
    context: AudioContext;
    node: AudioBufferSourceNode;
  } | null>(null);

  const decoding =
    direction === "decode" || (direction === "detect" && looksLikeMorse(input));
  const result = useMemo(() => {
    if (decoding) {
      const decoded = fromMorse(input);
      return { output: decoded.text, morse: input, unknown: decoded.unknown };
    }
    const encoded = toMorse(input);
    return {
      output: encoded.code,
      morse: encoded.code,
      unknown: encoded.unknown,
    };
  }, [decoding, input]);

  const timing = useMemo(
    () => ({
      wpm,
      spacingWpm: spacing === "wide" ? Math.max(5, Math.round(wpm / 2)) : wpm,
    }),
    [wpm, spacing],
  );
  const signals = useMemo(
    () => morseSignals(result.morse, timing),
    [result.morse, timing],
  );
  const seconds = signalLength(signals) / 1000;
  const tooLong = seconds > MAX_SECONDS;

  /** Stops the sound if it is playing. */
  const stop = () => {
    player.current?.node.stop();
  };

  // Stops the sound when the page is left.
  useEffect(() => () => player.current?.node.stop(), []);

  /** Plays the Morse as tones through the device's speakers. */
  const play = () => {
    stop();
    const context = new AudioContext();
    const samples = renderSamples(signals, Number(tone), context.sampleRate);
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.copyToChannel(samples, 0);
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    node.onended = () => {
      void context.close();
      if (player.current?.node === node) player.current = null;
      setPlaying(false);
    };
    player.current = { context, node };
    node.start();
    setPlaying(true);
  };

  /** Saves the Morse as a WAV sound file. */
  const save = () =>
    downloadBlob(
      new Blob(
        [
          encodeWav(
            renderSamples(signals, Number(tone), FILE_SAMPLE_RATE),
            FILE_SAMPLE_RATE,
          ),
        ],
        {
          type: "audio/wav",
        },
      ),
      "morse-code.wav",
    );

  const unknown = result.unknown.slice(0, 8).join(" ");
  const summary = decoding
    ? `Read as Morse: ${plural(result.output.replace(/\s/g, "").length, "character")}${
        result.unknown.length
          ? `. Codes not recognised (shown as �): ${unknown}`
          : ""
      }`
    : `Written in Morse: ${plural(result.morse.split(/\s+/).filter((code) => /^[.-]+$/.test(code)).length, "character")}${
        result.unknown.length ? `. No Morse code for: ${unknown}` : ""
      }`;

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <SegmentedControl
            label="Direction"
            options={DIRECTIONS}
            value={direction}
            onChange={setDirection}
          />
          <WholeNumberInput
            label="Speed (wpm)"
            value={wpm}
            min={5}
            max={50}
            onChange={setWpm}
          />
          <InlineSelect
            label="Gaps"
            value={spacing}
            options={SPACING}
            onChange={setSpacing}
          />
          <InlineSelect
            label="Tone"
            value={tone}
            options={TONES}
            onChange={setTone}
          />
        </>
      }
      input={{
        label: decoding ? "Morse code" : "Text",
        placeholder:
          "Type text to turn into Morse, or paste dots and dashes such as ... --- ... to read them…",
        sample: "SOS. Meet at gate 4 at 6:30 pm",
      }}
      output={{
        label: decoding ? "Text" : "Morse code",
        value: result.output,
        placeholder: "The translation appears here",
        filename: decoding ? "morse-decoded.txt" : "morse-code.txt",
      }}
      summary={summary}
    >
      <div className="flex flex-wrap items-center gap-2">
        {playing ? (
          <Button onClick={stop}>
            <Square aria-hidden="true" />
            Stop
          </Button>
        ) : (
          <Button onClick={play} disabled={!signals.length || tooLong}>
            <Play aria-hidden="true" />
            Play sound
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={save}
          disabled={!signals.length || tooLong}
        >
          <Download aria-hidden="true" />
          Download .wav
        </Button>
        {signals.length > 0 && (
          <span className="text-sm text-muted">
            {tooLong
              ? "Too long to play here: keep it under 20 minutes"
              : `${duration(seconds)} at ${wpm} wpm`}
          </span>
        )}
      </div>

      <details className="rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">
          Morse code chart
        </summary>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-sm sm:grid-cols-3 lg:grid-cols-5">
          {MORSE_TABLE.map(([letter, code]) => (
            <div
              key={letter}
              className="flex justify-between gap-3 border-b border-border/60 py-0.5"
            >
              <dt className="font-semibold">{letter}</dt>
              <dd className="text-muted">{code}</dd>
            </div>
          ))}
        </dl>
      </details>
    </TextTool>
  );
};

export default MorseCodeTranslator;
