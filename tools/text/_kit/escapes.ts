/** Turns \n, \t and \\ typed in a box into a line break, a tab and a backslash. */
export const readEscapes = (text: string): string =>
  text.replace(/\\([nt\\])/g, (_, char: string) =>
    char === "n" ? "\n" : char === "t" ? "\t" : "\\",
  );

/** Shows line breaks and tabs as \n and \t, so they can be edited in a one-line box. */
export const writeEscapes = (text: string): string =>
  text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/\t/g, "\\t");
