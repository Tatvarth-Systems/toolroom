import { createTicker, type Plan, type Tick } from "./logic";

export type Voice = "click" | "wood" | "beep";

/** Pitch in hertz of a strong beat, a normal one and a click in between; then the length in seconds. */
const VOICES: Record<
  Voice,
  { type: OscillatorType; pitches: [number, number, number]; length: number }
> = {
  click: { type: "square", pitches: [2100, 1500, 1100], length: 0.02 },
  wood: { type: "triangle", pitches: [1250, 850, 640], length: 0.06 },
  beep: { type: "sine", pitches: [1320, 880, 660], length: 0.09 },
};

/** How far ahead clicks are booked, in seconds. Hidden pages may run code only once a second. */
const AHEAD = 0.12;
const AHEAD_HIDDEN = 1.6;

export type Setup = { plan: Plan; voice: Voice; volume: number };

/** Books clicks on the audio clock, which is far steadier than the timers of a page. */
export const createMetronome = (
  read: () => Setup,
  onTick: (tick: Tick) => void,
) => {
  const context = new AudioContext();
  void context.resume();
  const output = context.createGain();
  output.connect(context.destination);
  const ticker = createTicker(context.currentTime + 0.1);
  let waiting: Tick[] = [];
  let frame = 0;

  /** Books one click. */
  const book = ({ time, stress, part }: Tick, { voice, volume }: Setup) => {
    if (stress === "silent") return;
    const { type, pitches, length } = VOICES[voice];
    const rank = part ? 2 : stress === "strong" ? 0 : 1;
    const tone = context.createOscillator();
    const loudness = context.createGain();
    tone.type = type;
    tone.frequency.value = pitches[rank];
    const peak = volume * [1, 0.7, 0.35][rank];
    loudness.gain.setValueAtTime(0, time);
    loudness.gain.linearRampToValueAtTime(peak, time + 0.001);
    loudness.gain.setTargetAtTime(0, time + 0.001, length / 3);
    tone.connect(loudness).connect(output);
    tone.start(time);
    tone.stop(time + length * 3);
  };
  /** Books everything that comes soon. */
  const fill = () => {
    const setup = read();
    const until =
      context.currentTime + (document.hidden ? AHEAD_HIDDEN : AHEAD);
    while (ticker.next() < until) {
      const tick = ticker.take(setup.plan);
      // After the computer slept, clicks of the past are left out.
      if (tick.time < context.currentTime - 0.05) continue;
      book(tick, setup);
      waiting.push(tick);
    }
  };
  /** Reports each click when it is heard, for the picture. */
  const show = () => {
    frame = requestAnimationFrame(show);
    const heard = context.currentTime - (context.outputLatency || 0);
    const due = waiting.filter(({ time }) => time <= heard);
    if (!due.length) return;
    waiting = waiting.slice(due.length);
    onTick(due[due.length - 1]);
  };
  const timer = setInterval(fill, 25);
  document.addEventListener("visibilitychange", fill);
  fill();
  show();
  /** Falls silent at once, also with clicks that are booked already. */
  return () => {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", fill);
    output.disconnect();
    void context.close();
  };
};
