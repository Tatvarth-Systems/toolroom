/** The part of the GIF writer that is used here; the package has no types of its own. */
declare module "gifenc" {
  export type FrameOptions = {
    palette?: number[][];
    /** Milliseconds; a GIF stores hundredths of a second. */
    delay?: number;
    /** -1 shows it once, 0 forever. Only read for the first frame. */
    repeat?: number;
    transparent?: boolean;
    transparentIndex?: number;
    dispose?: number;
  };
  export const GIFEncoder: () => {
    writeFrame: (
      index: Uint8Array,
      width: number,
      height: number,
      options?: FrameOptions,
    ) => void;
    finish: () => void;
    bytes: () => Uint8Array<ArrayBuffer>;
  };
}
