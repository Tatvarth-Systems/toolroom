"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { ProseInput } from "../_kit/prose-input";
import {
  chunkText,
  onDeviceVoices,
  suggestLanguage,
  voiceLanguages,
  wordAt,
  type Chunk,
} from "./logic";
import { useVoices } from "./voices";

type Status = "idle" | "speaking" | "paused";

const RATES = ["0.5", "0.75", "0.9", "1", "1.25", "1.5", "1.75", "2"].map(
  (value) => ({
    value,
    label: `${value}×`,
  }),
);

const PITCHES = [
  { value: "0.7", label: "Lower" },
  { value: "1", label: "Normal" },
  { value: "1.3", label: "Higher" },
];

/** How long to wait for voices before saying there are none; some browsers load them a moment after the page. */
const VOICE_WAIT_MS = 2000;

const SAMPLE =
  "Welcome to ToolRoom. This voice runs on your own device, so the text you paste here is never sent anywhere. " +
  "नमस्ते! अगर आपके डिवाइस पर हिंदी आवाज़ है, तो यह वाक्य हिंदी में पढ़ा जाएगा।";

/** Highlights the part being read aloud: the sentence, and the word when the voice reports it. */
const ReadAlong = ({
  text,
  chunk,
  word,
}: {
  text: string;
  chunk: Chunk;
  word: number | null;
}) => {
  const end = chunk.start + chunk.text.length;
  const spoken =
    word !== null && word >= chunk.start && word < end
      ? wordAt(text, word)
      : null;
  return (
    <div
      aria-label="Being read"
      className="max-h-72 overflow-y-auto rounded-lg border border-border bg-surface p-4 text-base leading-relaxed whitespace-pre-wrap"
    >
      {text.slice(0, chunk.start)}
      <mark className="rounded bg-accent/15 text-foreground">
        {spoken ? (
          <>
            {text.slice(chunk.start, spoken.start)}
            <span className="rounded bg-accent/40">
              {text.slice(spoken.start, spoken.end)}
            </span>
            {text.slice(spoken.end, end)}
          </>
        ) : (
          text.slice(chunk.start, end)
        )}
      </mark>
      {text.slice(end)}
    </div>
  );
};

/** Read text aloud with the voices built into the visitor's device; online voices are never used. */
const TextToSpeech = () => {
  const source = useDataSource();
  const text = source.text;
  const allVoices = useVoices();
  const [waited, setWaited] = useState(false);
  const [lang, setLang] = useState("");
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState("1");
  const [pitch, setPitch] = useState("1");
  const [status, setStatus] = useState<Status>("idle");
  const [reading, setReading] = useState<{
    text: string;
    chunks: Chunk[];
  } | null>(null);
  const [current, setCurrent] = useState(0);
  const [word, setWord] = useState<number | null>(null);
  const run = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), VOICE_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Stops reading when the visitor leaves the page.
  useEffect(
    () => () => {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
    },
    [],
  );

  const voices = useMemo(() => onDeviceVoices(allVoices ?? []), [allVoices]);
  const languages = useMemo(() => voiceLanguages(voices), [voices]);
  const browserLanguages = allVoices ? navigator.languages : [];
  const chosenLang =
    (languages.some((item) => item.lang === lang) && lang) ||
    suggestLanguage(
      text,
      languages.map((item) => item.lang),
      browserLanguages,
    ) ||
    "";
  const langVoices = voices.filter(
    (voice) => voice.lang.replace("_", "-") === chosenLang,
  );
  const voice =
    langVoices.find((item) => item.voiceURI === voiceURI) ??
    langVoices.find((item) => item.default) ??
    langVoices[0];
  const onlineCount = (allVoices?.length ?? 0) - voices.length;

  /** Stops reading and clears the browser's queue. */
  const stop = () => {
    run.current++;
    speechSynthesis.cancel();
    setStatus("idle");
    setReading(null);
    setWord(null);
  };

  /** Reads sentences one at a time from the given one, each starting when the last ends. */
  const speakFrom = (chunks: readonly Chunk[], index: number, id: number) => {
    if (!voice || run.current !== id) return;
    if (index >= chunks.length) {
      stop();
      return;
    }
    const chunk = chunks[index];
    const utterance = new SpeechSynthesisUtterance(chunk.text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = Number(rate);
    utterance.pitch = Number(pitch);
    utterance.onboundary = (event) => {
      if (run.current === id && event.name === "word")
        setWord(chunk.start + event.charIndex);
    };
    utterance.onend = () => speakFrom(chunks, index + 1, id);
    utterance.onerror = (event) => {
      if (
        run.current === id &&
        event.error !== "interrupted" &&
        event.error !== "canceled"
      )
        stop();
    };
    setCurrent(index);
    setWord(null);
    speechSynthesis.speak(utterance);
  };

  /** Starts reading from a sentence, with the voice and settings chosen now. */
  const start = (chunks: readonly Chunk[], index: number) => {
    speechSynthesis.cancel();
    const id = ++run.current;
    setStatus("speaking");
    speakFrom(chunks, index, id);
  };

  /** Reads the whole text aloud from the beginning. */
  const speak = () => {
    const chunks = chunkText(text);
    setReading({ text, chunks });
    start(chunks, 0);
  };

  /** Pauses after cancelling the current sentence, or reads on from the start of that sentence. */
  const togglePause = () => {
    if (!reading) return;
    if (status === "paused") start(reading.chunks, current);
    else {
      // The browser's own pause is unreliable and can stall the rest of the text, so stop and restart instead.
      run.current++;
      speechSynthesis.cancel();
      setStatus("paused");
      setWord(null);
    }
  };

  const loading =
    allVoices === undefined ||
    (allVoices !== null && !allVoices.length && !waited);
  const notice =
    allVoices === null
      ? "This browser can't read text aloud. Try a recent Chrome, Edge, Safari or Firefox."
      : !loading && !voices.length
        ? "No voices on this device. Online voices are not used here, because they send your text to the voice provider. Add a voice in your device's speech settings, then reload."
        : undefined;
  const chunk = reading?.chunks[current];

  return (
    <div className="space-y-4">
      <OptionBar>
        {languages.length > 0 && (
          <>
            <InlineSelect
              label="Language"
              value={chosenLang}
              options={languages.map((item) => ({
                value: item.lang,
                label: item.label,
              }))}
              onChange={(value) => {
                setLang(value);
                setVoiceURI("");
              }}
            />
            <InlineSelect
              label="Voice"
              value={voice?.voiceURI ?? ""}
              options={langVoices.map((item) => ({
                value: item.voiceURI,
                label: item.name,
              }))}
              onChange={setVoiceURI}
            />
            <InlineSelect
              label="Speed"
              value={rate}
              options={RATES}
              onChange={setRate}
            />
            <InlineSelect
              label="Pitch"
              value={pitch}
              options={PITCHES}
              onChange={setPitch}
            />
          </>
        )}
        {loading && (
          <span className="text-sm text-muted">
            Loading the voices on this device…
          </span>
        )}
      </OptionBar>

      {reading && chunk ? (
        <ReadAlong text={reading.text} chunk={chunk} word={word} />
      ) : (
        <ProseInput
          source={source}
          label="Text to read aloud"
          placeholder="Type or paste text, or open a .txt file, then press Read aloud…"
          sample={SAMPLE}
          boxClassName="min-h-64"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        {status === "idle" ? (
          <Button onClick={speak} disabled={!voice || !text.trim()}>
            <Play aria-hidden="true" />
            Read aloud
          </Button>
        ) : (
          <>
            <Button onClick={togglePause}>
              {status === "paused" ? (
                <Play aria-hidden="true" />
              ) : (
                <Pause aria-hidden="true" />
              )}
              {status === "paused" ? "Resume" : "Pause"}
            </Button>
            <Button variant="secondary" onClick={stop}>
              <Square aria-hidden="true" />
              Stop
            </Button>
          </>
        )}
        {reading && (
          <span className="text-sm text-muted">
            Sentence {current + 1} of {reading.chunks.length}
          </span>
        )}
      </div>

      <StatusLine
        error={notice}
        success={
          voices.length > 0
            ? `${voices.length} on-device voice${voices.length === 1 ? "" : "s"} in ${languages.length} language${
                languages.length === 1 ? "" : "s"
              }${onlineCount > 0 ? `. ${onlineCount} online voice${onlineCount === 1 ? " is" : "s are"} hidden, so your text stays on this device` : ""}`
            : undefined
        }
      />
    </div>
  );
};

export default TextToSpeech;
