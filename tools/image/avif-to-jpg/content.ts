import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the AVIF files onto the box.",
    "Keep JPG for photos, or choose PNG for graphics and see-through parts.",
    "Adjust the quality if you need smaller files.",
    "Save the pictures, together as a ZIP if there are several.",
  ],
  sections: [
    {
      heading: "What an AVIF file is",
      paragraphs: [
        "AVIF is a young picture format, born from the video format AV1. It shows a photo with very few bytes, which is why large websites now send it to every browser that understands it. You usually meet it by accident, when a picture saved from a page has the ending .avif.",
        "Browsers have learned it, while many other programs haven't. Office versions, photo books, label printers and upload forms often answer with an error. A JPG solves that at once.",
      ],
    },
    {
      heading: "JPG or PNG?",
      paragraphs: [
        "Choose JPG for photos. The file becomes larger than the AVIF, often two or three times, because the older format can't squeeze as hard. The look stays practically the same at a quality of 90.",
        "Choose PNG for logos and drawings, for pictures with see-through parts, and for anything you want to keep editing. With JPG, see-through parts get the color you pick, white unless you change it.",
      ],
    },
    {
      heading: "Bright pictures and old browsers",
      paragraphs: [
        "Some AVIF photos are made for HDR screens, with highlights brighter than white. JPG has no room for that, so these highlights are brought down to normal white. Ordinary pictures aren't affected.",
        "Your browser does the reading here. All current ones can, but an old one may report that the file couldn't be opened. Updating it is the cure.",
      ],
    },
    {
      heading: "Saving a second trip",
      paragraphs: [
        "If the picture is meant for a form with a size limit, skip the JPG in between. [Compress Image to Size](/tools/compress-image-to-size) opens AVIF directly and gives you a JPG below the limit in one step, so the photo is compressed only once. The same goes for a fixed width and height, which the Image Resizer sets while it saves as JPG.",
      ],
    },
  ],
  useCases: [
    "Using a picture from a website in a document or on a slide.",
    "Uploading an AVIF to a portal that knows only JPG and PNG.",
    "Passing on pictures to people with older computers.",
    "Checking what a web export looks like in another program.",
  ],
  faq: [
    {
      question: "How can I open an AVIF file on my computer?",
      answer:
        "Drag it into an open browser window. If you need it in another program, convert it here to JPG or PNG first.",
    },
    {
      question: "Is quality lost when converting from AVIF to JPG?",
      answer:
        "A little, because JPG compresses again. At 90 it is hard to see even side by side. PNG adds no further loss.",
    },
    {
      question: "What about animated AVIF files?",
      answer:
        "Only a still picture is saved. JPG and ordinary PNG files can't hold movement.",
    },
    {
      question: "Can I go the other way, from JPG to AVIF?",
      answer:
        "Yes, with the Image Converter. Choose AVIF there, and give it time with large photos.",
    },
  ],
});
