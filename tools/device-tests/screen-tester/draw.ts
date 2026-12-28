/** Draws a pattern in the real dots of the screen, not in the units of a page. */
export const drawPattern = (
  canvas: HTMLCanvasElement,
  kind: "checker" | "grid",
) => {
  const scale = window.devicePixelRatio;
  const width = Math.round(window.innerWidth * scale);
  const height = Math.round(window.innerHeight * scale);
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) return;
  if (kind === "checker") {
    const tile = pen.createImageData(2, 2);
    // Two white dots across from each other, two black ones.
    [255, 0, 0, 255].forEach((light, index) =>
      tile.data.set([light, light, light, 255], index * 4),
    );
    const small = document.createElement("canvas");
    small.width = 2;
    small.height = 2;
    small.getContext("2d")?.putImageData(tile, 0, 0);
    const pattern = pen.createPattern(small, "repeat");
    if (pattern) pen.fillStyle = pattern;
    pen.fillRect(0, 0, width, height);
    return;
  }
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "#fff";
  const step = Math.round(48 * scale);
  for (let x = 0; x < width; x += step) pen.fillRect(x, 0, 1, height);
  for (let y = 0; y < height; y += step) pen.fillRect(0, y, width, 1);
  // The outermost dots show whether the picture is cut off.
  pen.fillRect(width - 1, 0, 1, height);
  pen.fillRect(0, height - 1, width, 1);
};
