/** Draws on a new canvas and gives it as a JPG file. */
const drawFile = async (
  name: string,
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
): Promise<File> => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.95),
  );
  return new File([blob!], name, { type: "image/jpeg" });
};

/** Draws a simple figure in front of a light wall, to try the ID photo tools on. */
export const makePortraitSample = (): Promise<File> =>
  drawFile("portrait.jpg", 1500, 1800, (context) => {
    /** Fills an oval. */
    const oval = (
      color: string,
      x: number,
      y: number,
      across: number,
      down: number,
    ) => {
      context.fillStyle = color;
      context.beginPath();
      context.ellipse(x, y, across, down, 0, 0, Math.PI * 2);
      context.fill();
    };
    context.fillStyle = "#f4f4f2";
    context.fillRect(0, 0, 1500, 1800);
    oval("#2f5d8a", 750, 1800, 560, 430);
    context.fillStyle = "#b9835a";
    context.fillRect(640, 1150, 220, 280);
    oval("#2b211c", 750, 760, 370, 440);
    oval("#c99268", 750, 860, 310, 410);
    oval("#c99268", 435, 880, 45, 80);
    oval("#c99268", 1065, 880, 45, 80);
    for (const x of [630, 870]) {
      oval("#ffffff", x, 830, 52, 28);
      oval("#2b211c", x, 830, 24, 24);
      context.fillStyle = "#2b211c";
      context.fillRect(x - 60, 755, 120, 16);
    }
    oval("#b57d54", 750, 955, 38, 30);
    oval("#9c4f45", 750, 1080, 95, 22);
  });

/** Draws a signature on paper in uneven light, like a photo from a phone. */
export const makeSignatureSample = (): Promise<File> =>
  drawFile("signature.jpg", 1600, 800, (context) => {
    const light = context.createLinearGradient(0, 0, 1600, 800);
    light.addColorStop(0, "#e9e6de");
    light.addColorStop(1, "#b9b5ab");
    context.fillStyle = light;
    context.fillRect(0, 0, 1600, 800);
    context.strokeStyle = "#1d2b6b";
    context.lineWidth = 11;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(330, 520);
    context.bezierCurveTo(400, 160, 520, 180, 470, 420);
    context.bezierCurveTo(440, 580, 350, 560, 420, 460);
    context.bezierCurveTo(500, 350, 560, 380, 560, 480);
    context.bezierCurveTo(580, 540, 640, 380, 670, 400);
    context.bezierCurveTo(690, 420, 650, 520, 710, 500);
    context.bezierCurveTo(780, 460, 800, 180, 830, 220);
    context.bezierCurveTo(850, 280, 780, 480, 820, 500);
    context.bezierCurveTo(880, 520, 900, 380, 940, 400);
    context.bezierCurveTo(970, 430, 900, 520, 980, 500);
    context.bezierCurveTo(1060, 470, 1100, 400, 1240, 380);
    context.moveTo(400, 610);
    context.quadraticCurveTo(800, 540, 1200, 590);
    context.stroke();
  });
