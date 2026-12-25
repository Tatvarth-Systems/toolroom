"use client";

import { useRef, useState } from "react";
import { Camera, Circle, Video, VideoOff, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";

import { DeviceSelect } from "../_kit/device-select";
import { LevelMeter } from "../_kit/level-meter";
import { RecordedVideo } from "../_kit/recorded-video";
import { nameByTime, type Recording } from "../_kit/recorder";
import { RecorderBar } from "../_kit/recorder-bar";
import { StreamView } from "../_kit/stream-view";
import { useCountIn } from "../_kit/use-count-in";
import { useDevice, useDeviceList } from "../_kit/use-device";
import { useRecorder } from "../_kit/use-recorder";
import { useWarmUp } from "../_kit/use-warm-up";
import { Photos, type Photo } from "./photos";
import { takePhoto } from "./take-photo";

const MODES = [
  { value: "video", label: "Video" },
  { value: "photo", label: "Photo" },
] as const;

const SIZES = [
  { value: "720", label: "HD, 720p" },
  { value: "1080", label: "Full HD, 1080p" },
  { value: "2160", label: "4K, if the camera can" },
] as const;

const WAITS = [
  { value: "0", label: "At once" },
  { value: "3", label: "After 3 seconds" },
  { value: "10", label: "After 10 seconds" },
] as const;

/** What the camera is asked for. */
type Wish = {
  camera: string;
  microphone: string;
  size: (typeof SIZES)[number]["value"];
  hasSound: boolean;
};

/** Webcam Recorder: records the camera or takes photos with it. */
const WebcamRecorder = () => {
  useWarmUp();
  const [wish, setWish] = useState<Wish>({
    camera: "",
    microphone: "",
    size: "1080",
    hasSound: true,
  });
  const { stream, problem, isAsking, open, close } = useDevice(
    wish.hasSound ? "camera or microphone" : "camera",
  );
  const cameras = useDeviceList("videoinput", stream);
  const microphones = useDeviceList("audioinput", stream);
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("video");
  const [isMirrored, setIsMirrored] = useState(true);
  const [wait, setWait] = useState<(typeof WAITS)[number]["value"]>("0");
  const [recording, setRecording] = useState<Recording>();
  const [photos, setPhotos] = useState<readonly Photo[]>([]);
  const [error, setError] = useState<string>();
  const view = useRef<HTMLVideoElement>(null);
  const countIn = useCountIn();
  const recorder = useRecorder(setRecording);
  const isIdle = recorder.state === "idle";

  /** Turns the camera on, or on again with other settings. */
  const turnOn = (next: Wish) => {
    setWish(next);
    const height = Number(next.size);
    void open(() =>
      navigator.mediaDevices.getUserMedia({
        video: {
          ...(next.camera
            ? { deviceId: { exact: next.camera } }
            : { facingMode: "user" }),
          width: { ideal: (height * 16) / 9 },
          height: { ideal: height },
        },
        audio:
          next.hasSound &&
          (next.microphone ? { deviceId: { exact: next.microphone } } : true),
      }),
    );
  };

  /** Starts a video or takes a photo, after the chosen wait. */
  const go = () =>
    countIn.count(Number(wait), () => {
      setError(undefined);
      if (mode === "video") {
        setRecording(undefined);
        if (stream?.active)
          recorder.start(stream, nameByTime("webcam", new Date()));
        return;
      }
      if (!view.current?.videoWidth) return;
      const stem = nameByTime("photo", new Date());
      takePhoto(view.current, isMirrored).then(
        (data) =>
          setPhotos((before) => [
            { name: `${stem}-${before.length + 1}.jpg`, data },
            ...before,
          ]),
        (failure: Error) => setError(failure.message),
      );
    });

  return (
    <div className="space-y-5">
      {stream ? (
        <>
          <div className="relative">
            <StreamView
              stream={stream}
              view={view}
              label="Your camera"
              isMirrored={isMirrored}
            />
            {countIn.left > 0 && (
              <p
                role="status"
                className="absolute inset-0 flex items-center justify-center text-7xl font-bold text-white tabular-nums text-shadow-lg"
              >
                {countIn.left}
              </p>
            )}
          </div>
          {isIdle ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <SegmentedControl
                  label="What to take"
                  options={MODES}
                  value={mode}
                  onChange={(next) => {
                    countIn.cancel();
                    setMode(next);
                  }}
                />
                {countIn.left > 0 ? (
                  <Button variant="secondary" onClick={countIn.cancel}>
                    <X aria-hidden="true" />
                    Cancel
                  </Button>
                ) : (
                  <Button onClick={go}>
                    {mode === "video" ? (
                      <Circle aria-hidden="true" />
                    ) : (
                      <Camera aria-hidden="true" />
                    )}
                    {mode === "video" ? "Record" : "Take photo"}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => {
                    countIn.cancel();
                    close();
                  }}
                >
                  <VideoOff aria-hidden="true" />
                  Turn camera off
                </Button>
              </div>
              <OptionBar>
                <DeviceSelect
                  label="Camera"
                  list={cameras}
                  value={wish.camera}
                  onChange={(camera) => turnOn({ ...wish, camera })}
                />
                <InlineSelect
                  label="Size"
                  value={wish.size}
                  options={SIZES}
                  onChange={(size) => turnOn({ ...wish, size })}
                />
                <InlineSelect
                  label="Start"
                  value={wait}
                  options={WAITS}
                  onChange={setWait}
                />
                <Checkbox
                  label="Sound"
                  checked={wish.hasSound}
                  onChange={(event) =>
                    turnOn({ ...wish, hasSound: event.target.checked })
                  }
                />
                {wish.hasSound && (
                  <DeviceSelect
                    label="Microphone"
                    list={microphones}
                    value={wish.microphone}
                    onChange={(microphone) => turnOn({ ...wish, microphone })}
                  />
                )}
                <Checkbox
                  label="Mirror"
                  checked={isMirrored}
                  onChange={(event) => setIsMirrored(event.target.checked)}
                />
              </OptionBar>
              <p className="text-sm text-muted">
                {mode === "photo"
                  ? "Photos are saved just as you see them here."
                  : isMirrored
                    ? "Only this preview is mirrored. The video shows you as others see you, and writing stays readable."
                    : "The video is saved as you see it here."}
              </p>
            </>
          ) : (
            <RecorderBar recorder={recorder} />
          )}
          {mode === "video" && stream.getAudioTracks().length > 0 && (
            <LevelMeter stream={stream} />
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border-strong px-4 py-12 text-center">
          <Button size="lg" disabled={isAsking} onClick={() => turnOn(wish)}>
            <Video aria-hidden="true" />
            {isAsking ? "Allow the camera…" : "Turn on camera"}
          </Button>
          <Checkbox
            label="With sound"
            checked={wish.hasSound}
            onChange={(event) =>
              setWish({ ...wish, hasSound: event.target.checked })
            }
          />
          <p className="text-sm text-muted">
            The picture stays on your device. Nothing is recorded until you say
            so.
          </p>
        </div>
      )}
      {(problem ?? error) && <StatusLine error={problem ?? error} />}
      {recording && (
        <RecordedVideo key={recording.file.name} recording={recording} />
      )}
      {photos.length > 0 && (
        <Photos
          photos={photos}
          onRemove={(name) =>
            setPhotos((before) => before.filter((photo) => photo.name !== name))
          }
        />
      )}
    </div>
  );
};

export default WebcamRecorder;
