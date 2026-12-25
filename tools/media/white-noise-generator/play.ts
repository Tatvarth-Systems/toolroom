import { makeLoop, OPEN, type NoiseColor } from "./noise";

/** Length of the piece that is repeated, in seconds. */
const LOOP = 20;

/** Time in seconds in which the noise fades out before the timer ends. */
const FADE = 30;

export type NoiseSettings = {
  color: NoiseColor;
  cutoff: number;
  /** From 0 to 1. */
  volume: number;
};

/** Plays noise without an end, or until a timer is over. */
export const createNoisePlayer = (onEnd: () => void) => {
  let context: AudioContext | undefined;
  let voice:
    | {
        source: AudioBufferSourceNode;
        damper: BiquadFilterNode;
        volume: GainNode;
        timer: GainNode;
        color: NoiseColor;
      }
    | undefined;

  /** Ends the noise softly. */
  const stop = () => {
    if (!context || !voice) return;
    const { source, volume } = voice;
    voice = undefined;
    source.onended = null;
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.1);
    source.stop(context.currentTime + 0.8);
  };

  /** Sets the end, some seconds from now, or none. It is booked on the audio clock, which also runs in the background. */
  const setTimer = (seconds: number | undefined) => {
    if (!context || !voice) return;
    const now = context.currentTime;
    const { gain } = voice.timer;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(1, now);
    if (seconds === undefined) {
      // Far away, because an end that was booked can only be moved.
      voice.source.stop(now + 1e7);
      return;
    }
    const end = now + seconds;
    gain.setValueAtTime(1, Math.max(now, end - FADE));
    gain.linearRampToValueAtTime(0, end);
    voice.source.stop(end);
  };

  return {
    /** Starts the noise. */
    play: ({ color, cutoff, volume: loud }: NoiseSettings) => {
      stop();
      context ??= new AudioContext();
      void context.resume();
      const { sampleRate, currentTime: now, destination } = context;
      const piece = context.createBuffer(2, LOOP * sampleRate, sampleRate);
      makeLoop(color, LOOP, sampleRate).forEach((samples, side) =>
        piece.copyToChannel(samples as Float32Array<ArrayBuffer>, side),
      );
      const source = context.createBufferSource();
      source.buffer = piece;
      source.loop = true;
      const damper = context.createBiquadFilter();
      damper.type = "lowpass";
      damper.frequency.value = Math.min(cutoff, OPEN);
      // In dB. This gives an even curve without a bump.
      damper.Q.value = -3.01;
      const volume = context.createGain();
      volume.gain.setValueAtTime(0, now);
      volume.gain.setTargetAtTime(loud, now, 0.15);
      const timer = context.createGain();
      source
        .connect(damper)
        .connect(volume)
        .connect(timer)
        .connect(destination);
      source.start();
      source.onended = () => {
        voice = undefined;
        onEnd();
      };
      voice = { source, damper, volume, timer, color };
    },
    /** Changes loudness and high tones while it plays. */
    change: ({ cutoff, volume }: NoiseSettings) => {
      if (!context || !voice) return;
      const now = context.currentTime;
      voice.damper.frequency.setTargetAtTime(Math.min(cutoff, OPEN), now, 0.05);
      voice.volume.gain.setTargetAtTime(volume, now, 0.05);
    },
    setTimer,
    stop,
    /** Frees the sound device when the page is left. */
    close: () => {
      stop();
      void context?.close();
      context = undefined;
    },
  };
};
