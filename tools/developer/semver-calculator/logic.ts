import {
  coerce,
  compareBuild,
  diff,
  inc,
  minVersion,
  parse,
  Range,
  satisfies,
  type Comparator,
  type SemVer,
} from "semver";

import { failure, success, type Result } from "../_kit/result";

export const BUMPS = ["patch", "minor", "major", "prerelease"] as const;
export type Bump = (typeof BUMPS)[number];

/** Reads a version, suggesting a full one for input such as 1.2. */
export const readVersion = (text: string): Result<SemVer> => {
  const version = parse(text.trim());
  if (version) return success(version);
  const guess = coerce(text)?.version;
  return failure(
    guess
      ? `"${text.trim()}" isn't a full version. Did you mean ${guess}?`
      : "Enter a version with three numbers, such as 1.4.2.",
  );
};

/** Lists what each kind of release makes of a version. */
export const bumpVersion = (
  version: SemVer,
  identifier: string,
): Record<Bump, string> =>
  Object.fromEntries(
    BUMPS.map((bump) => [
      bump,
      inc(version.version, bump, identifier || "beta") ?? "",
    ]),
  ) as Record<Bump, string>;

/** Says which of two versions is newer and how they differ. */
export const compareVersions = (a: SemVer, b: SemVer): string => {
  const order = a.compare(b);
  if (!order)
    return a.build.join() === b.build.join()
      ? "They are the same version."
      : "They count as the same version. The part after + is only a label.";
  const [newer, older] = order > 0 ? [a, b] : [b, a];
  if (!newer.compareMain(older))
    return `${newer.version} is newer than ${older.version}. It is ${
      newer.prerelease.length
        ? "a step between pre-releases"
        : "the step from a pre-release to the finished release"
    }.`;
  const kind = diff(newer, older)?.replace("pre", "");
  const change =
    kind === "major"
      ? "a major change, so expect something to break"
      : kind === "patch"
        ? "a patch, which should only fix bugs"
        : newer.major === 0
          ? // Below 1.0.0 the usual promise doesn't hold.
            "a minor change, but below 1.0.0 that may break things"
          : "a minor change, which should add features without breaking anything";
  return `${newer.version} is newer than ${older.version}. It is ${change}.`;
};

/** Writes one limit of a range in words; -0 at the end only keeps pre-releases of the next version out. */
const describeLimit = ({ operator, semver }: Comparator): string => {
  const version = semver.version.replace(/-0$/, "");
  if (operator === ">=") return `${version} or newer`;
  if (operator === ">") return `newer than ${version}`;
  if (operator === "<") return `below ${version}`;
  if (operator === "<=") return `up to ${version}`;
  return `exactly ${version}`;
};

export type RangeInfo = {
  /** The range in plain words. */
  words: string;
  /** The range written with only >=, < and similar signs. */
  plain: string;
  lowest?: string;
  range: Range;
};

/** Reads an npm version range such as ^1.2.3 and explains it. */
export const readRange = (text: string): Result<RangeInfo> => {
  let range: Range;
  try {
    range = new Range(text.trim());
  } catch {
    return failure(
      "This isn't a range npm understands. Try ^1.2.3, ~1.2.3, 1.x or >=1.2.0 <2.0.0.",
    );
  }
  const words = range.set.map((limits) => {
    const useful = limits.filter((limit) => limit.value);
    if (!useful.length) return "any version";
    if (useful.some((limit) => limit.value === "<0.0.0-0"))
      return "no version at all";
    return useful.map(describeLimit).join(", but ");
  });
  return success({
    words: words.join("; or "),
    plain: range.range || "*",
    lowest: minVersion(range)?.version,
    range,
  });
};

export type VersionCheck = {
  text: string;
  version?: string;
  fits: boolean;
  /** Why a version is left out, when the numbers alone don't explain it. */
  reason?: string;
};

/** Tests a list of versions against a range, newest first, with unreadable ones at the end. */
export const checkVersions = (text: string, range: Range): VersionCheck[] => {
  const items = [...new Set(text.split(/[\s,;"']+/).filter(Boolean))].map(
    (item) => ({ item, version: parse(item) }),
  );
  const known = items
    .flatMap(({ item, version }) => (version ? [{ item, version }] : []))
    .sort((a, b) => compareBuild(b.version, a.version));
  return [
    ...known.map(({ item, version }) => {
      const fits = satisfies(version, range);
      const hidden =
        !fits &&
        version.prerelease.length > 0 &&
        satisfies(version, range, { includePrerelease: true });
      return {
        text: item,
        version: version.version,
        fits,
        reason: hidden
          ? "Pre-releases are left out unless the range names one of the same version"
          : undefined,
      };
    }),
    ...items
      .filter(({ version }) => !version)
      .map(({ item }) => ({
        text: item,
        fits: false,
        reason: "Not a full version",
      })),
  ];
};
