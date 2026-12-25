import type { Tone } from "../tone-generator/tone";

/** Time in seconds in which a tone appears and disappears. Anything shorter clicks. */
const SOFT = 0.015;

/** Plays one tone at a time through the speakers. */
export const createTonePlayer = () => {
  let context: AudioContext | undefined;
  let voice:
    | {
        tone: OscillatorNode;
        volume: GainNode;
        side: StereoPannerNode;
      }
    | undefined;

  /** Ends the tone softly. */
  const stop = () => {
    if (!context || !voice) return;
    const { tone, volume } = voice;
    voice = undefined;
    tone.onended = null;
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, SOFT);
    tone.stop(context.currentTime + SOFT * 8);
  };

  return {
    /** Starts a tone. With `onEnd` it lasts as long as it says, otherwise until it is stopped. */
    play: (plan: Tone, onEnd?: () => void) => {
      stop();
      context ??= new AudioContext();
      void context.resume();
      const now = context.currentTime;
      const tone = context.createOscillator();
      const volume = context.createGain();
      const side = context.createStereoPanner();
      tone.type = plan.shape;
      tone.frequency.setValueAtTime(plan.from, now);
      if (plan.to !== plan.from)
        tone.frequency.exponentialRampToValueAtTime(
          plan.to,
          now + plan.seconds,
        );
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(plan.volume, now + SOFT);
      side.pan.value = { left: -1, both: 0, right: 1 }[plan.side];
      tone.connect(volume).connect(side).connect(context.destination);
      tone.start(now);
      voice = { tone, volume, side };
      if (!onEnd) return;
      const end = now + plan.seconds;
      volume.gain.setValueAtTime(plan.volume, end - SOFT);
      volume.gain.linearRampToValueAtTime(0, end);
      tone.stop(end);
      tone.onended = () => {
        voice = undefined;
        onEnd();
      };
    },
    /** Changes a steady tone while it plays. */
    change: ({ shape, from, volume, side }: Tone) => {
      if (!context || !voice) return;
      const now = context.currentTime;
      if (voice.tone.type !== shape) voice.tone.type = shape;
      voice.tone.frequency.setTargetAtTime(from, now, SOFT);
      voice.volume.gain.setTargetAtTime(volume, now, SOFT);
      voice.side.pan.setTargetAtTime(
        { left: -1, both: 0, right: 1 }[side],
        now,
        SOFT,
      );
    },
    stop,
    /** Frees the sound device when the page is left. */
    close: () => {
      stop();
      void context?.close();
      context = undefined;
    },
  };
};

export type TonePlayer = ReturnType<typeof createTonePlayer>;
