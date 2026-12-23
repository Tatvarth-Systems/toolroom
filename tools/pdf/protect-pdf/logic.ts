import { keepPages } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { Problem } from "../_kit/problems";
import { readStructure } from "../_kit/structure";
import {
  dropArchiveClaim,
  readArchiveClaim,
  readPacket,
  writePacket,
} from "../_kit/xmp";
import { NO_LIMITS, type Limits } from "./limits";

export type ProtectInput = {
  files: readonly { source: Source; name: string }[];
  /** Asked for when the file is opened. */
  password?: string;
  /** Lifts the limits. */
  owner?: string;
  limits?: Limits;
};

/** Makes a password that nobody knows. */
const makeSecret = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

/** Brings a password into the form that PDF programs agree on, so that é is the same however it was typed. */
const settle = (password: string | undefined): string | undefined =>
  password?.normalize("NFKC") || undefined;

/** Encrypts files with AES-256, then opens each new one to make sure that the password works. */
export const protectPdfs = async (
  { files, password, owner, limits = NO_LIMITS }: ProtectInput,
  report?: Report,
): Promise<OutputFile[]> => {
  const made: OutputFile[] = [];
  const userPassword = settle(password);
  for (const [index, { source, name }] of files.entries()) {
    report?.(index, files.length);
    const document = keepPages(readStructure(await openDocument(source)));
    const packet = readPacket(document);
    // The archive standard forbids encryption, so the claim would no longer be true.
    if (readArchiveClaim(packet))
      writePacket(document, dropArchiveClaim(packet));
    document.encrypt({
      userPassword,
      // With the same password for both, everyone who can open the file could lift the limits.
      ownerPassword: settle(owner) ?? makeSecret(),
      permissions: {
        printing: { high: "highResolution", low: "lowResolution", none: false }[
          limits.printing
        ] as "highResolution" | "lowResolution" | false,
        copying: limits.copying,
        modifying: limits.changing,
        documentAssembly: limits.changing,
        annotating: limits.commenting,
        fillingForms: limits.filling,
        contentAccessibility: true,
      },
    });
    const count = document.getPageCount();
    const data = await saveDocument(document);
    const again = await openDocument({
      file: new Blob([data]),
      password: userPassword,
    });
    if (again.getPageCount() !== count)
      throw new Problem(
        "The protected file couldn't be opened again, so it wasn't saved. Please try another password.",
      );
    made.push({ name, data });
  }
  return made;
};
