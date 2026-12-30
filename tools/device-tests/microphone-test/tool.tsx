"use client";

import { useRef, useState } from "react";
import { Mic, MicOff, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DeviceSelect } from "@/tools/media/_kit/device-select";
import { openMicrophone } from "@/tools/media/_kit/devices";
import { LevelMeter } from "@/tools/media/_kit/level-meter";
import type { Recording } from "@/tools/media/_kit/recorder";
import { useCountIn } from "@/tools/media/_kit/use-count-in";
import { useDevice, useDeviceList } from "@/tools/media/_kit/use-device";
import { useFileUrl } from "@/tools/media/_kit/use-file-url";
import { useRecorder } from "@/tools/media/_kit/use-recorder";

import { judge } from "./judge";
import { Scope } from "./scope";

/** Length of the echo in seconds. */
const ECHO = 5;

/** Microphone Test: shows whether a microphone works, how loud it is and how it sounds. */
const MicrophoneTest = () => {
  const { stream, problem, isAsking, open, close } = useDevice("microphone");
  const microphones = useDeviceList("audioinput", stream);
  const [microphone, setMicrophone] = useState("");
  const [isCleaned, setIsCleaned] = useState(false);
  const [peak, setPeak] = useState(-100);
  const [echo, setEcho] = useState<Recording>();
  const player = useRef<HTMLAudioElement>(null);
  const recorder = useRecorder(setEcho);
  const countIn = useCountIn();
  const url = useFileUrl(echo?.file);
  const { tone, title, advice } = judge(peak);
  const track = stream?.getAudioTracks()[0];
  const { sampleRate, channelCount } = track?.getSettings() ?? {};

  /** Opens a microphone. */
  const start = (id: string, clean: boolean) => {
    setMicrophone(id);
    setIsCleaned(clean);
    setPeak(-100);
    void open(() => openMicrophone(id, clean));
  };

  /** Records a few seconds, which play as soon as they are over. */
  const record = () => {
    if (!stream) return;
    setEcho(undefined);
    recorder.start(stream, "echo");
    countIn.count(ECHO, recorder.stop);
  };

  if (!stream)
    return (
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border-strong px-4 py-12 text-center">
          <Button
            size="lg"
            disabled={isAsking}
            onClick={() => start(microphone, isCleaned)}
          >
            <Mic aria-hidden="true" />
            {isAsking ? "Allow the microphone…" : "Test my microphone"}
          </Button>
          <p className="text-sm text-muted">
            Your voice stays on this device. Nothing is sent or kept.
          </p>
        </div>
        {problem && <StatusLine error={problem} />}
      </div>
    );
  return (
    <div className="space-y-5">
      <div role="status" className="space-y-1">
        <p
          className={cn(
            "text-xl font-semibold",
            tone === "good" ? "text-success" : "text-warning",
          )}
        >
          {title}
        </p>
        <p className="text-sm text-muted">{advice}</p>
      </div>
      <Scope stream={stream} onPeak={setPeak} />
      <LevelMeter stream={stream} />
      <OptionBar>
        <DeviceSelect
          label="Microphone"
          list={microphones}
          value={microphone}
          onChange={(id) => start(id, isCleaned)}
        />
        <Checkbox
          label="Reduce noise and echo, as calls do"
          checked={isCleaned}
          onChange={(event) => start(microphone, event.target.checked)}
        />
      </OptionBar>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">Name</dt>
          <dd className="break-words">{track?.label || "Not told"}</dd>
        </div>
        <div>
          <dt className="text-muted">Loudest moment</dt>
          <dd className="tabular-nums">
            {peak <= -100 ? "Silence" : `${Math.round(peak)} dB`}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Sound</dt>
          <dd className="tabular-nums">
            {[
              sampleRate && `${sampleRate / 1000} kHz`,
              channelCount && (channelCount > 1 ? "stereo" : "mono"),
            ]
              .filter(Boolean)
              .join(", ") || "Not told"}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={recorder.state !== "idle"} onClick={record}>
          <Play aria-hidden="true" />
          {recorder.state === "idle"
            ? `Record ${ECHO} seconds and listen`
            : `Speak now, ${countIn.left} left`}
        </Button>
        <Button variant="ghost" onClick={close}>
          <MicOff aria-hidden="true" />
          End test
        </Button>
      </div>
      {url && (
        <audio
          ref={player}
          src={url}
          controls
          autoPlay
          className="w-full"
          aria-label="How others hear you"
        />
      )}
    </div>
  );
};

export default MicrophoneTest;
