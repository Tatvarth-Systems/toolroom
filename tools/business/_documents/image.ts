/** Longest side kept for logos and signatures: sharp in print, small enough to store. */
const MAX_SIDE = 600;

/** Image types every browser can open from a file. */
export const IMAGE_TYPES = "image/png,image/jpeg,image/webp";

/** Reads a picture from the visitor's device, shrinks it if needed and returns it as a PNG data URL. */
export const readImage = async (file: File): Promise<string> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/png");
};
