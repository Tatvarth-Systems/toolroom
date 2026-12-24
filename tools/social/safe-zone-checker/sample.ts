import { drawSample } from "@/tools/design/_kit/sample-picture";

import { SCREEN } from "../_kit/safe-zones";

/** Draws an upright picture whose lower text gets covered, so that the tool has something to find. */
export const makeUprightSample = async (): Promise<File> => {
  const canvas = document.createElement("canvas");
  canvas.width = SCREEN.width;
  canvas.height = SCREEN.height;
  const context = canvas.getContext("2d")!;
  const scene = drawSample();
  const wide = (scene.width / scene.height) * canvas.height;
  context.drawImage(scene, (canvas.width - wide) / 2, 0, wide, canvas.height);
  context.textAlign = "center";
  /** Writes one line on a dark strip. */
  const write = (text: string, y: number, size: number) => {
    context.font = `700 ${size}px sans-serif`;
    const width = context.measureText(text).width + size;
    context.fillStyle = "rgb(0 0 0 / 0.75)";
    context.fillRect(
      (canvas.width - width) / 2,
      y - size * 1.05,
      width,
      size * 1.5,
    );
    context.fillStyle = "#ffffff";
    context.fillText(text, canvas.width / 2, y);
  };
  write("Market day", 640, 96);
  write("Open until 9 pm", 1480, 72);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  return new File([blob!], "market-day.jpg", { type: "image/jpeg" });
};
