import {
  sampleDocument,
  samplePresentation,
  sampleWorkbook,
} from "./office-sample";
import { runJob } from "./run-job";
import type { PlacedFile } from "./types";

/** Makes a Word, Excel or PowerPoint file to try a tool with, with large photos where the format has some. */
export const makeOfficeSample = async (
  kind: "word" | "powerpoint" | "excel",
): Promise<PlacedFile[]> => {
  const { makeSampleFile } = await import("@/tools/image/_kit/sample");
  const pictures =
    kind === "excel"
      ? []
      : [
          await makeSampleFile("market.jpg"),
          await makeSampleFile("market.png", "image/png"),
        ];
  const [name, files] = {
    word: () => ["Goa trip.docx", sampleDocument(pictures)] as const,
    powerpoint: () => ["Goa trip.pptx", samplePresentation(pictures)] as const,
    excel: () => ["Goa budget.xlsx", sampleWorkbook()] as const,
  }[kind]();
  const { data } = await runJob("zip", { files, name, compress: true });
  return [{ path: name, file: new File([data], name) }];
};
