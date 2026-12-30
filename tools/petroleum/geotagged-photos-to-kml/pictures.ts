import { runJob } from "@/tools/image/_kit/run-job";

/** Longest side of a picture inside the KMZ; enough to see a site, small enough to email. */
const LONGEST = 800;

/** Makes a small JPEG of a photo, or gives undefined when it can't be opened. */
export const shrinkPhoto = async (
  file: File,
): Promise<Uint8Array | undefined> => {
  try {
    const bitmap = await createImageBitmap(file).catch(() =>
      // Most browsers can't open the photos of iPhones, but our worker can.
      runJob("open", { file }),
    );
    const canvas = document.createElement("canvas");
    try {
      const scale = Math.min(
        1,
        LONGEST / Math.max(bitmap.width, bitmap.height),
      );
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) return undefined;
      // JPEG has no transparency, which would turn black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    } finally {
      bitmap.close();
    }
    // A canvas writes no camera details, so the small copy holds none.
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", 0.8),
    );
    return blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
  } catch {
    return undefined;
  }
};
