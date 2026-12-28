export type Side = "left" | "right" | "both";

/** Notes of the signal: one for the left side, two for the right and three for both, so that it can't be mixed up. */
const SIGNALS: Record<Side, readonly number[]> = {
  left: [523],
  right: [659, 659],
  both: [523, 659, 784],
};
/** Time from one note to the next in seconds. */
const STEP = 0.32;

/** Plays signals and noise with exact control over both channels. */
export const createChannels = () => {
  let context: AudioContext | undefined;
  let running: { source: AudioScheduledSourceNode; gain: GainNode }[] = [];

  /** Gives the sound device, which a browser only opens after a press. */
  const open = () => {
    context ??= new AudioContext();
    void context.resume();
    return context;
  };
  /** Ends everything softly. */
  const stop = () => {
    if (!context) return;
    const now = context.currentTime;
    for (const { source, gain } of running) {
      source.onended = null;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, 0.01);
      source.stop(now + 0.08);
    }
    running = [];
  };

  return {
    /** Plays the signal of a side and tells when it is over. */
    signal: (side: Side, volume: number, onEnd: () => void) => {
      stop();
      const audio = open();
      const start = audio.currentTime + 0.03;
      const notes = SIGNALS[side];
      notes.forEach((pitch, index) => {
        const source = audio.createOscillator();
        const gain = audio.createGain();
        const pan = audio.createStereoPanner();
        const from = start + index * STEP;
        source.type = "triangle";
        source.frequency.value = pitch;
        pan.pan.value = { left: -1, both: 0, right: 1 }[side];
        gain.gain.setValueAtTime(0, from);
        gain.gain.linearRampToValueAtTime(volume, from + 0.02);
        gain.gain.exponentialRampToValueAtTime(volume / 100, from + 0.55);
        source.connect(gain).connect(pan).connect(audio.destination);
        source.start(from);
        source.stop(from + 0.6);
        running.push({ source, gain });
        if (index === notes.length - 1)
          source.onended = () => {
            running = [];
            onEnd();
          };
      });
    },
    /** Plays noise on both sides until it is stopped, either equal or with one side turned upside down. */
    noise: (isFlipped: boolean, volume: number) => {
      stop();
      const audio = open();
      const buffer = audio.createBuffer(
        2,
        audio.sampleRate * 2,
        audio.sampleRate,
      );
      const [left, right] = [
        buffer.getChannelData(0),
        buffer.getChannelData(1),
      ];
      let soft = 0;
      for (let index = 0; index < left.length; index += 1) {
        // Deep noise shows a wrong wire best, because long waves cancel each other out.
        soft = 0.96 * soft + 0.04 * (Math.random() * 2 - 1);
        left[index] = soft * 4;
        right[index] = isFlipped ? -left[index] : left[index];
      }
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.setValueAtTime(0, audio.currentTime);
      gain.gain.linearRampToValueAtTime(volume, audio.currentTime + 0.05);
      source.connect(gain).connect(audio.destination);
      source.start();
      running.push({ source, gain });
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
export type Channels = ReturnType<typeof createChannels>;
