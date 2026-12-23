import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Sign on blank paper and take a photo, or use a scan.",
    "Drop the picture and draw the area around the signature.",
    "Move the slider until thin strokes are complete and stains are gone.",
    "Choose black, blue or another ink color.",
    "Download a transparent PNG, or a JPG on white.",
  ],
  sections: [
    {
      heading: "How the paper disappears",
      paragraphs: [
        "A plain rule such as “make everything bright transparent” fails on phone photos, because paper in a shadow can be darker than ink in the light. This tool first measures how bright the paper is in each part of the picture. Whatever is clearly darker than the paper around it is ink, and everything else becomes see-through.",
        "The edges of the strokes stay soft instead of jagged, so the signature looks natural on a letter. Then the empty rim is trimmed. The strokes themselves get one even color, which hides the blotches of a ballpoint pen.",
      ],
    },
    {
      heading: "Better photos, better signatures",
      paragraphs: [
        "Use blank paper, since ruled lines are ink too. Daylight from the side is fine, but avoid the hard shadow of your own hand. Hold the phone parallel to the page and come close enough that the signature fills most of the frame.",
        "Mark only the signature before you judge the result. A coffee stain, the edge of the table or a printed line next to it would otherwise end up in the file.",
      ],
    },
    {
      heading: "Using it on documents",
      paragraphs: [
        "In Word or Google Docs, insert the PNG as a picture and place it in front of the text, over the signature line. On a colored letterhead the background shines through, which a white JPG would cover. For a PDF, [Sign PDF](/tools/sign-pdf) puts it on the page directly.",
        "A picture of a signature isn't a digital signature in the legal and technical sense. It carries no certificate and doesn't show whether a document was changed later. Where a law, a bank or a tax portal asks for a certified signature, a picture won't do.",
      ],
    },
  ],
  useCases: [
    "Signing letters and quotations without printing them.",
    "Adding a signature to an invoice template once and for all.",
    "Recovering a usable signature from an old, yellowed document of your own.",
    "Placing a handwritten name or a small ink sketch on a design.",
  ],
  faq: [
    {
      question: "Why are parts of my signature missing?",
      answer:
        "The pen was faint or the slider is too low. Raise Keep faint strokes until the lines close. A thicker pen helps more than any setting.",
    },
    {
      question: "Can I keep the original color of the ink?",
      answer:
        "The strokes are painted in one color that you choose. For the look of your own pen, pick Another color and type or select a similar tone.",
    },
    {
      question: "PNG or JPG?",
      answer:
        "PNG for documents, since it is see-through. JPG on white for upload forms, which often accept nothing else. For exact pixels and KB use the Signature Resizer.",
    },
    {
      question: "Does it work with a stamp or a drawing?",
      answer:
        "Yes, with anything dark on light paper. All of it gets the same color, so a stamp in two colors loses the difference.",
    },
    {
      question: "Is my signature stored anywhere?",
      answer:
        "No. It is processed in the memory of your browser and is gone when you close the page. Only the file you download remains, so keep it in a safe place.",
    },
  ],
});
