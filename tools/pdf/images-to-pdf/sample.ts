/** Draws a picture on the device. */
const draw = async (
  name: string,
  [width, height]: readonly [number, number],
  hue: number,
): Promise<File> => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d")!;
  const sky = pen.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, `hsl(${hue} 75% 55%)`);
  sky.addColorStop(1, `hsl(${hue + 40} 85% 85%)`);
  pen.fillStyle = sky;
  pen.fillRect(0, 0, width, height);
  for (let hill = 0; hill < 4; hill += 1) {
    pen.fillStyle = `hsl(${hue - 70} 35% ${58 - hill * 11}%)`;
    pen.beginPath();
    pen.moveTo(0, height);
    for (let x = 0; x <= width; x += 8)
      pen.lineTo(
        x,
        height *
          (0.52 + hill * 0.12 + Math.sin(x / (170 - hill * 25) + hill) * 0.05),
      );
    pen.lineTo(width, height);
    pen.fill();
  }
  pen.fillStyle = "#ffffff";
  pen.font = `600 ${Math.round(Math.min(width, height) / 12)}px sans-serif`;
  pen.fillText(name, width * 0.06, height * 0.14);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (made) => (made ? resolve(made) : reject(new Error("No picture"))),
      "image/jpeg",
      0.9,
    ),
  );
  return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
};

/** Makes a few pictures of different shapes to try the tool with. */
export const makeSamplePictures = (): Promise<File[]> =>
  Promise.all([
    draw("Sample 1", [1600, 1067], 205),
    draw("Sample 2", [1067, 1600], 265),
    draw("Sample 3", [1600, 1200], 325),
    draw("Sample 4", [1200, 1200], 25),
  ]);
