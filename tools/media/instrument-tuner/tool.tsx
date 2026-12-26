"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { readDecimal } from "@/tools/image/_kit/whole-number";
import { useAwake } from "@/tools/time/_kit/use-page";

import { DeviceSelect } from "../_kit/device-select";
import { openMicrophone } from "../_kit/devices";
import { nameNote, noteToHertz } from "../_kit/pitch";
import { useDevice, useDeviceList } from "../_kit/use-device";
import { useTonePlayer } from "../_kit/use-tone-player";
import { CLOSE, findTarget, INSTRUMENTS, type Instrument } from "./logic";
import { usePitch } from "./use-pitch";

/** Length of the example tone in seconds. */
const EXAMPLE = 2.5;

/** Instrument Tuner: hears a note and shows how far off it is. */
const InstrumentTuner = () => {
  const { stream, problem, isAsking, open, close } = useDevice("microphone");
  const microphones = useDeviceList("audioinput", stream);
  const [microphone, setMicrophone] = useState("");
  const [instrument, setInstrument] = useState<Instrument>("guitar");
  const [typed, setTyped] = useState("440");
  const [sounding, setSounding] = useState<number>();
  const player = useTonePlayer();
  const isDeaf = useRef(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(quiet.current), []);
  const pitch = usePitch(stream, isDeaf);
  useAwake(Boolean(stream));

  const reference = readDecimal(typed, 400, 480);
  const a4 = reference.value ?? 440;
  const strings: readonly number[] =
    INSTRUMENTS.find(({ value }) => value === instrument)?.strings ?? [];
  const target = pitch ? findTarget(pitch, a4, strings) : undefined;
  const isClose = target && Math.abs(target.cents) <= CLOSE;

  /** Opens a microphone without any clean-up, because that would take notes for noise. */
  const start = (id: string) => {
    setMicrophone(id);
    void open(() => openMicrophone(id, false));
  };
  /** Plays a string as it should sound. The microphone looks away meanwhile. */
  const example = (note: number) => {
    const hertz = noteToHertz(note, a4);
    clearTimeout(quiet.current);
    isDeaf.current = true;
    setSounding(note);
    player().play(
      {
        shape: "triangle",
        from: hertz,
        to: hertz,
        seconds: EXAMPLE,
        volume: 0.4,
        side: "both",
      },
      () => {
        setSounding(undefined);
        quiet.current = setTimeout(() => {
          isDeaf.current = false;
        }, 300);
      },
    );
  };
  /** Says what to do. */
  const advise = () => {
    if (!stream) return "Turn on the microphone, then play one string.";
    if (!target) return "Play one string and let it ring.";
    if (isClose) return "In tune";
    return target.cents < 0
      ? "Too low: tighten the string"
      : "Too high: loosen the string";
  };

  return (
    <div className="space-y-6">
      <OptionBar>
        <InlineSelect
          label="Instrument"
          value={instrument}
          options={INSTRUMENTS}
          onChange={setInstrument}
        />
        {stream && (
          <DeviceSelect
            label="Microphone"
            list={microphones}
            value={microphone}
            onChange={start}
          />
        )}
      </OptionBar>
      <div className="space-y-4 rounded-lg border border-border p-4 text-center">
        <p
          className={cn(
            "text-7xl font-bold",
            isClose ? "text-success" : !target && "text-muted",
          )}
        >
          {target ? nameNote(target.note) : "–"}
        </p>
        <div
          aria-hidden="true"
          className="relative mx-auto h-10 max-w-md rounded-md bg-surface-muted"
        >
          <div className="absolute inset-y-0 left-1/2 w-[10%] -translate-x-1/2 bg-success/25" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-border-strong" />
          {target && (
            <div
              className={cn(
                "absolute inset-y-0 w-1 -translate-x-1/2 rounded-full transition-[left] duration-100",
                isClose ? "bg-success" : "bg-accent",
              )}
              style={{
                left: `${50 + Math.max(-49, Math.min(49, target.cents))}%`,
              }}
            />
          )}
        </div>
        <p className={cn("text-lg font-medium", isClose && "text-success")}>
          {advise()}
        </p>
        <p className="min-h-5 text-sm text-muted tabular-nums">
          {pitch &&
            target &&
            `${pitch.toFixed(1)} Hz, should be ${noteToHertz(target.note, a4).toFixed(1)} Hz (${target.cents > 0 ? "+" : ""}${target.cents} cents)`}
        </p>
        <Button
          size="lg"
          variant={stream ? "secondary" : "primary"}
          disabled={isAsking}
          onClick={() => (stream ? close() : start(microphone))}
        >
          {stream ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
          {stream
            ? "Turn microphone off"
            : isAsking
              ? "Allow the microphone…"
              : "Turn on microphone"}
        </Button>
      </div>
      {problem && <StatusLine error={problem} />}
      {strings.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Hear a string</p>
          <div className="flex flex-wrap gap-2">
            {strings.map((note, index) => (
              <Button
                key={index}
                variant="secondary"
                aria-label={`Play ${nameNote(note)}`}
                className={cn(
                  (sounding === note || target?.note === note) &&
                    "border-accent text-accent",
                )}
                onClick={() => example(note)}
              >
                <Volume2 aria-hidden="true" />
                {nameNote(note)}
              </Button>
            ))}
          </div>
        </div>
      )}
      <NumberField
        label="Pitch of A4"
        suffix="Hz"
        className="max-w-48"
        value={typed}
        error={reference.error}
        hint="440 is usual. Change it only to match others."
        onChange={setTyped}
      />
    </div>
  );
};

export default InstrumentTuner;
