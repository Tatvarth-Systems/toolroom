"use client";

import { ExternalLink } from "@/components/ui/external-link";
import { InlineSelect } from "@/tools/data/_table/controls";

import {
  AUDIO_FORMATS,
  audioFormat,
  BITRATES,
  type AudioKind,
} from "./audio-formats";
import type { SoundSettings } from "./write-sound";

export const FIRST_SOUND: SoundSettings = { kind: "mp3", kbps: 192, bits: 16 };

const KINDS = AUDIO_FORMATS.map(({ id, name }) => ({ value: id, label: name }));

/** What a bit rate is good for. */
const RATE_NOTES: Record<number, string> = {
  320: "best",
  192: "good for music",
  128: "small",
  64: "speech",
};

const RATES = BITRATES.map((kbps) => ({
  value: String(kbps),
  label: `${kbps} kbps${RATE_NOTES[kbps] ? `, ${RATE_NOTES[kbps]}` : ""}`,
}));

const BITS = [
  { value: "16", label: "16 bit, usual" },
  { value: "24", label: "24 bit, for editing" },
] as const;

const SAMPLE_RATES = [
  { value: "", label: "Like the original" },
  { value: "48000", label: "48 kHz" },
  { value: "44100", label: "44.1 kHz" },
  { value: "22050", label: "22.05 kHz" },
  { value: "16000", label: "16 kHz" },
] as const;

const CHANNELS = [
  { value: "", label: "Like the original" },
  { value: "2", label: "Stereo" },
  { value: "1", label: "Mono" },
] as const;

/** The choices for a new audio file. `full` adds the ones that only few people need. */
export const SoundOptions = ({
  value,
  onChange,
  full = false,
}: {
  value: SoundSettings;
  onChange: (value: SoundSettings) => void;
  full?: boolean;
}) => {
  const { lossy } = audioFormat(value.kind);
  return (
    <>
      <InlineSelect
        label="Format"
        value={value.kind}
        options={KINDS}
        onChange={(kind: AudioKind) =>
          // Rates that a format can't hold would be changed silently, so the choice starts anew.
          onChange({ ...value, kind, sampleRate: undefined })
        }
      />
      {lossy ? (
        <InlineSelect
          label="Quality"
          value={String(value.kbps)}
          options={RATES}
          onChange={(kbps) => onChange({ ...value, kbps: Number(kbps) })}
        />
      ) : (
        <InlineSelect
          label="Depth"
          value={value.bits === 24 ? "24" : "16"}
          options={BITS}
          onChange={(bits) =>
            onChange({ ...value, bits: bits === "24" ? 24 : 16 })
          }
        />
      )}
      {full && (
        <>
          {value.kind !== "opus" && (
            <InlineSelect
              label="Sample rate"
              value={
                value.sampleRate ? (String(value.sampleRate) as "48000") : ""
              }
              options={
                value.kind === "m4a" ? SAMPLE_RATES.slice(0, 3) : SAMPLE_RATES
              }
              onChange={(rate) =>
                onChange({ ...value, sampleRate: Number(rate) || undefined })
              }
            />
          )}
          <InlineSelect
            label="Channels"
            value={value.channels ? (String(value.channels) as "1" | "2") : ""}
            options={CHANNELS}
            onChange={(channels) =>
              onChange({
                ...value,
                channels:
                  channels === "1" ? 1 : channels === "2" ? 2 : undefined,
              })
            }
          />
        </>
      )}
    </>
  );
};

/** Names the MP3 encoder, as its license asks. */
export const LameCredit = () => (
  <>
    {" "}
    Written with the{" "}
    <ExternalLink href="https://lame.sourceforge.io">LAME</ExternalLink>{" "}
    encoder.
  </>
);

/** One line that helps to choose the format. */
export const SoundHint = ({ kind }: { kind: AudioKind }) => (
  <p className="text-xs text-muted">
    {audioFormat(kind).hint}
    {kind === "mp3" && <LameCredit />}
  </p>
);
