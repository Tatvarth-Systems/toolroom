/** Beeps in one group, and the pause before the next group, in seconds. */
const BEEP = 0.15;
const GAP = 0.1;
const GROUP = 1.2;

/**
 * An alarm booked ahead on the browser's audio clock. Background tabs may run code only once a
 * minute, but sound that is already booked still plays on time.
 */
export const createAlarm = (groups: number) => {
  let context: AudioContext | undefined;
  let booked: { at: number; ends: number; tone: OscillatorNode } | undefined;

  /** Silences the alarm, whether it is ringing or still to come. */
  const stop = () => {
    booked?.tone.stop();
    booked?.tone.disconnect();
    booked = undefined;
  };

  /** Books the alarm some seconds from now. */
  const book = (audio: AudioContext, seconds: number) => {
    const at = audio.currentTime + Math.max(0.02, seconds);
    const ends = at + groups * GROUP;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.value = 0;
    for (let group = 0; group < groups; group += 1)
      for (let beep = 0; beep < 3; beep += 1) {
        const start = at + group * GROUP + beep * (BEEP + GAP);
        // Short ramps, because a tone that starts or stops at once makes a click.
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(0.35, start + 0.01);
        volume.gain.setValueAtTime(0.35, start + BEEP - 0.02);
        volume.gain.linearRampToValueAtTime(0, start + BEEP);
      }
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(ends);
    booked = { at, ends, tone };
  };

  return {
    /** Gets sound ready. Browsers allow it only during a click or key press. */
    prepare: () => {
      context ??= new AudioContext();
      void context.resume();
    },
    /** Keeps the booking in step with the time left; undefined cancels one that hasn't begun. */
    follow: (secondsLeft: number | undefined) => {
      if (!context) return;
      const ringing = booked !== undefined && context.currentTime >= booked.at;
      if (secondsLeft === undefined) {
        if (!ringing) stop();
        return;
      }
      if (booked) {
        // The audio clock stands still while a computer sleeps, so the two can drift apart.
        const drift = booked.at - context.currentTime - secondsLeft;
        if (!ringing && Math.abs(drift) < 1) return;
        if (ringing && secondsLeft === 0 && context.currentTime < booked.ends)
          return;
        // A new countdown books its own alarm and lets a short one still ringing play out.
        if (ringing) booked = undefined;
        else stop();
      }
      book(context, secondsLeft);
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
