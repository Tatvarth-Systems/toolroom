import { openOffice, type Office } from "../_kit/office";
import { findPictures, listPages } from "../_kit/office-pictures";
import { explainProblem } from "../_kit/problems";
import { safeName, splitName, uniquePaths } from "../_kit/safe-path";
import type { Failure, Report } from "../_kit/types";
import { kindOf, type Found } from "./logic";

/** MIME types that a page needs to show a picture. */
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  svg: "image/svg+xml",
  tif: "image/tiff",
};

/** Names for parts that aren't a slide or a sheet, by their path. */
const NAMES: readonly (readonly [RegExp, string])[] = [
  [/^word\/document/, "Document"],
  [/\/(header|footer)\d*\.xml$/, "Header or footer"],
  [/\/(footnotes|endnotes)\.xml$/, "Notes"],
  [/\/numbering\.xml$/, "Bullet"],
  [/\/slide(layout|master)s\//, "Slide design"],
  [/\/(notesslides|notesmasters|handoutmasters)\//, "Speaker notes"],
  [/\/theme\//, "Theme"],
  [/^docprops\//, "Preview"],
];

/** Finds the places from which a part can be reached, going back link by link to a slide, sheet or named part. */
const placesOf = (
  key: string,
  parents: ReadonlyMap<string, readonly string[]>,
  pages: ReadonlyMap<string, string>,
): string[] => {
  const seen = new Set([key]);
  const places = new Set<string>();
  for (const one of seen) {
    const name = pages.get(one) ?? NAMES.find(([path]) => path.test(one))?.[1];
    if (name && one !== key) places.add(name);
    else for (const parent of parents.get(one) ?? []) seen.add(parent);
  }
  return [...places];
};

/** Collects the pictures of a Word, Excel or PowerPoint file in the order in which they are shown. */
const fromOffice = async (
  office: Office,
): Promise<{ key: string; places: string[] }[]> => {
  const pages = office.kind === "word" ? [] : await listPages(office);
  const names = new Map(pages.map(({ key, name }) => [key, name]));
  const parts = office.parts();
  const parents = new Map<string, string[]>();
  for (const from of ["", ...parts])
    for (const { target, outside } of office.relations(from))
      if (!outside) parents.set(target, [...(parents.get(target) ?? []), from]);

  // Each sheet is followed by its drawings, so that pictures keep the order of the sheets.
  const order = [office.main, ...pages.map(({ key }) => key)].flatMap((key) => [
    key,
    ...office
      .relations(key)
      .filter(({ type }) => type === "drawing")
      .map(({ target }) => target),
  ]);
  const sources = [...new Set([...order, ...parts])].filter((key) =>
    parts.includes(key),
  );
  const { pictures } = await findPictures(office, sources);
  const found = new Set(pictures.map(({ key }) => key));
  for (const from of sources)
    for (const { type, target, outside } of office.relations(from))
      if (
        !outside &&
        parts.includes(target) &&
        (/^(video|audio|media|hdphoto)$/.test(type) ||
          (type === "image" && /\/media\//.test(target)))
      )
        found.add(target);
  return [...found].map((key) => ({
    key,
    places: placesOf(key, parents, names),
  }));
};

/** Takes everything that can be seen or heard out of one file. */
const extractOne = async (file: File, folder: string): Promise<Found[]> => {
  const office = await openOffice(file);
  const items =
    office.kind === "open"
      ? office
          .parts()
          .filter((key) => /^(pictures|media)\/[^/]+$/.test(key))
          .map((key) => ({ key, places: [] }))
      : await fromOffice(office);
  const counts = new Map<string, number>();
  const found: Found[] = [];
  for (const { key, places } of items) {
    const [place = "Picture"] = places;
    const number = (counts.get(place) ?? 0) + 1;
    counts.set(place, number);
    const ending = key.split(".").pop()!;
    const name = safeName(
      `${place} - ${String(number).padStart(2, "0")}.${ending}`,
    );
    const data = await office.read(key);
    found.push({
      path: `${folder}${name}`,
      file: new File([data], name, {
        type: TYPES[ending] ?? `image/${ending}`,
        lastModified: file.lastModified,
      }),
      places,
      kind: kindOf(key),
    });
  }
  return found;
};

/** Takes the pictures, videos and sounds out of Office files. */
export const extractPictures = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<{ found: Found[]; failed: Failure[] }> => {
  const found: Found[] = [];
  const failed: Failure[] = [];
  const folders = uniquePaths(files.map(({ name }) => splitName(name)[0]));
  for (const [index, file] of files.entries()) {
    try {
      found.push(
        ...(await extractOne(
          file,
          files.length > 1 ? `${safeName(folders[index])}/` : "",
        )),
      );
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    report?.(index + 1, files.length);
  }
  const paths = uniquePaths(found.map(({ path }) => path));
  return {
    found: found.map((one, index) => ({ ...one, path: paths[index] })),
    failed,
  };
};
