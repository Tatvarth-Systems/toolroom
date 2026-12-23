import type { PassportRule } from "../_kit/photo-rules";
import type { Size } from "../_kit/size-plan";
import type { Target } from "../_kit/target";

/** Gives the pixels of a printed photo at 300 dots per inch. */
export const printTarget = ({ width, height }: Size): Target => ({
  width: Math.round((width / 25.4) * 300),
  height: Math.round((height / 25.4) * 300),
  dpi: 300,
});

/** Says how tall the head should be, in millimeters and as a share. */
export const headText = ({
  head: [low, high],
  print,
}: Pick<PassportRule, "head" | "print">): string =>
  `Head from chin to crown: ${Math.round(low * print.height)} to ${Math.round(high * print.height)} mm, or ${Math.round(low * 100)} to ${Math.round(high * 100)}% of the height.`;
