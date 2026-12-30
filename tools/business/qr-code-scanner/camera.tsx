"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { readFrame } from "./decode";

/** Pause between looks, so an older phone stays cool. */
const EVERY = 150;

/** Says in plain words why the camera didn't start. */
const explain = (error: unknown): string => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError")
    return "Camera access is blocked. Allow it in your browser's settings for this site, or choose a picture instead.";
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return "No camera was found. Choose a picture instead.";
  if (name === "NotReadableError")
    return "Another app is using the camera. Close it and try again.";
  return "The camera couldn't be started. Choose a picture instead.";
};

/** Live camera view that looks for a code. The camera is on only while this is on the page. */
export const CameraView = ({
  read,
  onText,
  onClose,
}: {
  read: typeof readFrame;
  onText: (text: string) => void;
  onClose: () => void;
}) => {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState("");
  // Keeps the newest callbacks without restarting the camera when the parent renders.
  const latest = useRef({ onText, onClose });
  useEffect(() => {
    latest.current = { onText, onClose };
  });

  useEffect(() => {
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let live = true;
    let looks = 0;

    /** Turns the camera off. */
    const stop = () => {
      live = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };

    /** Checks the current picture, then books the next look. */
    const look = () => {
      const view = video.current;
      if (!live || !view) return;
      // Light-on-dark codes are rare, so they are checked on every fourth look only.
      const text =
        view.videoWidth > 0 &&
        read(view, view.videoWidth, view.videoHeight, 800, ++looks % 4 === 0);
      if (text) {
        stop();
        latest.current.onText(text);
        return;
      }
      timer = setTimeout(look, EVERY);
    };

    /** Asks for the back camera and begins looking. */
    const start = async () => {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "environment", width: { ideal: 1280 } },
        });
        stream = opened;
        // The visitor may have closed the view while the browser was asking.
        if (!live || !video.current) return stop();
        video.current.srcObject = opened;
        await video.current.play();
        look();
      } catch (error) {
        if (live) setProblem(explain(error));
      }
    };

    /** Closes the view when the visitor leaves the tab, so the camera is never left on. */
    const hide = () => {
      if (document.hidden) latest.current.onClose();
    };

    void start();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [read]);

  return (
    <div className="space-y-3">
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      ) : (
        <div className="relative overflow-hidden rounded-card border border-border-strong bg-black">
          <video
            ref={video}
            muted
            playsInline
            aria-label="Camera view"
            className="aspect-square w-full object-cover sm:aspect-video"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto aspect-square h-3/5 rounded-2xl border-4 border-white/80"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={onClose}>
          <X aria-hidden="true" />
          {problem ? "Close" : "Stop camera"}
        </Button>
        {!problem && (
          <p className="text-sm text-muted">
            Hold the code inside the square. Frames are never saved or sent.
          </p>
        )}
      </div>
    </div>
  );
};
