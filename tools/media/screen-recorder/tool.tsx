"use client";

import { useRef, useState } from "react";
import { Monitor, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useHydrated } from "@/lib/use-hydrated";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";

import { DeviceSelect } from "../_kit/device-select";
import { openMicrophone } from "../_kit/devices";
import { LevelMeter } from "../_kit/level-meter";
import { RecordedVideo } from "../_kit/recorded-video";
import { nameByTime, recordableKinds, type Recording } from "../_kit/recorder";
import { RecorderBar } from "../_kit/recorder-bar";
import { StreamView } from "../_kit/stream-view";
import { useCountIn } from "../_kit/use-count-in";
import { useDevice, useDeviceList } from "../_kit/use-device";
import { useRecorder } from "../_kit/use-recorder";
import { useWarmUp } from "../_kit/use-warm-up";
import { CameraBubble } from "./camera-bubble";
import { mixSound } from "./mix-sound";

const RATES = [
  { value: "30", label: "30, enough for most" },
  { value: "60", label: "60, for games" },
] as const;

/** Settings that Chrome and Edge know, but the type list doesn't. */
type ScreenOptions = DisplayMediaStreamOptions & {
  systemAudio?: "include" | "exclude";
  surfaceSwitching?: "include" | "exclude";
};

/** Everything around a recording: what to record, and with which sound. */
const Recorder = () => {
  useWarmUp();
  const screen = useDevice("screen");
  const microphone = useDevice("microphone");
  const microphones = useDeviceList("audioinput", microphone.stream);
  const [microphoneId, setMicrophoneId] = useState("");
  const [hasSound, setHasSound] = useState(true);
  const [hasVoice, setHasVoice] = useState(false);
  const [isCounting, setIsCounting] = useState(true);
  const [frames, setFrames] = useState<(typeof RATES)[number]["value"]>("30");
  const [kinds] = useState(recordableKinds);
  const [kind, setKind] = useState(kinds[0]?.value ?? "webm");
  const [recording, setRecording] = useState<Recording>();
  const countIn = useCountIn();
  const mixed = useRef<ReturnType<typeof mixSound>>(undefined);
  const view = useRef<HTMLVideoElement>(null);

  /** Turns everything off. */
  const release = () => {
    screen.close();
    microphone.close();
    mixed.current?.close();
    mixed.current = undefined;
  };
  const recorder = useRecorder((made) => {
    release();
    setRecording(made);
  });

  /** Asks what to record, then records it. */
  const record = async () => {
    setRecording(undefined);
    const options: ScreenOptions = {
      video: { frameRate: { ideal: Number(frames) } },
      audio: hasSound && {
        noiseSuppression: false,
        echoCancellation: false,
        autoGainControl: false,
      },
      systemAudio: hasSound ? "include" : "exclude",
      surfaceSwitching: "include",
    };
    const picture = await screen.open(() =>
      navigator.mediaDevices.getDisplayMedia(options),
    );
    if (!picture) return;
    const voice = hasVoice
      ? await microphone.open(() => openMicrophone(microphoneId, true))
      : undefined;
    if (hasVoice && !voice) return screen.close();
    countIn.count(isCounting ? 3 : 0, () => {
      const [track] = picture.getVideoTracks();
      // Sharing may have been stopped while it was counting.
      if (track.readyState === "ended") return release();
      mixed.current = mixSound([picture, ...(voice ? [voice] : [])]);
      recorder.start(
        new MediaStream([track, ...mixed.current.tracks]),
        nameByTime("screen", new Date()),
        kind,
      );
    });
  };

  const isIdle = recorder.state === "idle";
  const isWaiting = isIdle && countIn.left > 0 && screen.stream;
  const isMuteScreen =
    hasSound && screen.stream && !screen.stream.getAudioTracks().length;
  return (
    <div className="space-y-5">
      {isIdle && !isWaiting && (
        <>
          <OptionBar>
            <Checkbox
              label="Computer sound"
              checked={hasSound}
              onChange={(event) => setHasSound(event.target.checked)}
            />
            <Checkbox
              label="My microphone"
              checked={hasVoice}
              onChange={(event) => setHasVoice(event.target.checked)}
            />
            <Checkbox
              label="Count to 3 first"
              checked={isCounting}
              onChange={(event) => setIsCounting(event.target.checked)}
            />
            {hasVoice && (
              <DeviceSelect
                label="Microphone"
                list={microphones}
                value={microphoneId}
                onChange={setMicrophoneId}
              />
            )}
            <InlineSelect
              label="Frames a second"
              value={frames}
              options={RATES}
              onChange={setFrames}
            />
            {kinds.length > 1 && (
              <InlineSelect
                label="Format"
                value={kind}
                options={kinds}
                onChange={setKind}
              />
            )}
          </OptionBar>
          {hasSound && (
            <p className="text-sm text-muted">
              For the sound, also switch on the audio option in the
              browser&apos;s dialog. Not every browser and system can record it.
            </p>
          )}
          <Button
            size="lg"
            disabled={screen.isAsking || microphone.isAsking}
            onClick={() => void record()}
          >
            <Monitor aria-hidden="true" />
            {screen.isAsking || microphone.isAsking
              ? "Choose in the dialog…"
              : "Choose what to record"}
          </Button>
        </>
      )}
      {isWaiting && (
        <div className="flex flex-wrap items-center gap-4">
          <p role="status" className="text-2xl font-semibold tabular-nums">
            Starts in {countIn.left}
          </p>
          <Button
            variant="ghost"
            onClick={() => {
              countIn.cancel();
              release();
            }}
          >
            <X aria-hidden="true" />
            Cancel
          </Button>
        </div>
      )}
      {!isIdle && <RecorderBar recorder={recorder} />}
      {!isIdle && microphone.stream && (
        <LevelMeter stream={microphone.stream} />
      )}
      {isMuteScreen && (
        <p role="status" className="text-sm text-warning">
          No computer sound comes along. It has to be switched on in the
          browser&apos;s dialog, and some systems share it only for tabs.
        </p>
      )}
      {screen.stream && (
        <StreamView
          stream={screen.stream}
          view={view}
          label="What is being recorded"
          className="max-h-64 max-w-md"
        />
      )}
      {(screen.problem ?? microphone.problem) && (
        <StatusLine error={screen.problem ?? microphone.problem} />
      )}
      <CameraBubble />
      {recording && (
        <RecordedVideo key={recording.file.name} recording={recording} />
      )}
    </div>
  );
};

/** Screen Recorder: records a tab, a window or the whole screen, with sound and voice. */
const ScreenRecorder = () => {
  const isHydrated = useHydrated();
  if (!isHydrated)
    return <p className="text-sm text-muted">Getting the recorder ready…</p>;
  return typeof navigator.mediaDevices?.getDisplayMedia === "function" &&
    typeof MediaRecorder !== "undefined" ? (
    <Recorder />
  ) : (
    <StatusLine error="This browser can't record the screen. Phones and tablets have their own recorder in the quick settings or the Control Center. On a computer, use current Chrome, Edge, Firefox or Safari." />
  );
};

export default ScreenRecorder;
