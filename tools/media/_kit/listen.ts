/** Loudness in dB, where 0 is the loudest a file can hold. */
export const toDb = (value: number): number =>
  value > 1e-5 ? 20 * Math.log10(value) : -100;

/** Measures a short piece of sound: its highest point and its average strength. */
export const measureSound = (
  samples: Float32Array,
): { peak: number; rms: number } => {
  let peak = 0;
  let sum = 0;
  for (const value of samples) {
    peak = Math.max(peak, Math.abs(value));
    sum += value * value;
  }
  return {
    peak: toDb(peak),
    rms: toDb(Math.sqrt(sum / Math.max(1, samples.length))),
  };
};

/** Hands over the newest sound of a stream before each picture on the screen. Gives a function that ends it. */
export const listen = (
  stream: MediaStream,
  size: number,
  onSound: (samples: Float32Array<ArrayBuffer>, sampleRate: number) => void,
): (() => void) => {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = size;
  context.createMediaStreamSource(stream).connect(analyser);
  void context.resume();
  const samples = new Float32Array(size);
  let frame = 0;
  /** Reads once and books the next time. */
  const read = () => {
    frame = requestAnimationFrame(read);
    if (context.state !== "running") return;
    analyser.getFloatTimeDomainData(samples);
    onSound(samples, context.sampleRate);
  };
  read();
  return () => {
    cancelAnimationFrame(frame);
    void context.close();
  };
};
