import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a picture on the page, or paste a screenshot.",
    "Draw over each face, name or number that should disappear.",
    "Click an area to move it, resize it at the corner or change its look.",
    "Press Save picture and share the new file, not the original.",
  ],
  sections: [
    {
      heading: "Why the box is black by default",
      paragraphs: [
        "Blur and pixels look nicer, but they keep a trace of what was there. For text that trace can be enough. There are only so many letters and digits, so a program can pixelate every combination and compare. The security firm Bishop Fox recovered pixelated text this way and published the tool, with the advice to use black bars and nothing else.",
        "A black or white box keeps nothing. Use it for account numbers, passwords, addresses and names. For a stranger's face in the background, pixels are usually enough.",
      ],
      table: {
        caption: "Which cover for what",
        head: ["Cover", "Good for", "Not for"],
        rows: [
          [
            "Black or white",
            "Everything, above all text and numbers",
            "Pictures where looks matter most",
          ],
          ["Pixels", "Faces and backgrounds", "Text, numbers, passwords"],
          ["Blur", "Soft backgrounds, passers-by", "Text, numbers, passwords"],
        ],
      },
    },
    {
      heading: "What makes it safe",
      paragraphs: [
        "In some programs a black box is only an object lying on top of the picture, and whoever gets the file can push it aside. Here the pixels themselves are painted over and the result is saved as a new picture. There is no layer underneath and no way back.",
        "Pixels and blur are also stronger than usual. Every area is boiled down to a coarse grid with at most 5 cells along its shorter side before it is drawn, however large your picture is. The new file has no location or camera details either.",
      ],
    },
    {
      heading: "Mistakes that give things away",
      paragraphs: [
        "Look at the whole picture, not just the obvious part. Names also appear in browser tabs, notifications and file paths. Numbers appear in QR codes and barcodes, which anybody can scan from a screenshot. Reflections in windows, glasses and shiny kettles show more than you would think.",
        "Make the box a bit longer than the word. Its length alone can give away a short name or the number of digits. And don't cover text with the marker pen of a phone, because strokes that aren't fully opaque can be made readable by raising the brightness.",
      ],
    },
  ],
  useCases: [
    "Sharing a screenshot of a chat or a payment without names and numbers.",
    "Hiding number plates and house numbers in photos for an advert.",
    "Making children's or passers-by's faces unrecognisable before posting.",
    "Showing a form or an error message to support without private details.",
  ],
  faq: [
    {
      question: "Can somebody remove the box and see what is underneath?",
      answer:
        "No, not from the saved file. The pixels were painted over before saving, so what was there no longer exists in it. Just make sure that you send the new file and not the original.",
    },
    {
      question: "Does it find faces by itself?",
      answer:
        "No. You draw the areas, so you decide what is covered and can see that nothing was missed. Automatic tools overlook faces from the side, small ones and those in posters or mirrors.",
    },
    {
      question: "Is the picture uploaded?",
      answer:
        "No. It is opened, painted and saved by your browser. That matters here, since the uncovered picture is what you want to keep to yourself.",
    },
    {
      question: "Can I blur a video or a PDF?",
      answer:
        "Not with this tool. It opens pictures only. You can cover a screenshot of a PDF page and send that instead.",
    },
    {
      question: "Why does the saved file have a different size?",
      answer:
        "The picture is saved anew, as JPG for photos and PNG for screenshots. You can choose the other format next to the button. PNG keeps text crisp, JPG gives smaller photos.",
    },
  ],
});
