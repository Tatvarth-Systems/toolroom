const WIDTH = 960;
const HEIGHT = 640;

/** Draws a small market scene in many colors, so picture tools have something to show at once. */
export const drawSample = (): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const sky = context.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, "#5aa9d6");
  sky.addColorStop(1, "#f6e3c5");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "#6f9a5b";
  context.beginPath();
  context.ellipse(230, 440, 460, 150, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#47744a";
  context.beginPath();
  context.ellipse(800, 460, 420, 130, 0, 0, Math.PI * 2);
  context.fill();

  // The awning of the stall, with its shaded lower edge.
  for (let stripe = 0; stripe < 8; stripe += 1) {
    context.fillStyle = stripe % 2 ? "#fbf4e6" : "#c8442f";
    context.fillRect(160 + stripe * 80, 150, 80, 90);
    context.beginPath();
    context.arc(200 + stripe * 80, 240, 40, 0, Math.PI);
    context.fill();
  }
  context.fillStyle = "#6b4423";
  context.fillRect(170, 240, 16, 260);
  context.fillRect(774, 240, 16, 260);
  context.fillStyle = "#8a5a2e";
  context.fillRect(130, 440, 700, 200);
  context.fillStyle = "#a9713c";
  context.fillRect(130, 440, 700, 18);

  const crates = ["#d62f2f", "#6aa52b", "#f28c1c", "#f4cf2f", "#5e2a73"];
  crates.forEach((color, index) => {
    const left = 160 + index * 132;
    for (let row = 0; row < 3; row += 1)
      for (let column = 0; column < 4 - row; column += 1) {
        context.fillStyle = color;
        context.beginPath();
        context.arc(
          left + 20 + column * 28 + row * 14,
          426 - row * 24,
          15,
          0,
          Math.PI * 2,
        );
        context.fill();
        context.fillStyle = "rgb(255 255 255 / 0.35)";
        context.beginPath();
        context.arc(
          left + 15 + column * 28 + row * 14,
          421 - row * 24,
          4,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    context.fillStyle = "#fbf4e6";
    context.fillRect(left + 20, 490, 84, 46);
    context.fillStyle = color;
    context.fillRect(left + 32, 508, 60, 10);
  });
  return canvas;
};
