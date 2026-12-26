import {
  CustomAudioEncoder,
  EncodedPacket,
  registerEncoder,
  type AudioCodec,
  type AudioSample,
} from "mediabunny";

import { readMp3Frame } from "./mp3-frame";

/** LAME stays a file of its own, exactly as published, which its license (LGPL) asks for. */
const LAME = "/media/mp3-encoder.js";

/** Samples that LAME and every decoder add at the start: 576 and 529. */
const DELAY = 576 + 529;

type Command =
  | {
      type: "init";
      data: { numberOfChannels: number; sampleRate: number; bitrate: number };
    }
  | {
      type: "encode";
      data: { audioData: ArrayBuffer; numberOfFrames: number };
    }
  | { type: "flush" };

type Answer = { encodedData?: ArrayBuffer; flushedData?: ArrayBuffer };

/** Hands sound to LAME in its own worker and gives the frames it makes to the engine. */
class LameEncoder extends CustomAudioEncoder {
  private worker?: Worker;
  private failure?: Error;
  private waiting = new Map<
    number,
    { resolve: (answer: Answer) => void; reject: (reason: unknown) => void }
  >();
  private next = 0;
  /** Bytes of a frame that isn't complete yet. */
  private rest = new Uint8Array(0);
  /** Place of the next frame, counted in samples. */
  private position?: number;
  private isFirst = true;
  private running?: Promise<void>;

  /** Tells whether LAME can write this kind of sound. */
  static override supports(
    codec: AudioCodec,
    { numberOfChannels, sampleRate }: AudioEncoderConfig,
  ): boolean {
    return (
      codec === "mp3" &&
      numberOfChannels <= 2 &&
      [32000, 44100, 48000].some((rate) =>
        [1, 2, 4].some((part) => rate / part === sampleRate),
      )
    );
  }

  async init() {
    this.worker = new Worker(LAME);
    this.worker.onmessage = ({ data }) => {
      const { id, success, data: answer, error } = data;
      const call = this.waiting.get(id);
      this.waiting.delete(id);
      if (success) call?.resolve(answer);
      else call?.reject(error);
    };
    this.worker.onerror = () => {
      this.failure = new Error("The MP3 worker couldn't start.");
      for (const { reject } of this.waiting.values()) reject(this.failure);
      this.waiting.clear();
    };
    const { numberOfChannels, sampleRate, bitrate } = this.config;
    await this.send({
      type: "init",
      data: { numberOfChannels, sampleRate, bitrate: bitrate ?? 192000 },
    });
  }

  async encode(sample: AudioSample) {
    this.position ??=
      Math.round(sample.timestamp * this.config.sampleRate) - DELAY;
    const format = "s16-planar";
    const size = sample.allocationSize({ format, planeIndex: 0 });
    const bytes = new Uint8Array(size * sample.numberOfChannels);
    for (let channel = 0; channel < sample.numberOfChannels; channel += 1)
      sample.copyTo(bytes.subarray(channel * size), {
        format,
        planeIndex: channel,
      });
    const work = this.send(
      {
        type: "encode",
        data: {
          audioData: bytes.buffer,
          numberOfFrames: sample.numberOfFrames,
        },
      },
      [bytes.buffer],
    ).then(({ encodedData }) => this.collect(encodedData));
    // Whoever waits next gets the error.
    work.catch(() => {});
    // One piece is always on its way, so that LAME never has to wait for the next.
    const before = this.running;
    this.running = work;
    await before;
  }

  async flush() {
    await this.running;
    this.running = undefined;
    const { flushedData } = await this.send({ type: "flush" });
    this.collect(flushedData);
    this.rest = new Uint8Array(0);
    this.position = undefined;
    this.isFirst = true;
  }

  close() {
    this.worker?.terminate();
  }

  /** Sends a command and waits for the answer. */
  private send(command: Command, transfer: Transferable[] = []) {
    return new Promise<Answer>((resolve, reject) => {
      if (this.failure || !this.worker) {
        reject(this.failure ?? new Error("The MP3 worker isn't running."));
        return;
      }
      const id = this.next;
      this.next += 1;
      this.waiting.set(id, { resolve, reject });
      this.worker.postMessage({ id, command }, transfer);
    });
  }

  /** Cuts what LAME gives into whole frames and passes them on. */
  private collect(data?: ArrayBuffer) {
    if (!data || this.position === undefined) return;
    const bytes = new Uint8Array(this.rest.length + data.byteLength);
    bytes.set(this.rest);
    bytes.set(new Uint8Array(data), this.rest.length);
    const view = new DataView(bytes.buffer);
    const { sampleRate, numberOfChannels } = this.config;
    let at = 0;
    while (at + 4 <= bytes.length) {
      const frame = readMp3Frame(view.getUint32(at));
      if (!frame || at + frame.size > bytes.length) break;
      this.onPacket(
        new EncodedPacket(
          bytes.slice(at, at + frame.size),
          "key",
          this.position / sampleRate,
          frame.samples / sampleRate,
        ),
        this.isFirst
          ? { decoderConfig: { codec: "mp3", numberOfChannels, sampleRate } }
          : {},
      );
      this.isFirst = false;
      this.position += frame.samples;
      at += frame.size;
    }
    this.rest = bytes.slice(at);
  }
}

let isRegistered = false;

/** Teaches the engine to write MP3. */
export const addMp3Encoder = () => {
  if (isRegistered) return;
  isRegistered = true;
  registerEncoder(LameEncoder);
};
