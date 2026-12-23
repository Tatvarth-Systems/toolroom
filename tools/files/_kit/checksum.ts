import { updateCrc } from "./crc";
import { calmReport, CHUNK } from "./same-bytes";
import type { Report } from "./types";

/** Works out the CRC-32 checksum of files as if they were one, in eight hexadecimal digits. */
export const checksumOf = async (
  { files }: { files: readonly Blob[] },
  report?: Report,
): Promise<string> => {
  const total = files.reduce((sum, { size }) => sum + size, 0);
  const tell = calmReport(report);
  let crc = 0;
  let done = 0;
  for (const file of files)
    for (let start = 0; start < file.size; start += CHUNK) {
      const bytes = new Uint8Array(
        await file.slice(start, start + CHUNK).arrayBuffer(),
      );
      crc = updateCrc(crc, bytes);
      done += bytes.length;
      tell(done, total);
    }
  return crc.toString(16).toUpperCase().padStart(8, "0");
};
