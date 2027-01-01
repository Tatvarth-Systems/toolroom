import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your exam. The official sizes and rules appear below it.",
    "Switch between Photo, Signature and other scans the form asks for.",
    "Drop the picture and mark the part to use. Photos show a guide for the face where the rules give a size.",
    "Compare the result with the rules, then press Download.",
    "If your exam isn't listed, choose Another form and type pixels and KB.",
  ],
  sections: [
    {
      heading: "Sizes from the notices, not from hearsay",
      paragraphs: [
        "Many websites still list numbers from years ago. The presets here were read in the notices and bulletins of the exam bodies, and each one links to its source with the day it was checked. Exams whose rules could not be confirmed there are left out.",
        "Notices change from one cycle to the next, and one body can ask for different things in different exams. Open the source link, or better the notice of your own exam, and compare the numbers. If they differ, type yours under Another form.",
      ],
      table: {
        caption: "Upload limits by exam",
        head: ["Exam", "Photo", "Signature"],
        rows: [
          ["UPSC", "20–200 KB", "20–100 KB, three signatures"],
          ["SSC", "Taken live in the form", "10–20 KB, about 6 × 2 cm"],
          ["IBPS forms", "200 × 230 px, 20–50 KB", "140 × 60 px, 10–20 KB"],
          ["JEE (Main), NEET", "10–200 KB", "10–100 KB"],
          ["CUET, UGC-NET", "10–200 KB", "10–50 KB"],
          [
            "GATE",
            "up to 530 × 690 px, 5–600 KB",
            "up to 580 × 180 px, 3–300 KB",
          ],
        ],
      },
    },
    {
      heading: "Live photos have changed the process",
      paragraphs: [
        "SSC no longer takes an uploaded photo. The form opens your camera, and a picture of an older print is rejected. UPSC, the NTA exams and the forms run by IBPS want an uploaded photo and also a live one. UPSC compares the two and stops the application if they don't match.",
        "So use a recent photo in which you look the way you do today, with the same beard or hairstyle. SSC wants its live photo without glasses and cap. Take the live one in good light in front of a plain wall.",
      ],
    },
    {
      heading: "How a file gets into a range of KB",
      paragraphs: [
        "The picture is first brought to the exact pixels. Then the best quality below the upper limit is searched for. A tiny signature can end up below the lower limit even at full quality. In that case the file is filled up with empty data that no program shows, until the form accepts it.",
        "A range such as 10 to 20 KB is kept with a small distance from both ends, because some sites count 1000 bytes as a kilobyte and others 1024.",
      ],
    },
  ],
  useCases: [
    "Preparing photo and signature for a UPSC or GATE application.",
    "Making the thumb impression and handwritten declaration for a bank exam.",
    "Bringing a signature from a phone photo to 10 to 20 KB for SSC.",
    "Helping students at a school or a cyber café with several forms in a row.",
  ],
  faq: [
    {
      question: "What is the photo size for UPSC in 2026?",
      answer:
        "A JPG between 20 and 200 KB in which the face covers at least three quarters of the photo, in front of a plain white background. The signature file holds three signatures, one below the other, with 20 to 100 KB.",
    },
    {
      question: "Why is there no photo option for SSC?",
      answer:
        "Because the SSC form takes the photo with your camera while you apply. Only the signature is uploaded, as a JPG of 10 to 20 KB.",
    },
    {
      question: "My exam isn't in the list. What now?",
      answer:
        "Choose Another form and type width, height and file size from your notice. The result is made in the same way as with a preset.",
    },
    {
      question: "Can it make the background white?",
      answer:
        "No. Take the photo in front of a white wall instead. Live photos are compared with the upload, so a natural picture is the safer choice.",
    },
    {
      question: "Do I have to rename the file?",
      answer:
        "UPSC asks for the names photo and signature, and the files are saved under exactly those names. Your browser may add a number if one with that name already exists.",
    },
  ],
});
