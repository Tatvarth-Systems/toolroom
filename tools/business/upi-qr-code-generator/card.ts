import { qrGrid, qrRuns } from "@/lib/qr";

const WIDTH = 1000;
const QR_TOP = 190;
const QR_SIZE = 800;

/** Shrinks the font until the text fits, then draws it centred. */
const drawCentred = (
  context: CanvasRenderingContext2D,
  text: string,
  y: number,
  size: number,
  weight: number,
) => {
  let fitted = size;
  do {
    context.font = `${weight} ${fitted}px system-ui, sans-serif`;
    fitted -= 2;
  } while (context.measureText(text).width > WIDTH - 120 && fitted > 18);
  context.fillText(text, WIDTH / 2, y);
};

/** Draws the payment card as a PNG: name above, QR code, then the UPI ID and any fixed amount. */
export const cardPng = (
  link: string,
  name: string,
  caption: string,
): Promise<Blob> => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = QR_TOP + QR_SIZE + 130;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const grid = qrGrid(link);
  // Whole pixels per square keep the edges sharp.
  const unit = Math.floor(QR_SIZE / grid.length);
  const size = unit * grid.length;
  const left = Math.round((WIDTH - size) / 2);
  const top = QR_TOP + Math.round((QR_SIZE - size) / 2);
  context.fillStyle = "#000000";
  for (const run of qrRuns(grid)) {
    context.fillRect(
      left + run.x * unit,
      top + run.y * unit,
      run.length * unit,
      unit,
    );
  }
  context.textAlign = "center";
  context.textBaseline = "middle";
  drawCentred(context, name, 110, 64, 600);
  drawCentred(context, caption, QR_TOP + QR_SIZE + 50, 40, 400);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png",
    );
  });
};
