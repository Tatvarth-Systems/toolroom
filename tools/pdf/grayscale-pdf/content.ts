import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the color PDF onto the box.",
    "Leave Keep text as text selected, unless you want every page to become a picture.",
    "Press Turn gray. The tool changes the colors and then looks at every page again.",
    "Read whether any color is left, and flip between Before and After.",
    "Press Download PDF and print or send the gray copy.",
  ],
  sections: [
    {
      heading: "Gray in the file, not only on paper",
      paragraphs: [
        "Most printers have a setting for printing without color. It helps when you print yourself, but not when a copy shop charges by the page and its machine decides that a blue link makes it a color page. A file that contains no color settles the matter.",
        "This tool changes the colors where they are written: in text, lines, tables, charts, gradients, comments and pictures. Photos and scans are saved with a single channel of gray, which often makes the file smaller as well.",
      ],
    },
    {
      heading: "Text stays text",
      paragraphs: [
        "The easy way to a gray PDF is to turn every page into a gray photo. The words then get soft edges, search stops working and screen readers find nothing. Here only the color of the words changes, so you can still select, search and copy them, and they print as sharply as before.",
        "The second choice, Pages as gray pictures, does work that way. It is there for the few files with colors that can't be changed in place, such as some gradients made of many small colored patches, or pictures in the JPEG 2000 format.",
      ],
    },
    {
      heading: "How color turns into gray",
      paragraphs: [
        "Every color becomes the gray that looks about as bright. Yellow turns nearly white, green lands in the middle and dark blue comes out almost black. That keeps photos natural, but two colors that differ only in hue can end up looking alike.",
        "Look at charts before you print them. If the red and the green line can't be told apart in gray, the legend no longer helps, and the chart needs dashes or labels in the program it was made with.",
      ],
      formula: ["gray = 0.299 × red + 0.587 × green + 0.114 × blue"],
    },
  ],
  useCases: [
    "Printing a thesis or script at a copy shop that charges more for color.",
    "Handing out worksheets from a school copier without color toner.",
    "Checking whether a chart or a logo still works without color.",
    "Making color scans of plain letters smaller before filing them.",
  ],
  faq: [
    {
      question: "Is this the same as black and white?",
      answer:
        "Nearly. The result uses black, white and all grays in between, which is what printers mean by black and white printing. It isn't reduced to pure black and pure white like a fax, because photos would become unreadable.",
    },
    {
      question: "How can I be sure that no color is left?",
      answer:
        "After the change, the tool draws every page of the new file and looks for colored dots. If a page still has some, it names that page and suggests the picture version.",
    },
    {
      question: "Will a gray PDF be smaller?",
      answer:
        "Files with color photos and scans often are, because gray needs less data. A text document stays about the same. If size is what matters, compress the file as well.",
    },
    {
      question: "Can I get the colors back?",
      answer:
        "Not from the gray copy, since they are no longer in it. Your original file isn't changed, so keep it.",
    },
  ],
});
