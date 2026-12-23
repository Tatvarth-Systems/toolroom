import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your photo.",
    "Type the name and choose the date the photo was taken.",
    "Choose whether the strip goes below the photo or over its lower edge.",
    "Pick how the date is written and what stands in front of it.",
    "Set the size and file limit if your form has one, then press Download.",
  ],
  sections: [
    {
      heading: "When a form wants it",
      paragraphs: [
        "Some applications ask for a photo that carries the applicant's name and the day it was taken. The date proves that the photo is recent, and the name keeps it from being mixed up. The usual layout is a white strip at the bottom with the name on the first line and the date on the second.",
        "Do it only if your notice says so. Other bodies don't want anything written on a photo, and UPSC, for example, states that it must not be signed. When in doubt, upload the plain photo.",
      ],
    },
    {
      heading: "Below the photo or over it",
      paragraphs: [
        "Below adds a strip, so nothing of the photo is hidden and the picture gets taller. Over covers the lower part, usually the shirt, and the height stays the same. Choose this one when the photo already has the right size.",
        "If you set a fixed size such as 35 × 45 mm, the strip counts as part of it. The photo is then cut at the sides or at the top and bottom, evenly from the middle, to fill the space that is left. Faces are never squeezed. Check the preview, and crop the photo beforehand if the head comes too close to an edge.",
      ],
    },
    {
      heading: "Letters that stay readable",
      paragraphs: [
        "The text is made as large as the strip allows. A long name makes both lines smaller, so give the strip more height or shorten a middle name if the form permits it. Names in Hindi, Tamil and other scripts work as well, drawn with the fonts of your device.",
        "After shrinking to a few kilobytes, small letters suffer first. Look at the finished picture here at its real size: what you can't read on your screen, the examiner can't either.",
      ],
    },
  ],
  useCases: [
    "Adding name and date of photo for a state recruitment form.",
    "Labeling the photos of a class before they are printed on ID cards.",
    "Writing the date on photos that document a delivery or a building site.",
    "Marking a child's photo with the date of birth for a school admission.",
  ],
  faq: [
    {
      question: "What does DOP mean on a photo?",
      answer:
        "DOP is short for date of photo, the day on which the picture was taken. Choose it in the list, and it is written in front of the date.",
    },
    {
      question: "Which date should I use?",
      answer:
        "The day the photo was really taken. Many notices only accept photos of the last few weeks or months, so take a new one if yours is older.",
    },
    {
      question: "How do I keep the photo below 50 KB?",
      answer:
        "Choose My own size, type the pixels of your form and 50 as the largest file. The best quality that fits is found for you.",
    },
    {
      question: "Can I write only the name or only the date?",
      answer:
        "Yes. Leave the other one empty, and the single line gets the whole strip.",
    },
    {
      question: "Can I change the font or color?",
      answer:
        "No. It is bold black on white, which is what forms expect and what survives printing and strong compression.",
    },
  ],
});
