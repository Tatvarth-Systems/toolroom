import { failure, success, type Result } from "./result";

export type Shell = "bash" | "powershell" | "powershell5" | "cmd";

export const SHELLS = [
  { value: "bash", label: "Bash, macOS and Linux" },
  { value: "powershell", label: "PowerShell 7" },
  { value: "powershell5", label: "Windows PowerShell 5" },
  { value: "cmd", label: "Windows Command Prompt" },
] as const satisfies readonly { value: Shell; label: string }[];

const ESCAPE_CODES: Record<string, string> = {
  a: "\x07",
  b: "\b",
  e: "\x1b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
  v: "\v",
};

/** Turns a command written for the Windows Command Prompt, as browsers copy it, into ordinary quoting. */
const readCarets = (text: string): string =>
  text
    // A caret before two line breaks is a line break inside a value.
    .replace(/\^\r?\n\r?\n/g, "\n")
    .replace(/\^\r?\n/g, " ")
    .replace(/\^([\s\S])/g, "$1");

/** Reads the escapes of a $'…' string starting at an index; returns the text and the index of the closing quote. */
const readAnsiString = (
  text: string,
  start: number,
): { value: string; end: number } | undefined => {
  let value = "";
  for (let i = start; i < text.length; i++) {
    if (text[i] === "'") return { value, end: i };
    if (text[i] !== "\\") {
      value += text[i];
      continue;
    }
    const code =
      /^(?:x([\da-f]{1,2})|u([\da-f]{1,4})|U([\da-f]{1,8})|([0-7]{1,3}))/i.exec(
        text.slice(i + 1, i + 10),
      );
    if (code) {
      const point = code[4]
        ? parseInt(code[4], 8)
        : parseInt(code[1] ?? code[2] ?? code[3], 16);
      value += point <= 0x10ffff ? String.fromCodePoint(point) : "";
      i += code[0].length;
    } else {
      i += 1;
      value += ESCAPE_CODES[text[i]] ?? text[i] ?? "";
    }
  }
  return undefined;
};

/** Splits the first command in some text into its words, the way a shell does. Variables stay as they are written. */
export const splitCommand = (input: string): Result<string[]> => {
  const windows = /\^"|\^\r?\n/.test(input);
  const text = windows
    ? readCarets(input)
    : // PowerShell continues a line with a backtick.
      input.replace(/ `\r?\n/g, " ");
  const words: string[] = [];
  let word = "";
  // An empty pair of quotes is a word too.
  let open = false;
  /** Finishes the current word. */
  const finish = () => {
    if (open) words.push(word);
    word = "";
    open = false;
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "\\") {
      const line = /^\\\r?\n/.exec(text.slice(i, i + 3));
      if (line) i += line[0].length - 1;
      else {
        i += 1;
        word += text[i] ?? "";
        open = true;
      }
    } else if (char === "$" && text[i + 1] === "'") {
      const found = readAnsiString(text, i + 2);
      if (!found) return failure("A ' quote is opened but never closed.");
      word += found.value;
      i = found.end;
      open = true;
    } else if (char === "'") {
      const end = text.indexOf("'", i + 1);
      if (end < 0) return failure("A ' quote is opened but never closed.");
      word += text.slice(i + 1, end);
      i = end;
      open = true;
    } else if (char === '"') {
      open = true;
      for (i += 1; text[i] !== '"'; i++) {
        if (i >= text.length)
          return failure('A " quote is opened but never closed.');
        if (text[i] === "\\" && '"\\$`\n'.includes(text[i + 1] ?? " ")) {
          i += 1;
          if (text[i] !== "\n") word += text[i];
        } else word += text[i];
      }
    } else if (/\s/.test(char)) {
      finish();
      if (char === "\n" && words.length) break;
    } else if (char === "#" && !open) {
      const end = text.indexOf("\n", i);
      if (end < 0) break;
      i = end - 1;
    } else if (/[|;<>]/.test(char)) break;
    // An & inside an unquoted link is kept, since that is what the visitor meant.
    else if (char === "&" && !/[^\s&]/.test(text[i + 1] ?? " ")) break;
    else {
      word += char;
      open = true;
    }
  }
  finish();
  return success(words);
};

/** Doubles the backslashes before a quote and at the end, which Windows programs would misread. */
const windowsArgument = (text: string): string =>
  text.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1");

/** Quotes one word for a shell, leaving simple words bare. */
export const quoteWord = (text: string, shell: Shell): string => {
  if (/^[\w./:=,+-]+$/.test(text) && !/^[=]/.test(text)) return text;
  if (shell === "bash") return `'${text.replaceAll("'", "'\\''")}'`;
  if (shell === "cmd") {
    const quoted = `"${windowsArgument(text)}"`;
    if (!/["%\n]/.test(text)) return quoted;
    // With inner quotes, cmd loses track of what is quoted, so every sign is escaped on its own.
    return quoted.replace(/["^&|<>()%!]/g, "^$&").replace(/\r?\n/g, "^\n\n");
  }
  const plain = shell === "powershell5" ? windowsArgument(text) : text;
  // PowerShell treats curly single quotes as quotes too.
  return `'${plain.replace(/['‘’‚‛]/g, "$&$&")}'`;
};

/** How each shell continues a command on the next line. */
export const LINE_BREAK: Record<Shell, string> = {
  bash: " \\\n  ",
  powershell: " `\n  ",
  powershell5: " `\n  ",
  cmd: " ^\n  ",
};
