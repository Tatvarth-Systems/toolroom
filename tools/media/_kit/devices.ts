/** What a tool asks for. */
export type Device =
  "microphone" | "camera" | "camera or microphone" | "screen";

/** Says in plain words why a device didn't start. Gives nothing when the visitor changed their mind. */
export const explainDevice = (
  problem: unknown,
  device: Device,
): string | undefined => {
  const name = problem instanceof DOMException ? problem.name : "";
  if (device === "screen") {
    // Closing the browser's dialog looks the same as a refusal.
    if (name === "NotAllowedError")
      return "Nothing was chosen. Press the button again and pick a tab, a window or the screen. If your Mac blocks it, allow the browser under System Settings, Privacy & Security, Screen Recording.";
    return "The screen couldn't be recorded. Close other recording programs and try again.";
  }
  if (name === "NotAllowedError")
    return `The ${device} is blocked. Allow it for this site in your browser's settings, usually behind the icon beside the address, then try again.`;
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return `No ${device} was found. Connect one and try again.`;
  if (name === "NotReadableError" || name === "AbortError")
    return `The ${device} couldn't be opened. Another program may be using it. Close that and try again.`;
  return `This browser can't use the ${device}. Open the page in current Chrome, Edge, Firefox or Safari.`;
};

/** Asks for a microphone. */
export const openMicrophone = (
  id: string,
  /** Whether the browser may take out noise and echo and even out the loudness. Good for calls, bad for music. */
  isCleaned: boolean,
): Promise<MediaStream> =>
  navigator.mediaDevices.getUserMedia({
    audio: {
      ...(id && { deviceId: { exact: id } }),
      noiseSuppression: isCleaned,
      echoCancellation: isCleaned,
      autoGainControl: isCleaned,
    },
  });

/** Turns everything off that a stream uses. */
export const closeStream = (stream: MediaStream | undefined) =>
  stream?.getTracks().forEach((track) => track.stop());
