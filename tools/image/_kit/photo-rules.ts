/** The day on which every rule below was compared with its source. */
export const RULES_CHECKED = "2026-12-23";

type Source = { label: string; url: string };

export type FileKind = "photo" | "signature" | "thumb" | "declaration";

/** What a form wants of one uploaded file. */
export type FileRule = {
  kind: FileKind;
  /** Pixels to make. */
  width: number;
  height: number;
  /** Whether the source names pixels or a size. Otherwise a usual size is taken. */
  isStated: boolean;
  /** File size in KB. */
  least: number;
  most: number;
  dpi?: number;
  /** Share of the height that the face should take up. */
  face?: readonly [low: number, high: number];
  /** What the rules ask for, in short sentences. */
  asks: readonly string[];
};

export type FormRule = {
  id: string;
  name: string;
  source: Source;
  /** Something to know before starting, such as a photo taken on the spot. */
  notice?: string;
  files: readonly FileRule[];
};

const WHITE = "White background.";
const LIVE_TOO =
  "You will also take a live photo in the form. It should look like the one you upload.";

/** A photo for the exams of the National Testing Agency, which names no pixels. */
const NTA_PHOTO: FileRule = {
  kind: "photo",
  width: 413,
  height: 531,
  isStated: false,
  least: 10,
  most: 200,
  face: [0.75, 0.85],
  asks: ["80% of the picture is your face, with both ears visible.", WHITE],
};

/** A signature for those exams. */
const ntaSignature = (most: number): FileRule => ({
  kind: "signature",
  width: 600,
  height: 200,
  isStated: false,
  least: 10,
  most,
  asks: ["Clearly legible, on white paper."],
});

/** Upload rules of large Indian exams, from the notices named as sources; other websites repeat outdated numbers, so leave out what can't be confirmed there. */
export const EXAMS: readonly FormRule[] = [
  {
    id: "ssc",
    name: "SSC (CHSL, GD, JE 2026)",
    source: {
      label: "SSC notice for CHSL 2026",
      url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2026.pdf",
    },
    notice:
      "SSC takes your photo with the camera while you fill in the form. A photo of a photo is rejected, so there is only the signature to prepare. Take off glasses and cap before you start.",
    files: [
      {
        kind: "signature",
        width: 709,
        height: 236,
        isStated: true,
        least: 10,
        most: 20,
        dpi: 300,
        asks: [
          "About 6 cm wide and 2 cm high.",
          "Not blurred and not tiny, or the form is rejected.",
        ],
      },
    ],
  },
  {
    id: "upsc",
    name: "UPSC (2026 notices)",
    source: {
      label: "UPSC instructions for photo and signature",
      url: "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
    },
    notice: LIVE_TOO,
    files: [
      {
        kind: "photo",
        width: 700,
        height: 900,
        isStated: false,
        least: 20,
        most: 200,
        face: [0.75, 0.85],
        asks: [
          "Your face covers at least three quarters of the photo.",
          "Plain white background, both ears visible.",
          "Not signed. Name the file “photo”.",
        ],
      },
      {
        kind: "signature",
        width: 450,
        height: 500,
        isStated: true,
        least: 20,
        most: 100,
        asks: [
          "Sign three times, one below the other, with space between.",
          "Black ink on plain white paper, all three in one picture.",
          "Name the file “signature”.",
        ],
      },
    ],
  },
  {
    id: "ibps",
    name: "IBPS forms (banks, RBI)",
    source: {
      label: "Scanning guideline on the IBPS portal",
      url: "https://ibpsreg.ibps.in/rbijeapr26/uploads/loadpdf.php?file=k7m5p+fQ15e6vNTdxsrV3JucmdWyp5rXppSo3aRx&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D",
    },
    notice: LIVE_TOO,
    files: [
      {
        kind: "photo",
        width: 200,
        height: 230,
        isStated: true,
        least: 20,
        most: 50,
        asks: [
          "Recent, in color, against a light and preferably white background.",
        ],
      },
      {
        kind: "signature",
        width: 140,
        height: 60,
        isStated: true,
        least: 10,
        most: 20,
        asks: ["Black ink on white paper, not in capital letters."],
      },
      {
        kind: "thumb",
        width: 240,
        height: 240,
        isStated: true,
        least: 20,
        most: 50,
        dpi: 200,
        asks: ["Left thumb, black or blue ink on white paper."],
      },
      {
        kind: "declaration",
        width: 800,
        height: 400,
        isStated: true,
        least: 50,
        most: 100,
        dpi: 200,
        asks: [
          "Written by your own hand in English, black ink, not in capital letters.",
        ],
      },
    ],
  },
  {
    id: "jee",
    name: "JEE (Main) 2027",
    source: {
      label: "JEE (Main) 2027 information bulletin",
      url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
    },
    notice: LIVE_TOO,
    files: [NTA_PHOTO, ntaSignature(100)],
  },
  {
    id: "neet",
    name: "NEET (UG) 2026",
    source: {
      label: "NEET (UG) 2026 information bulletin",
      url: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf",
    },
    notice: `${LIVE_TOO} Scans of the fingers and thumbs of both hands are needed as well: one JPG, 10 to 200 KB.`,
    files: [NTA_PHOTO, ntaSignature(100)],
  },
  {
    id: "cuet",
    name: "CUET (UG) 2026",
    source: {
      label: "CUET (UG) 2026 information bulletin",
      url: "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf",
    },
    notice: LIVE_TOO,
    files: [NTA_PHOTO, ntaSignature(50)],
  },
  {
    id: "ugc-net",
    name: "UGC-NET December 2026",
    source: {
      label: "UGC-NET December 2026 information bulletin",
      url: "https://cdnbbsr.s3waas.gov.in/s301eee509ee2f68dc6014898c309e86bf/uploads/2026/10/202610161905649093.pdf",
    },
    notice: LIVE_TOO,
    files: [NTA_PHOTO, ntaSignature(50)],
  },
  {
    id: "gate",
    name: "GATE 2027",
    source: {
      label: "GATE 2027 photograph and signature",
      url: "https://gate2027.iitm.ac.in/photograph_and_signature",
    },
    files: [
      {
        kind: "photo",
        width: 490,
        height: 630,
        isStated: true,
        least: 5,
        most: 600,
        face: [0.6, 0.7],
        asks: [
          "Your face covers 60 to 70% of the photo.",
          "Plain white background, no glare on glasses.",
        ],
      },
      {
        kind: "signature",
        width: 540,
        height: 180,
        isStated: true,
        least: 3,
        most: 300,
        asks: [
          "Black or dark blue ink, filling 70 to 80% of the picture.",
          "Not in capital letters.",
        ],
      },
    ],
  },
];

/** What a country wants of a passport or visa photo. */
export type PassportRule = {
  id: string;
  name: string;
  /** Size of the print in millimeters. */
  print: { width: number; height: number };
  /** Head from chin to crown as a share of the height of the photo. */
  head: readonly [low: number, high: number];
  /** For uploads: pixels, and file size in KB where there is a limit. */
  digital: { width: number; height: number; least?: number; most?: number };
  background: string;
  notes: readonly string[];
  source: Source;
};

const UNEDITED =
  "Photos altered by software are refused. This page only cuts and scales yours.";

export const PASSPORTS: readonly PassportRule[] = [
  {
    id: "in",
    name: "India, passport",
    print: { width: 35, height: 45 },
    head: [0.8, 0.85],
    digital: { width: 630, height: 810 },
    background: "White",
    notes: [
      "Check first whether you have to bring a photo, because passport offices also take them.",
      "The size of 35 × 45 mm is the one on the paper form.",
      UNEDITED,
    ],
    source: {
      label: "Passport Seva photo guidelines",
      url: "https://mportal.passportindia.gov.in/pdf/Guidelines_for_ICAO_Compliant_Photographs_for_Passport_Applications.pdf",
    },
  },
  {
    id: "in-visa",
    name: "India, e-Visa",
    print: { width: 51, height: 51 },
    head: [0.6, 0.75],
    digital: { width: 600, height: 600, least: 10, most: 300 },
    background: "White or plain light color",
    notes: [
      "Without glasses, borders or shadows.",
      "The e-Visa page allows 1 MB, but other pages of the same portal say 300 KB. The file stays below both.",
      "No head size is given there, so the guide shows a usual one.",
    ],
    source: {
      label: "Indian e-Visa",
      url: "https://indianvisaonline.gov.in/evisa/tvoa.html",
    },
  },
  {
    id: "us",
    name: "United States, passport and visa",
    print: { width: 51, height: 51 },
    head: [0.5, 0.69],
    digital: { width: 600, height: 600, least: 54, most: 240 },
    background: "White or off-white",
    notes: [
      "The file fits the visa form (up to 240 KB) and online passport renewal (from 54 KB).",
      "For a visa, the head is measured up to the top of the hair.",
      UNEDITED,
    ],
    source: {
      label: "U.S. Department of State",
      url: "https://travel.state.gov/en/passports/apply/help/photos.html",
    },
  },
  {
    id: "uk",
    name: "United Kingdom, printed photo",
    print: { width: 35, height: 45 },
    head: [29 / 45, 34 / 45],
    digital: { width: 700, height: 900, least: 50 },
    background: "Cream or light gray",
    notes: [
      "For an online application, upload the photo without cropping it. HM Passport Office does that.",
      "Prints have to be made to a professional standard, and not cut down from a larger picture. So use the page to check a photo, and a booth or a shop for the prints.",
      UNEDITED,
    ],
    source: {
      label: "GOV.UK, printed photos",
      url: "https://www.gov.uk/photos-for-passports/photo-requirements",
    },
  },
  {
    id: "de",
    name: "Germany, printed photo",
    print: { width: 35, height: 45 },
    head: [32 / 45, 36 / 45],
    digital: { width: 826, height: 1062 },
    background: "One light color, ideally gray",
    notes: [
      "Inside Germany, only digital photos from the authority or a photographer count since May 2025. Prints are still used abroad.",
    ],
    source: {
      label: "Federal Ministry of the Interior",
      url: "https://www.bmi.bund.de/SharedDocs/faqs/DE/themen/moderne-verwaltung/reisepass/biometrie/biometrie-liste.html",
    },
  },
  {
    id: "au",
    name: "Australia, passport",
    print: { width: 35, height: 45 },
    head: [32 / 45, 36 / 45],
    digital: { width: 826, height: 1062 },
    background: "Plain white or light gray",
    notes: [
      "Prints from an inkjet printer aren't accepted. The passport office recommends a professional photographer or shop and advises against online photo services.",
      "Widths of 35 to 40 mm and heights of 45 to 50 mm are accepted.",
      UNEDITED,
    ],
    source: {
      label: "Australian Passport Office",
      url: "https://www.passports.gov.au/help/passport-photos",
    },
  },
];
