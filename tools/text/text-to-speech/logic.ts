import { sentences } from "../_kit/segment";

/** The parts of a SpeechSynthesisVoice this tool uses, so the logic can be tested without a browser. */
export type VoiceInfo = {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
  voiceURI: string;
};

/** Voices that run on this device. Online voices send the text to a company's servers, so they are left out. */
export const onDeviceVoices = <T extends VoiceInfo>(
  voices: readonly T[],
): T[] => voices.filter((voice) => voice.localService);

/** Names a language code for people, such as "hi-IN" → "Hindi (India)". */
export const languageName = (lang: string): string => {
  const [language, region] = lang.replace("_", "-").split("-");
  try {
    const name =
      new Intl.DisplayNames(["en"], { type: "language" }).of(language) ??
      language;
    const place =
      region &&
      new Intl.DisplayNames(["en"], { type: "region" }).of(
        region.toUpperCase(),
      );
    return place ? `${name} (${place})` : name;
  } catch {
    return lang;
  }
};

/** Languages Indian visitors are most likely to want, listed first. */
const FIRST = ["hi", "en-IN", "en"];

/** Rank for sorting languages: Hindi, then Indian English, then other English, then the rest. */
const rank = (lang: string): number => {
  const index = FIRST.findIndex(
    (prefix) => lang === prefix || lang.startsWith(`${prefix}-`),
  );
  return index === -1 ? FIRST.length : index;
};

/** The languages the voices speak, sorted for the picker, with how many voices each has. */
export const voiceLanguages = (
  voices: readonly VoiceInfo[],
): { lang: string; label: string }[] =>
  [...new Set(voices.map((voice) => voice.lang.replace("_", "-")))]
    .map((lang) => ({ lang, label: languageName(lang) }))
    .sort(
      (a, b) => rank(a.lang) - rank(b.lang) || a.label.localeCompare(b.label),
    );

/** Picks a language for the text: Hindi for Devanagari when there is a Hindi voice, else the browser's own. */
export const suggestLanguage = (
  text: string,
  languages: readonly string[],
  preferred: readonly string[],
): string | undefined => {
  /** The first available language matching one of the codes: exactly if possible, else by language. */
  const find = (codes: readonly string[]) =>
    codes
      .map(
        (code) =>
          languages.find((lang) => lang === code) ??
          languages.find((lang) => lang.split("-")[0] === code.split("-")[0]),
      )
      .find(Boolean);
  if (/[\u0900-\u097f]/.test(text)) {
    const hindi = find(["hi-IN", "hi", "mr", "ne"]);
    if (hindi) return hindi;
  }
  return find(preferred) ?? languages[0];
};

/** A piece of text read as one utterance, with where it starts in the full text. */
export type Chunk = { text: string; start: number };

/** Longest piece read at once; some browsers stop long utterances partway. */
export const CHUNK_LENGTH = 220;

/** Splits text into sentences, and long sentences at commas or spaces, so each piece is read reliably. */
export const chunkText = (text: string, limit = CHUNK_LENGTH): Chunk[] =>
  sentences(text).flatMap(({ text: sentence, index }) => {
    const chunks: Chunk[] = [];
    let rest = sentence;
    let start = index;
    while (rest.trim().length > limit) {
      const window = rest.slice(0, limit);
      const cut = Math.max(
        window.lastIndexOf(", "),
        window.lastIndexOf("; "),
        window.lastIndexOf("। "),
      );
      const at =
        cut > limit / 3
          ? cut + 2
          : window.lastIndexOf(" ") > 0
            ? window.lastIndexOf(" ") + 1
            : limit;
      chunks.push({ text: rest.slice(0, at), start });
      rest = rest.slice(at);
      start += at;
    }
    if (rest.trim()) chunks.push({ text: rest, start });
    return chunks;
  });

/** Finds the word at a position, for highlighting what is being read. */
export const wordAt = (
  text: string,
  at: number,
): { start: number; end: number } => {
  const match = /^[^\s]*/.exec(text.slice(at));
  return { start: at, end: at + (match?.[0].length ?? 0) };
};
