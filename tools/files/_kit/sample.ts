import type { PlacedFile } from "./types";

const SAMPLES: readonly (readonly [path: string, text: string])[] = [
  [
    "Goa trip/Packing list.txt",
    "Sunscreen\nSwimwear\nPower bank\nTickets\nMedicine\n",
  ],
  [
    "Goa trip/Budget.csv",
    "Item,Amount\nTrain,3200\nHotel,9800\nFood,4500\nScooter,1600\n",
  ],
  [
    "Goa trip/Day 1/Plan.txt",
    "Arrive in Margao at 9:40\nBreakfast near the station\nCheck in at noon\nColva beach in the evening\n",
  ],
  [
    "Goa trip/Day 2/Plan.txt",
    "Old Goa churches\nLunch in Panaji\nFerry to Divar island\n",
  ],
  [
    "Goa trip/Map.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect width="240" height="160" fill="#e0f2fe"/><path d="M90 0c10 40-14 60-4 90s-6 50 4 70h150V0z" fill="#d9f99d"/><path d="M96 20c30 30 20 70 60 110" fill="none" stroke="#ea580c" stroke-width="4" stroke-dasharray="8 6"/><circle cx="96" cy="20" r="7" fill="#0e7490"/><circle cx="156" cy="130" r="7" fill="#0e7490"/></svg>',
  ],
];

/** Makes a small folder to try a tool with. */
export const sampleFiles = (): PlacedFile[] =>
  SAMPLES.map(([path, text]) => ({
    path,
    file: new File([text], path.split("/").pop()!, {
      lastModified: new Date(2026, 10, 14, 18, 30).getTime(),
    }),
  }));
