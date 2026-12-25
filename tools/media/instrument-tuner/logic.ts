import { hertzToNote } from "../_kit/pitch";

/** Instruments with their strings from the thickest to the thinnest, counted as on a MIDI keyboard. */
export const INSTRUMENTS = [
  { value: "any", label: "Any instrument", strings: [] },
  { value: "guitar", label: "Guitar", strings: [40, 45, 50, 55, 59, 64] },
  {
    value: "guitar-drop-d",
    label: "Guitar, drop D",
    strings: [38, 45, 50, 55, 59, 64],
  },
  {
    value: "guitar-flat",
    label: "Guitar, half a step down",
    strings: [39, 44, 49, 54, 58, 63],
  },
  {
    value: "guitar-dadgad",
    label: "Guitar, DADGAD",
    strings: [38, 45, 50, 55, 57, 62],
  },
  { value: "bass", label: "Bass, 4 strings", strings: [28, 33, 38, 43] },
  { value: "bass-5", label: "Bass, 5 strings", strings: [23, 28, 33, 38, 43] },
  { value: "ukulele", label: "Ukulele", strings: [67, 60, 64, 69] },
  { value: "violin", label: "Violin", strings: [55, 62, 69, 76] },
  { value: "viola", label: "Viola", strings: [48, 55, 62, 69] },
  { value: "cello", label: "Cello", strings: [36, 43, 50, 57] },
  { value: "mandolin", label: "Mandolin", strings: [55, 62, 69, 76] },
  { value: "banjo", label: "Banjo, open G", strings: [67, 50, 55, 59, 62] },
] as const satisfies readonly {
  value: string;
  label: string;
  strings: readonly number[];
}[];

export type Instrument = (typeof INSTRUMENTS)[number]["value"];

/** This far off, in hundredths of a half step, still counts as in tune. */
export const CLOSE = 5;

/** Finds the note that is meant and how far off it is, in hundredths of a half step. */
export const findTarget = (
  hertz: number,
  a4: number,
  strings: readonly number[],
): { note: number; cents: number } => {
  const place = hertzToNote(hertz, a4);
  const note = strings.length
    ? strings.reduce((best, string) =>
        Math.abs(string - place) < Math.abs(best - place) ? string : best,
      )
    : Math.round(place);
  return { note, cents: Math.round((place - note) * 100) };
};

/** Takes the middle one of the last measurements, so that a single wrong one doesn't show. */
export const middle = (values: readonly number[]): number =>
  [...values].sort((one, other) => one - other)[Math.floor(values.length / 2)];
