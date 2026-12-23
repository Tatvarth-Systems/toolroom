import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Sign on plain white paper with a dark pen and take a photo from straight above.",
    "Drop the photo here and pick a form, or type your own width, height and KB.",
    "Drag the area close around the signature.",
    "If the paper looks gray, tick the box that turns it white.",
    "Check the preview and press Download.",
  ],
  sections: [
    {
      heading: "Signing so that it stays readable",
      paragraphs: [
        "A box of 140 × 60 pixels is tiny, smaller than a postage stamp on most screens. A signature with thin lines nearly vanishes in it. Use a pen with a tip of about one millimeter, write larger than usual, and leave out long flourishes that force everything else to shrink.",
        "Photograph the paper in daylight and hold the phone parallel to it. Then mark only the signature itself. Every empty strip you leave out makes the strokes larger in the final file.",
      ],
    },
    {
      heading: "Whole signature or full box",
      paragraphs: [
        "Signatures are rarely as wide or as tall as a form wants. By default all of the marked part stays visible, and white edges fill the rest. Nothing is cut off and nothing is stretched, so your name keeps its natural proportions.",
        "Untick that option when the paper around the signature is clean and you want to fill the box completely. The area then gets the shape of the box, and you place it by hand.",
      ],
    },
    {
      heading: "Gray paper, shadows and small files",
      paragraphs: [
        "Paper in a photo is hardly ever white. Shadows also take up room in the file, which a limit of 20 KB doesn't have. The cleaning option compares each spot with the paper around it, keeps only the ink, paints it black and puts it on pure white. It works with uneven light too. Pull the slider up if thin strokes break, and down if stains show.",
        "It changes the color of the ink, so leave it off when a form asks for blue. Lines of ruled paper count as ink as well, which is why blank paper is the better choice.",
      ],
    },
  ],
  useCases: [
    "Uploading a signature to a bank, exam or government form.",
    "Turning a dark phone photo into a clean black signature on white.",
    "Making a signature of 6 × 2 cm at 300 DPI from a scan.",
    "Raising a file that is too small to the lowest size a form allows.",
  ],
  faq: [
    {
      question: "How do I resize a signature to between 10 and 20 KB?",
      answer:
        "Those numbers are already filled in. Drop your photo, mark the signature and download. If the file would be below 10 KB, it is filled up with invisible data until it is large enough.",
    },
    {
      question: "How many pixels are 6 × 2 cm?",
      answer:
        "At 300 dots per inch about 709 × 236 pixels. The preset for SSC uses exactly that and also writes the 300 DPI into the file.",
    },
    {
      question: "Why does the signature look blurred?",
      answer:
        "The form's box has very few pixels. Mark the signature more closely, use a thicker pen, or choose the larger size if the form gives a range.",
    },
    {
      question: "Is it safe to put my signature on this page?",
      answer:
        "The picture is processed on your own device and isn't sent to us or anybody else. Delete the downloaded file from shared computers once you have used it.",
    },
    {
      question: "Can I sign with the mouse instead?",
      answer:
        "Not here, and many exam forms refuse drawn signatures. For contracts and letters, Sign PDF lets you draw or type one.",
    },
  ],
});
