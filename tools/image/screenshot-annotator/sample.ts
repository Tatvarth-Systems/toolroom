/** Draws a window with a made-up order form, as something to mark up. */
export const makeScreenshotSample = async (): Promise<File> => {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 900;
  const context = canvas.getContext("2d")!;
  /** Draws a rounded area. */
  const area = (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    round = 10,
  ) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, round);
    context.fill();
  };
  /** Writes a line. */
  const write = (
    text: string,
    x: number,
    y: number,
    size = 22,
    color = "#1f2937",
    weight = 400,
  ) => {
    context.fillStyle = color;
    context.font = `${weight} ${size}px system-ui, sans-serif`;
    context.fillText(text, x, y);
  };
  area(0, 0, 1440, 900, "#f3f4f6", 0);
  area(0, 0, 1440, 70, "#1e3a5f", 0);
  write("Sample Shop", 40, 45, 26, "#ffffff", 700);
  write(
    "Orders     Products     Customers     Settings",
    330,
    44,
    20,
    "#dbe4ee",
  );
  write("Order 1042", 40, 135, 34, "#111827", 700);
  area(40, 170, 880, 400, "#ffffff");
  ["Item", "Quantity", "Price"].forEach((head, index) =>
    write(head, [80, 520, 740][index], 225, 20, "#6b7280", 600),
  );
  [
    ["Steel bottle, 1 litre", "2", "1,198.00"],
    ["Lunch box, 3 parts", "1", "749.00"],
    ["Cotton bag, large", "4", "996.00"],
  ].forEach((row, index) => {
    const y = 290 + index * 70;
    area(80, y - 40, 800, 2, "#e5e7eb", 0);
    row.forEach((cell, column) => write(cell, [80, 520, 740][column], y));
  });
  write("Total", 520, 530, 24, "#111827", 700);
  write("2,943.00", 740, 530, 24, "#111827", 700);
  area(960, 170, 440, 400, "#ffffff");
  write("Customer", 1000, 225, 24, "#111827", 700);
  write("Asha Example", 1000, 280);
  write("asha@example.com", 1000, 325);
  write("00000 00000", 1000, 370);
  write("12 Sample Street", 1000, 415);
  area(40, 610, 1360, 220, "#ffffff");
  write("Delivery", 80, 665, 24, "#111827", 700);
  area(80, 700, 560, 60, "#f9fafb");
  write("Courier, 3 to 5 days", 105, 738);
  area(1130, 700, 230, 60, "#15803d");
  write("Ship order", 1190, 738, 22, "#ffffff", 600);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  return new File([blob!], "order-page.png", { type: "image/png" });
};
