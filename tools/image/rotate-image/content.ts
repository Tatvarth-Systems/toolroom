import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more pictures onto the box.",
    "Press Left or Right to turn a picture by a quarter.",
    "Press Mirror to swap left and right, or Flip top to bottom.",
    "Move the Straighten slider until the lines match the horizon or a wall.",
    "With several pictures, click one to edit it, or change all together.",
  ],
  sections: [
    {
      heading: "Why photos lie on their side",
      paragraphs: [
        "A phone doesn't turn the picture when you hold it upright. It saves the pixels as the sensor saw them and adds a note: show this turned by 90 degrees. Most programs follow the note. Some websites, printers and older programs ignore it, and your portrait appears sideways there although it looks right on the phone.",
        "This tool follows the note when it opens the photo and then saves the pixels the right way up, without any note. If a picture looks right here, it will look right everywhere. For a photo that is only wrong in certain places, it is enough to open it and download it once.",
      ],
    },
    {
      heading: "Turning, mirroring, flipping",
      paragraphs: [
        "A turn by a quarter or a half moves pixels to a new place and changes none of them. Mirror swaps left and right, as if you looked at the picture from behind. Front cameras show you like a mirror, and some phones and apps save the photo that way, so the writing on your shirt reads backwards. Mirror it once more and it reads normally.",
        "Flip top to bottom turns the picture over like a page on a calendar. That isn't the same as turning by 180 degrees, as text would then still be readable from the other side of the table.",
      ],
    },
    {
      heading: "Straightening a crooked photo",
      paragraphs: [
        "A horizon that is off by a single degree already disturbs the eye. The slider goes up to 20 degrees in each direction, in steps of a tenth. On a keyboard, click the slider and use the arrow keys for fine steps.",
        "A tilted rectangle leaves four empty corners. The tool cuts them off by itself and keeps the shape of the picture. The price is a thin strip on all sides: at 2 degrees, a photo in the usual 4:3 shape loses about 4% of its width and height. If you want to choose the cut yourself, continue with the [Image Cropper](/tools/image-cropper).",
      ],
    },
    {
      heading: "Quality after rotating",
      paragraphs: [
        "PNG pictures stay exact when you turn or mirror them. JPG and WebP have to be compressed again, at a high quality where the difference is hard to find. Do all your changes in one go and download once, instead of saving the same JPG again and again.",
      ],
    },
  ],
  useCases: [
    "Fixing portraits that show up sideways on a website or in a document.",
    "Making the writing in a selfie readable again.",
    "Levelling the horizon in holiday and property photos.",
    "Turning a stack of scans the right way before making a PDF.",
  ],
  faq: [
    {
      question: "How do I rotate many photos at once?",
      answer:
        "Add them all and tick Change all pictures together. Every press of a button then applies to each of them. You can untick it later and correct single pictures.",
    },
    {
      question:
        "My photo looks right on the phone but sideways elsewhere. What now?",
      answer:
        "Open it here and press Download without changing anything. The new file has its pixels the right way up and needs no note, so it looks the same everywhere.",
    },
    {
      question: "How do I undo the mirror effect of a selfie?",
      answer:
        "Press Mirror once. Text and parting are then on the side where other people see them.",
    },
    {
      question: "Why is my straightened photo a little smaller?",
      answer:
        "Because the empty corners were cut off. The more you tilt a picture, the more has to go.",
    },
    {
      question: "Are the pictures sent to a server?",
      answer:
        "No. Turning and saving happen in your browser. The new files also don't contain the place or time of the photo.",
    },
  ],
});
