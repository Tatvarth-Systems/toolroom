import { useSyncExternalStore } from "react";

let cached: SpeechSynthesisVoice[] = [];
let cachedKey = "";

/** True when the browser can speak text. */
const supported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/** Listens for the browser finishing loading its voices, which some browsers do after the page loads. */
const subscribe = (onChange: () => void) => {
  if (!supported()) return () => {};
  speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => speechSynthesis.removeEventListener("voiceschanged", onChange);
};

/** The browser's voices, as the same array until they change, so React doesn't redraw for nothing. */
const snapshot = (): SpeechSynthesisVoice[] | null => {
  if (!supported()) return null;
  const voices = speechSynthesis.getVoices();
  const key = voices
    .map((voice) => `${voice.voiceURI}|${voice.localService}`)
    .join("\n");
  if (key !== cachedKey) {
    cached = voices;
    cachedKey = key;
  }
  return cached;
};

/** The browser's voices: undefined before the page is running, null when the browser can't speak. */
export const useVoices = (): SpeechSynthesisVoice[] | null | undefined =>
  useSyncExternalStore(subscribe, snapshot, () => undefined);
