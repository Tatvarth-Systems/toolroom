/**
 * What turns speech into text: the program and the model. No imports here, because the build script reads this file too.
 * The model is Whisper base by OpenAI, in the ONNX form that also tells when each word is spoken.
 */
export const SPEECH_MODEL = {
  /** The exact version. Its files are checked against the sums below before they are used. */
  source:
    "https://huggingface.co/onnx-community/whisper-base_timestamped/resolve/608c49e61301901684bc36cac8f74b95ff6b5a8e/",
  files: [
    {
      name: "config.json",
      bytes: 2_243,
      sha256:
        "f4d0608f7d918166da7edb3e188de5ef1bfe70d9802e785d271fd88111e9cf4b",
    },
    {
      name: "generation_config.json",
      bytes: 3_832,
      sha256:
        "61070cf8de25b1e9256e8e102ded49d8d24a8369ed36ef84fdf21549e68125a0",
    },
    {
      name: "preprocessor_config.json",
      bytes: 339,
      sha256:
        "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d",
    },
    {
      name: "tokenizer.json",
      bytes: 2_480_466,
      sha256:
        "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566",
    },
    {
      name: "tokenizer_config.json",
      bytes: 282_682,
      sha256:
        "2e036e4dbacfdeb7242c7d4ec4149f4a16e86026048f94d1637e3a8ee9c6a573",
    },
    {
      name: "onnx/encoder_model_quantized.onnx",
      bytes: 23_159_167,
      sha256:
        "2714484ebe1bae7c1646e8eadb768bb9d415cf11763466d21f23039a29c62e6f",
    },
    {
      name: "onnx/decoder_model_merged_quantized.onnx",
      bytes: 53_712_708,
      sha256:
        "cf9a8d5bcddc0917a0078135b484cedcaf44f28909cd91910abd29dced9171db",
    },
  ],
} as const;

/** Bytes of the program that runs the model. */
export const SPEECH_PROGRAM_BYTES = 14_264_838;

/** Part of every address, so that browsers may keep the files for good. Change it whenever a file changes. */
export const SPEECH_VERSION = "4.3.2-base-1";

/** Files are cut into pieces of this size, because the host takes no file above 25 MiB. */
export const SPEECH_PIECE = 20 * 1024 * 1024;

/** Names the pieces of a file, as they are served from /speech. */
export const speechPieces = (name: string, bytes: number): string[] => {
  const count = Math.ceil(bytes / SPEECH_PIECE);
  return count === 1
    ? [`model/${name}`]
    : Array.from({ length: count }, (_, index) => `model/${name}.${index + 1}`);
};
