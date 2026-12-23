/** Draws a logo on white, with a hole that is white as well. */
export const makeLogoSample = async (): Promise<File> => {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 900;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 1200, 900);
  context.lineWidth = 70;
  context.strokeStyle = "#0f766e";
  context.beginPath();
  context.arc(600, 360, 210, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#f59e0b";
  context.beginPath();
  context.moveTo(600, 240);
  context.lineTo(700, 430);
  context.lineTo(500, 430);
  context.fill();
  context.fillStyle = "#134e4a";
  context.font = "bold 130px sans-serif";
  context.textAlign = "center";
  context.fillText("Hillside", 600, 780);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  return new File([blob!], "logo.png", { type: "image/png" });
};
