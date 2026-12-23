import { openOffice, type Office } from "../_kit/office";
import { listPages } from "../_kit/office-pictures";
import { explainProblem, Problem } from "../_kit/problems";
import { splitName } from "../_kit/safe-path";
import type { Failure, Report } from "../_kit/types";
import { changeAttribute, findAll } from "../_kit/xml";
import {
  hasElement,
  isGuarded,
  withoutElement,
  type Unprotected,
  type Workbook,
} from "./logic";

/** Opens a workbook, or says why it can't be changed here. */
const openWorkbook = async (file: File): Promise<Office> => {
  const office = await openOffice(file);
  if (office.kind !== "excel")
    throw new Problem(
      "This isn't an Excel file. Choose one that ends in .xlsx or .xlsm.",
    );
  if (office.binary)
    throw new Problem(
      "This workbook has Excel's binary format. Save it as .xlsx or .xlsm in Excel first.",
    );
  return office;
};

/** Finds out what is protected and hidden in a workbook. */
const inspect = async (file: File): Promise<Workbook> => {
  const office = await openWorkbook(file);
  const xml = await office.readXml(office.main);
  const sheets = [];
  for (const { key, name, hidden } of await listPages(office))
    sheets.push({
      name,
      hidden,
      protected: hasElement(
        await (await office.read(key)).text(),
        "sheetProtection",
      ),
    });
  return {
    name: file.name,
    sheets,
    structure: findAll(xml, "workbookProtection").length > 0,
    writeLock: findAll(xml, "fileSharing").length > 0,
    signed: office.signed,
    macros: office.parts().some((key) => key.endsWith("vbaproject.bin")),
  };
};

/** Looks into several workbooks. */
export const inspectWorkbooks = async ({
  files,
}: {
  files: readonly File[];
}): Promise<{ books: Workbook[]; failed: Failure[] }> => {
  const books: Workbook[] = [];
  const failed: Failure[] = [];
  for (const file of files)
    try {
      books.push(await inspect(file));
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
  return { books, failed };
};

/** Saves a workbook without its protection. */
const unprotect = async (file: File, show: boolean) => {
  const office = await openWorkbook(file);
  let text = await (await office.read(office.main)).text();
  for (const name of ["workbookProtection", "fileSharing"])
    text = withoutElement(text, name);
  office.write(office.main, new Blob([text]));
  if (show) {
    const xml = await office.readXml(office.main);
    for (const sheet of findAll(xml, "sheet"))
      changeAttribute(sheet, "state", undefined);
    office.write(office.main, xml);
  }
  for (const { key } of await listPages(office)) {
    const sheet = await (await office.read(key)).text();
    if (hasElement(sheet, "sheetProtection"))
      office.write(key, new Blob([withoutElement(sheet, "sheetProtection")]));
  }
  const [stem, ending] = splitName(file.name);
  return office.save(`${stem}-unprotected${ending}`);
};

/** Takes sheet and workbook protection off workbooks, and shows hidden sheets on request. */
export const unprotectWorkbooks = async (
  { files, show }: { files: readonly File[]; show: boolean },
  report?: Report,
): Promise<Unprotected> => {
  const result: Unprotected = { made: [], failed: [] };
  for (const [index, file] of files.entries()) {
    try {
      const book = await inspect(file);
      // Files with nothing to take off would only be copied.
      if (isGuarded(book) || (show && book.sheets.some(({ hidden }) => hidden)))
        result.made.push(await unprotect(file, show));
    } catch (problem) {
      result.failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    report?.(index + 1, files.length);
  }
  return result;
};
