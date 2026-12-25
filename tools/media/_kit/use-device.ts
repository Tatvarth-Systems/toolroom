"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { closeStream, explainDevice, type Device } from "./devices";

/** Opens a microphone, camera or screen, and turns it off again when the page is left. */
export const useDevice = (device: Device) => {
  const [stream, setStream] = useState<MediaStream>();
  const [problem, setProblem] = useState<string>();
  const [isAsking, setIsAsking] = useState(false);
  const current = useRef<MediaStream>(undefined);
  /** Counts the requests, because the visitor may answer one that is no longer wanted. */
  const turn = useRef(0);

  /** Turns the device off. */
  const close = useCallback(() => {
    turn.current += 1;
    closeStream(current.current);
    current.current = undefined;
    setStream(undefined);
    setIsAsking(false);
  }, []);
  useEffect(
    () => () => {
      turn.current += 1;
      closeStream(current.current);
    },
    [],
  );

  /** Asks for the device. Gives nothing when that didn't work. */
  const open = useCallback(
    async (
      ask: () => Promise<MediaStream>,
    ): Promise<MediaStream | undefined> => {
      close();
      const mine = turn.current;
      setProblem(undefined);
      setIsAsking(true);
      try {
        const opened = await ask();
        if (turn.current !== mine) {
          closeStream(opened);
          return undefined;
        }
        current.current = opened;
        // The sound of a shared tab may end while its picture goes on.
        for (const track of device === "screen"
          ? opened.getVideoTracks()
          : opened.getTracks())
          track.addEventListener("ended", () => {
            if (current.current !== opened) return;
            close();
            if (device !== "screen")
              setProblem(
                `The ${device} was disconnected or turned off. Connect it and start again.`,
              );
          });
        setStream(opened);
        setIsAsking(false);
        return opened;
      } catch (error) {
        if (turn.current !== mine) return undefined;
        setIsAsking(false);
        setProblem(explainDevice(error, device));
        return undefined;
      }
    },
    [close, device],
  );
  return { stream, problem, isAsking, open, close };
};

/** Lists the microphones or cameras. Browsers tell their names only after one was allowed. */
export const useDeviceList = (
  kind: "audioinput" | "videoinput",
  stream: MediaStream | undefined,
) => {
  const [list, setList] = useState<readonly { value: string; label: string }[]>(
    [],
  );
  useEffect(() => {
    if (!stream) return;
    let isOver = false;
    /** Reads the list. */
    const read = async () => {
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (isOver) return;
      setList(
        devices
          .filter((device) => device.kind === kind && device.deviceId)
          .map(({ deviceId, label }, index) => ({
            value: deviceId,
            label:
              label ||
              `${kind === "audioinput" ? "Microphone" : "Camera"} ${index + 1}`,
          })),
      );
    };
    void read().catch(() => {});
    navigator.mediaDevices.addEventListener("devicechange", read);
    return () => {
      isOver = true;
      navigator.mediaDevices.removeEventListener("devicechange", read);
    };
  }, [kind, stream]);
  return list;
};
