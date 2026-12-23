/** Types for the picture decoders of pdf.js, which come without any. */
declare module "pdfjs-dist/image_decoders/pdf.image_decoders.min.mjs" {
  export const VerbosityLevel: { ERRORS: number };
  export const setVerbosityLevel: (level: number) => void;
  export class JpegImage {
    constructor(options?: {
      decodeTransform?: Int32Array | null;
      colorTransform?: number;
    });
    width: number;
    height: number;
    numComponents: number;
    parse(data: Uint8Array): void;
    getData(options: {
      width: number;
      height: number;
      forceRGB?: boolean;
      forceRGBA?: boolean;
      isSourcePDF?: boolean;
    }): Uint8ClampedArray<ArrayBuffer>;
  }
}
