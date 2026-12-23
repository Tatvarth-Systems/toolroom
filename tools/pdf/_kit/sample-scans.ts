import { PDFDocument } from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile } from "./document";

/** Sizes of an A4 sheet in points. */
const A4 = [595.28, 841.89] as const;

/** Dots per inch of the sample scans, which is what office scanners use. */
const DPI = 200;

type Pen = OffscreenCanvasRenderingContext2D;

/** Gives the same row of random-looking numbers every time. */
const createNoise = (seed: number) => {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
};

/** Draws a sheet as a scanner would see it, with off-white paper and grain, and adds it as a page. */
const addScan = async (
  document: PDFDocument,
  [width, height]: readonly [number, number],
  draw: (pen: Pen, width: number, height: number) => void,
  seed: number,
): Promise<void> => {
  const [w, h] = [width, height].map((side) => Math.round((side / 72) * DPI));
  const canvas = new OffscreenCanvas(w, h);
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.fillStyle = "#f7f5ef";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#262320";
  pen.strokeStyle = "#262320";
  draw(pen, w, h);
  const picture = pen.getImageData(0, 0, w, h);
  const noise = createNoise(seed);
  for (let at = 0; at < picture.data.length; at += 4) {
    const grain = noise() * 10 - 5;
    for (let channel = 0; channel < 3; channel += 1)
      picture.data[at + channel] += grain;
  }
  pen.putImageData(picture, 0, 0);
  const blob = await canvas.convertToBlob({
    type: "image/jpeg",
    quality: 0.92,
  });
  const image = await document.embedJpg(await blob.arrayBuffer());
  document
    .addPage([width, height])
    .drawImage(image, { x: 0, y: 0, width, height });
};

const WORDS =
  "the garden behind the old library opens early in spring and closes when the last leaves have fallen visitors may bring books but no dogs and are asked to leave the gate as they found it".split(
    " ",
  );

/** Writes a heading and some lines of text into a part of a sheet. */
const writeText = (
  pen: Pen,
  heading: string,
  [left, top, width]: readonly [number, number, number],
  lines: number,
  seed: number,
) => {
  const size = width / 26;
  pen.font = `600 ${size * 1.7}px Georgia, serif`;
  pen.fillText(heading, left, top);
  pen.font = `${size}px Georgia, serif`;
  const noise = createNoise(seed);
  for (let line = 0; line < lines; line += 1) {
    let text = "";
    while (
      pen.measureText(text).width <
      width * 0.92 - (line % 6 === 5 ? width * 0.4 : 0)
    )
      text += `${WORDS[Math.floor(noise() * WORDS.length)]} `;
    pen.fillText(text.trim(), left, top + size * (2.6 + line * 1.65), width);
  }
};

/** Draws a colorful landscape, which stands for a photo. */
const drawPhoto = (
  pen: Pen,
  [left, top, width, height]: readonly [number, number, number, number],
  hue: number,
) => {
  pen.save();
  pen.beginPath();
  pen.rect(left, top, width, height);
  pen.clip();
  const sky = pen.createLinearGradient(0, top, 0, top + height);
  sky.addColorStop(0, `hsl(${hue} 70% 55%)`);
  sky.addColorStop(1, `hsl(${hue + 150} 80% 82%)`);
  pen.fillStyle = sky;
  pen.fillRect(left, top, width, height);
  pen.fillStyle = "hsl(45 95% 65%)";
  pen.beginPath();
  pen.arc(left + width * 0.72, top + height * 0.3, height * 0.12, 0, 7);
  pen.fill();
  for (let ridge = 0; ridge < 4; ridge += 1) {
    pen.fillStyle = `hsl(${hue - 60 - ridge * 14} ${30 + ridge * 8}% ${52 - ridge * 10}%)`;
    pen.beginPath();
    pen.moveTo(left, top + height);
    for (let x = 0; x <= width; x += 6)
      pen.lineTo(
        left + x,
        top +
          height * (0.5 + ridge * 0.12) +
          Math.sin(x / (width / (9 - ridge)) + ridge * 2) * height * 0.07 +
          Math.sin(x / 19 + ridge) * height * 0.012,
      );
    pen.lineTo(left + width, top + height);
    pen.fill();
  }
  pen.restore();
};

/** Finishes a sample file. */
const finish = async (
  name: string,
  document: PDFDocument,
): Promise<OutputFile> => {
  document.setTitle(name.replace(/\.pdf$/, "").replaceAll("-", " "));
  return { name, data: await saveDocument(document) };
};

/** Makes a file of three scanned pages with color photos. */
export const makePhotoScan = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  for (const [index, heading] of ["Spring", "Summer", "Autumn"].entries())
    await addScan(
      document,
      A4,
      (pen, w, h) => {
        writeText(pen, heading, [w * 0.1, h * 0.1, w * 0.8], 4, index + 5);
        drawPhoto(
          pen,
          [w * 0.1, h * 0.31, w * 0.8, h * 0.35],
          200 + index * 45,
        );
        writeText(pen, "Notes", [w * 0.1, h * 0.7, w * 0.8], 8, index + 9);
      },
      index + 1,
    );
  return finish("sample-scan.pdf", document);
};

/** Makes a leaflet with photos on its pages and a see-through logo that all pages share. */
export const makeAlbum = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  /** Draws on a canvas and gives it as a file. */
  const draw = async (
    [width, height]: readonly [number, number],
    type: "image/jpeg" | "image/png",
    paint: (pen: Pen) => void,
  ) => {
    const canvas = new OffscreenCanvas(width, height);
    paint(canvas.getContext("2d")!);
    const blob = await canvas.convertToBlob({ type, quality: 0.9 });
    return blob.arrayBuffer();
  };
  const logo = await document.embedPng(
    await draw([400, 400], "image/png", (pen) => {
      pen.fillStyle = "#ea580c";
      pen.beginPath();
      pen.arc(200, 200, 180, 0, 7);
      pen.fill();
      pen.fillStyle = "#ffffff";
      pen.fillRect(130, 130, 140, 40);
      pen.fillRect(180, 130, 40, 160);
    }),
  );
  for (const hue of [205, 260, 320]) {
    const page = document.addPage([595.28, 841.89]);
    for (const [index, [width, height]] of (
      [
        [1200, 700],
        [560, 560],
      ] as const
    ).entries()) {
      const photo = await document.embedJpg(
        await draw([width, height], "image/jpeg", (pen) =>
          drawPhoto(pen, [0, 0, width, height], hue + index * 90),
        ),
      );
      page.drawImage(
        photo,
        index
          ? { x: 60, y: 170, width: 200, height: 200 }
          : { x: 60, y: 420, width: 475, height: 277 },
      );
    }
    page.drawText("Sample leaflet", { x: 130, y: 757, size: 24 });
    page.drawText("Photos drawn on your device.", { x: 290, y: 330, size: 12 });
    page.drawImage(logo, { x: 60, y: 735, width: 54, height: 54 });
  }
  return finish("sample-leaflet.pdf", document);
};

/** Makes a two-sided scan in which some backs are empty, one of them with specks and one with a page number. */
export const makeBlankScan = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  const kinds = ["text", "empty", "text", "specks", "text", "number"];
  for (const [index, kind] of kinds.entries())
    await addScan(
      document,
      A4,
      (pen, w, h) => {
        if (kind === "text")
          writeText(
            pen,
            `Letter ${index / 2 + 1}`,
            [w * 0.1, h * 0.12, w * 0.8],
            16,
            index,
          );
        if (kind === "specks") {
          const noise = createNoise(7);
          for (let speck = 0; speck < 30; speck += 1)
            pen.fillRect(noise() * w, noise() * h, 3, 3);
        }
        if (kind === "number") {
          pen.font = `${w / 50}px Georgia, serif`;
          pen.fillText(String(index + 1), w * 0.49, h * 0.94);
        }
      },
      index + 20,
    );
  return finish("sample-two-sided-scan.pdf", document);
};

/** Makes a scan of an open book: a cover, then two book pages on every sheet. */
export const makeBookScan = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  await addScan(
    document,
    [A4[1] / 2, A4[0]],
    (pen, w, h) => {
      drawPhoto(pen, [0, 0, w, h], 210);
      pen.fillStyle = "#fff";
      pen.font = `600 ${w / 9}px Georgia, serif`;
      pen.fillText("The Garden", w * 0.12, h * 0.2);
    },
    31,
  );
  for (let sheet = 0; sheet < 3; sheet += 1)
    await addScan(
      document,
      [A4[1], A4[0]],
      (pen, w, h) => {
        for (const side of [0, 1]) {
          const left = w * (0.06 + side * 0.5);
          const number = sheet * 2 + side + 2;
          writeText(
            pen,
            `Chapter ${number - 1}`,
            [left, h * 0.14, w * 0.38],
            20,
            number,
          );
          pen.fillText(String(number), left + w * 0.18, h * 0.95);
        }
        const fold = pen.createLinearGradient(w * 0.46, 0, w * 0.54, 0);
        fold.addColorStop(0, "rgb(60 50 40 / 0)");
        fold.addColorStop(0.5, "rgb(60 50 40 / 0.45)");
        fold.addColorStop(1, "rgb(60 50 40 / 0)");
        pen.fillStyle = fold;
        pen.fillRect(w * 0.46, 0, w * 0.08, h);
      },
      sheet + 32,
    );
  return finish("sample-book-scan.pdf", document);
};

/** Makes the two files a one-sided scanner gives for a stack of four sheets: all fronts, then all backs from the last to the first. */
export const makeSideScans = async (): Promise<OutputFile[]> => {
  /** Makes one of the two files. */
  const makeSide = async (name: string, numbers: readonly number[]) => {
    const document = await PDFDocument.create({ updateMetadata: false });
    for (const number of numbers)
      await addScan(
        document,
        A4,
        (pen, w, h) => {
          pen.font = `600 ${w / 4}px Georgia, serif`;
          pen.fillText(String(number), w * 0.1, h * 0.26);
          writeText(
            pen,
            number % 2 ? "Front side" : "Back side",
            [w * 0.1, h * 0.36, w * 0.8],
            10,
            number,
          );
        },
        number + 50,
      );
    return finish(name, document);
  };
  return [
    await makeSide("sample-fronts.pdf", [1, 3, 5, 7]),
    await makeSide("sample-backs.pdf", [8, 6, 4, 2]),
  ];
};

const LETTER = [
  "Dear Ms Sample,",
  "",
  "Thank you for your order of 14 March 2026. Two of the three",
  "parcels left our store this morning. The third one follows on",
  "Friday, because the blue lamp has to come from another town.",
  "",
  "You don't have to pay for the second delivery. If the lamp",
  "doesn't arrive by 27 March, please call 000 0123 and mention",
  "order number SL-20418.",
  "",
  "With kind regards,",
  "Sample Lamps",
];

const BILL = [
  ["Item", "Quantity", "Price", "Amount"],
  ["Desk lamp, white", "2", "1,150.00", "2,300.00"],
  ["Desk lamp, blue", "1", "1,150.00", "1,150.00"],
  ["Light bulb 9 W", "6", "95.50", "573.00"],
  ["Total", "", "", "4,023.00"],
];

/** Makes a scanned letter that lies a little crooked, and a bill that went through the scanner sideways. */
export const makeWordScan = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  document.setTitle("Sample scanned letter");
  await addScan(
    document,
    A4,
    (pen, width) => {
      pen.rotate(0.008);
      const size = width / 48;
      pen.font = `600 ${size * 1.8}px Georgia, serif`;
      pen.fillText("Sample Lamps", width * 0.12, width * 0.16);
      pen.font = `${size}px Georgia, serif`;
      LETTER.forEach((line, row) =>
        pen.fillText(line, width * 0.12, width * 0.27 + row * size * 1.7),
      );
    },
    11,
  );
  await addScan(
    document,
    [A4[1], A4[0]],
    (pen, width, height) => {
      // The sheet is upright, but the scanner saw it lying on its side.
      pen.translate(0, height);
      pen.rotate(-Math.PI / 2);
      const size = height / 48;
      const [left, top] = [height * 0.1, height * 0.3];
      const [wide, row] = [height * 0.8, size * 2.6];
      pen.font = `600 ${size * 1.8}px Arial, sans-serif`;
      pen.fillText("Bill SL-20418", left, height * 0.16);
      pen.font = `${size}px Arial, sans-serif`;
      pen.fillText("For Asha Sample, 12 Example Street", left, height * 0.21);
      pen.lineWidth = size / 12;
      const edges = [0, 0.44, 0.6, 0.8, 1].map((share) => left + wide * share);
      BILL.forEach((cells, index) => {
        const y = top + index * row;
        pen.font = `${index % 4 ? 400 : 600} ${size}px Arial, sans-serif`;
        pen.strokeRect(left, y, wide, row);
        cells.forEach((cell, column) => {
          pen.textAlign = column ? "right" : "left";
          pen.fillText(
            cell,
            column ? edges[column + 1] - size * 0.6 : left + size * 0.6,
            y + row * 0.64,
          );
        });
      });
      pen.textAlign = "left";
      for (const edge of edges.slice(1, -1)) {
        pen.beginPath();
        pen.moveTo(edge, top);
        pen.lineTo(edge, top + row * BILL.length);
        pen.stroke();
      }
      pen.fillText(
        "Please pay within 15 days. All names and amounts are made up.",
        left,
        top + row * (BILL.length + 1.4),
      );
    },
    12,
  );
  return { name: "sample-scan.pdf", data: await saveDocument(document) };
};
