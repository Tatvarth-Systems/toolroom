import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF form onto the box.",
    "Click a tinted field and type, choose from a list or tick a box. The Tab key goes to the next field.",
    "Use the button above the page to find required fields that are still empty.",
    "Decide whether the answers should be locked.",
    "Press Save filled PDF.",
  ],
  sections: [
    {
      heading: "What you see is what gets saved",
      paragraphs: [
        "Each answer is shown in the place, font size and alignment that the form asks for. Long answers get smaller until they fit, and an orange frame warns you when even that isn't enough. Fields that appear on several pages, such as a name or a reference number, fill themselves in everywhere at once.",
        "Some forms look empty after saving, or show the answers in one program and not in the next. That happens when only the values are stored and every program has to draw them itself. Here each answer is stored twice, as a value and as it looks on the page, so PDF readers, phones and printers have both.",
      ],
    },
    {
      heading: "Leave it open or lock it",
      paragraphs: [
        "Without the lock, the fields stay fields. You or someone else can open the form later and change an answer, which is right for drafts and for forms that go through several hands.",
        "Lock the answers when the form is final. The fields disappear and the answers become part of the page. Nobody changes a number by accident, and the file looks the same in every program. Keep an open copy too, because a locked form can't be opened again.",
      ],
    },
    {
      heading: "Forms that can't be filled here",
      paragraphs: [
        "Many forms are only drawings of a form: a scan, or a page made for printing. They have no fields, and the tool tells you so. Put text and ticks on them with the [PDF Editor](/tools/pdf-editor) instead.",
        "A few forms, mostly from authorities, use a format called XFA, which few programs besides Adobe's own and Firefox can show. Others hold small programs that add up numbers or check a date. Those don't run here, so work out totals yourself and compare them before you send the form. For the signature at the end, use [Sign PDF](/tools/sign-pdf).",
      ],
    },
  ],
  useCases: [
    "Students who apply for a course, a grant or a library card.",
    "Employees who hand in expense and leave forms.",
    "Small businesses that complete supplier and tax forms.",
    "People who help relatives with forms and have no printer at home.",
  ],
  faq: [
    {
      question: "Why can't I click on anything in my form?",
      answer:
        "The PDF probably has no real fields, for example because it is a scan. Use the PDF Editor to write anywhere on the page.",
    },
    {
      question: "Are my answers sent to a server?",
      answer:
        "No. The form is read, filled and saved in your browser. Nothing you type leaves your device.",
    },
    {
      question: "Can I save the form and continue later?",
      answer:
        "Yes. Leave Lock the answers off, save the file, and open it here again when you have time. Your answers are still in the fields.",
    },
    {
      question: "Does it calculate totals?",
      answer:
        "No. Sums and checks that the author built into a form don't run here. The tool tells you when a form has them.",
    },
    {
      question: "Can I fill in a form in Hindi?",
      answer:
        "Yes. Letters that the built-in fonts lack are drawn as a sharp picture on the page, and the answer itself is stored as text in the field.",
    },
  ],
});
