"use client";

import { useRef, useState } from "react";
import { PictureInPicture2, Video, VideoOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";

import { StreamView } from "../_kit/stream-view";
import { useDevice } from "../_kit/use-device";

/** Shows the visitor's face in a small window above everything else, so that a recording of the whole screen contains it. */
export const CameraBubble = () => {
  const { stream, problem, isAsking, open, close } = useDevice("camera");
  const view = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>();

  /** Lets the picture float above other windows. */
  const float = async () => {
    setError(undefined);
    try {
      await view.current?.requestPictureInPicture();
    } catch {
      setError("The small window couldn't be opened in this browser.");
    }
  };
  return (
    <div className="space-y-3">
      {stream ? (
        <div className="flex flex-wrap items-center gap-3">
          <StreamView
            stream={stream}
            view={view}
            label="Your camera"
            className="w-40"
          />
          <div className="flex flex-wrap gap-2">
            {document.pictureInPictureEnabled && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void float()}
              >
                <PictureInPicture2 aria-hidden="true" />
                Float above other windows
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={close}>
              <VideoOff aria-hidden="true" />
              Turn camera off
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          disabled={isAsking}
          onClick={() =>
            void open(() =>
              navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, facingMode: "user" },
              }),
            )
          }
        >
          <Video aria-hidden="true" />
          Show my camera too
        </Button>
      )}
      {stream && (
        <p className="text-sm text-muted">
          Float it, move it to a corner, then record the whole screen. It
          isn&apos;t part of a single tab or window.
        </p>
      )}
      {(problem ?? error) && <StatusLine error={problem ?? error} />}
    </div>
  );
};
