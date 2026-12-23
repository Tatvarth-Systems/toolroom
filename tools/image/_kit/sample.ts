import { drawSample } from "@/tools/design/_kit/sample-picture";

/** Makes a file from a drawn market scene, large and with fine grain like a photo from a phone. */
export const makeSampleFile = async (
  name = "market.jpg",
  type = "image/jpeg",
): Promise<File> => {
  const drawing = drawSample();
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1600;
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(drawing, 0, 0, canvas.width, canvas.height);
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = (Math.random() + Math.random() - 1) * 5;
    for (let c = 0; c < 3; c += 1) image.data[i + c] += grain;
  }
  context.putImageData(image, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.95),
  );
  return new File([blob!], name, { type });
};
