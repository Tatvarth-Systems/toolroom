"use client";

import { useRef, useState } from "react";
import { Mic } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";

import { DeviceSelect } from "../_kit/device-select";
import { openMicrophone } from "../_kit/devices";
import { LevelMeter } from "../_kit/level-meter";
import { nameByTime } from "../_kit/recorder";
import { RecorderBar } from "../_kit/recorder-bar";
import { FIRST_SOUND } from "../_kit/sound-options";
import { useDevice, useDeviceList } from "../_kit/use-device";
import { lookInto } from "../_kit/use-media";
import { useRecorder } from "../_kit/use-recorder";
import { useWarmUp } from "../_kit/use-warm-up";
import type { SoundSettings } from "../_kit/write-sound";
import { TakeCard, type Take } from "./take";

/** Voice Recorder: records the microphone and saves it as MP3 and other formats. */
const VoiceRecorder = () => {
  useWarmUp();
  const { stream, problem, isAsking, open, close } = useDevice("microphone");
  const microphones = useDeviceList("audioinput", stream);
  const [microphone, setMicrophone] = useState("");
  const [isCleaned, setIsCleaned] = useState(true);
  const [settings, setSettings] = useState<SoundSettings>(FIRST_SOUND);
  const [takes, setTakes] = useState<readonly Take[]>([]);
  const next = useRef(1);
  const recorder = useRecorder((recording) => {
    // The light of the microphone goes out as soon as it isn't needed.
    close();
    const id = next.current;
    next.current += 1;
    // Some browsers can't read their own recordings piece by piece, so the sound may have to be unpacked.
    void lookInto(recording.file, "sound", new AbortController().signal).then(
      ({ pcm }) => setTakes((before) => [{ ...recording, id, pcm }, ...before]),
    );
  });

  /** Asks for the microphone and records. */
  const record = async () => {
    const opened = await open(() => openMicrophone(microphone, isCleaned));
    if (opened) recorder.start(opened, nameByTime("voice", new Date()));
  };

  return (
    <div className="space-y-5">
      {recorder.state === "idle" ? (
        <>
          <OptionBar>
            <DeviceSelect
              label="Microphone"
              list={microphones}
              value={microphone}
              onChange={setMicrophone}
            />
            <Checkbox
              label="Reduce noise and echo"
              checked={isCleaned}
              onChange={(event) => setIsCleaned(event.target.checked)}
            />
          </OptionBar>
          <p className="text-sm text-muted">
            {isCleaned
              ? "Good for speech. Switch it off for music and instruments."
              : "The microphone is recorded as it is. Good for music and instruments."}
          </p>
          <Button size="lg" disabled={isAsking} onClick={() => void record()}>
            <Mic aria-hidden="true" />
            {isAsking ? "Allow the microphone…" : "Record"}
          </Button>
        </>
      ) : (
        <>
          <RecorderBar recorder={recorder} />
          {stream && <LevelMeter stream={stream} />}
        </>
      )}
      {problem && <StatusLine error={problem} />}
      {takes.length > 0 && (
        <>
          <ul aria-label="Recordings" className="space-y-4">
            {takes.map((take) => (
              <TakeCard
                key={take.id}
                take={take}
                first={settings}
                onSettings={setSettings}
                onRemove={() =>
                  setTakes((before) =>
                    before.filter(({ id }) => id !== take.id),
                  )
                }
              />
            ))}
          </ul>
          <p className="text-sm text-muted">
            Recordings are only on this page. Download what you want to keep
            before you close it.
          </p>
        </>
      )}
    </div>
  );
};

export default VoiceRecorder;
