import { safeName } from "@/tools/files/_kit/safe-path";

/** Makes a file name from text such as a person's name; a slash must not become a folder. */
export const fileNameOf = (text: string): string =>
  safeName(
    text
      .trim()
      .slice(0, 120)
      .replace(/[/\\]+/g, "-"),
  );
