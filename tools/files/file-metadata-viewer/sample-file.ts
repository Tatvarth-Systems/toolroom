import { makeOfficeSample } from "../_kit/office-sample-file";

/** Makes files to try the tool with: a document with names in it, and a list. */
export const makeSamples = async (): Promise<File[]> => {
  const [document] = await makeOfficeSample("word");
  return [
    document.file,
    new File(
      ["Name,City,Amount\r\nAsha,Pune,1200\r\nRavi,Goa,900\r\n"],
      "Budget.csv",
    ),
  ];
};
