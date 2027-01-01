/** What people may do with a file, as asked for by its author. */
export type Limits = {
  printing: "high" | "low" | "none";
  copying: boolean;
  changing: boolean;
  commenting: boolean;
  filling: boolean;
};

export const NO_LIMITS: Limits = {
  printing: "high",
  copying: true,
  changing: true,
  commenting: true,
  filling: true,
};

/** What someone who wants limits most likely means: reading and printing only. */
export const USUAL_LIMITS: Limits = {
  printing: "high",
  copying: false,
  changing: false,
  commenting: false,
  filling: true,
};

/** Whether everything is allowed. */
export const isFree = (limits: Limits): boolean =>
  limits.printing === "high" &&
  limits.copying &&
  limits.changing &&
  limits.commenting &&
  limits.filling;

/** Longest password in bytes that the format uses. The rest would be ignored. */
export const LONGEST = 127;

/** Says what is wrong with a password, or what to know about it. */
export const checkPassword = (
  password: string,
): { error?: string; note?: string } => {
  if (new TextEncoder().encode(password.normalize("NFKC")).length > LONGEST)
    return {
      error:
        "That is too long. A PDF uses at most 127 letters of plain English, or about 40 in scripts such as Hindi.",
    };
  return /[^ -~]/.test(password)
    ? {
        note: "Letters outside plain English are hard to type on some devices, and a few programs don't accept them.",
      }
    : {};
};
