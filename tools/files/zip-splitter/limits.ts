import { failure, success, type Result } from "@/tools/developer/_kit/result";

/** Mail programs and disks don't agree on what a megabyte is; the smaller one is always safe. */
const MB = 1_000_000;

export const LIMITS = [
  { value: "email", label: "For email (18 MB)" },
  { value: "5", label: "5 MB" },
  { value: "10", label: "10 MB" },
  { value: "50", label: "50 MB" },
  { value: "100", label: "100 MB" },
  { value: "custom", label: "Another size" },
] as const;

export type LimitChoice = (typeof LIMITS)[number]["value"];

/** Turns the chosen or typed size into bytes. */
export const readLimit = (
  choice: LimitChoice,
  custom: string,
): Result<number> => {
  if (choice === "email") return success(18 * MB);
  const typed = choice === "custom" ? custom.trim().replace(",", ".") : choice;
  const size = Number(typed);
  return typed && Number.isFinite(size) && size >= 0.1
    ? success(Math.floor(size * MB))
    : failure("Enter a size of at least 0.1 MB.");
};
