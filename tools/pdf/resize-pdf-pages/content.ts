import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. The line at the top says what size it has now.",
    "Choose Change paper size or Add margins.",
    "Pick a size, or type how many millimeters to add on each side.",
    "Flip through the pages in the preview to see what they will look like.",
    "Press the button below to save the new file.",
  ],
  sections: [
    {
      heading: "A4, Letter and mixed sizes",
      paragraphs: [
        "A4 is a little taller and narrower than US Letter. Print a Letter file on A4 without care, and lines at the edge can get lost, or the printer stops and asks for other paper. Changing the page size first avoids both.",
        "Files put together from several sources often hold a bit of everything: a scan slightly larger than A4, a receipt, a slide. Setting one size makes them look like one document. Pages that lie on their side get paper that lies as well, unless you turn that off.",
      ],
      table: {
        caption: "Common paper sizes",
        head: ["Paper", "Millimeters", "Inches"],
        rows: [
          ["A3", "297 × 420", "11.7 × 16.5"],
          ["A4", "210 × 297", "8.3 × 11.7"],
          ["A5", "148 × 210", "5.8 × 8.3"],
          ["US Letter", "215.9 × 279.4", "8.5 × 11"],
          ["US Legal", "215.9 × 355.6", "8.5 × 14"],
        ],
      },
    },
    {
      heading: "Whole page, full paper or same size",
      paragraphs: [
        "Fit the whole page never cuts anything and leaves a small strip empty if the shapes differ. Fill the paper leaves no strip but cuts a bit off two sides, which suits photos and posters. Keep the content at its size only changes the paper around it, which matters for drawings to scale, forms and sewing patterns.",
      ],
    },
    {
      heading: "Margins for holes, binding and notes",
      paragraphs: [
        "Adding 20 mm on the left gives room for punch holes or a spiral. For two-sided printing, let left and right swap on even pages, so that the room is always at the spine. A wide edge on the right is handy for notes while you study.",
        "By default the paper gets larger. If it has to stay A4, turn on the option to keep the paper size, and the content shrinks a little instead.",
      ],
    },
    {
      heading: "What stays intact",
      paragraphs: [
        "The pages aren't turned into pictures. Text can still be selected and searched, links lead to the same places, form fields can still be filled in, and all of them move along with the content. This changes the size on paper and not the size in megabytes. For that, use [Compress PDF](/tools/compress-pdf). If you want less white space and not more, use [Crop PDF](/tools/crop-pdf).",
      ],
    },
  ],
  useCases: [
    "Offices that receive US Letter files and print on A4.",
    "Students who add a wide edge for notes to lecture scripts.",
    "Authors who prepare a manuscript for spiral binding.",
    "Anyone who has to hand in a file where every page is A4.",
  ],
  faq: [
    {
      question: "How do I convert a PDF to A4 size?",
      answer:
        "Choose Change paper size, A4 and Fit the whole page, then press Resize pages. Every page becomes A4, and pages lying on their side stay that way.",
    },
    {
      question: "Will this make my file smaller in MB?",
      answer:
        "No, it changes the size of the paper. Use Compress PDF or Compress PDF to Size when an upload form complains about megabytes.",
    },
    {
      question: "Can I resize only some pages?",
      answer:
        "Not in one step. Split the file first, resize the part you want and merge the parts again.",
    },
    {
      question: "Is the quality worse afterwards?",
      answer:
        "No. Text and drawings are scaled without loss. Scans keep all their pixels, but on larger paper they are spread wider and can look softer.",
    },
    {
      question: "What is the difference between adding margins and cropping?",
      answer:
        "They are opposites. Adding margins puts empty space around the page, cropping cuts it away.",
    },
  ],
});
