import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Draw your signature, type your name or choose a photo of your signature.",
    "Press Use this signature, then click on the page where it should go.",
    "Drag it into place and pull at a corner to resize it. Add a date, text or ticks if needed.",
    "Press Save signed PDF to download the file.",
  ],
  sections: [
    {
      heading: "Three ways to make a signature",
      paragraphs: [
        "Drawing works best on a phone or tablet, where you sign with a finger or a pen. The strokes are kept as lines and not as a picture, so they stay sharp at any zoom and in print. Typing sets your name in one of four kinds of handwriting. It is the quickest way when nobody needs to recognize your real signature.",
        "Photo is for the signature you have on paper. Sign on white paper with a dark pen and take a picture. The paper is made clear, shadows included, and only the ink is left in the color you choose. If thin strokes get lost, raise the strength.",
      ],
    },
    {
      heading: "Initials, dates and long documents",
      paragraphs: [
        "Contracts often want initials on every page and a full signature at the end. Make both here, one after the other, and each gets a button of its own. Place the initials once, press On all pages, and every other page gets a copy in the same corner.",
        "The tool also looks for lines such as Signature or Sign here and offers to jump to those pages. The date button writes today's date, which you can change by clicking it twice.",
      ],
    },
    {
      heading: "What kind of signature this is",
      paragraphs: [
        "This adds a visible signature, like ink on paper. Many everyday agreements, forms and permission slips accept that. It is not a digital signature with a certificate, such as one made with a DSC token or Aadhaar eSign, and it doesn't prove who signed or that the file was left unchanged. When a bank, court or authority asks for a digital signature, use the service it names.",
        "Signing also changes the file, so an earlier digital signature inside it becomes invalid. Your signature isn't kept here either: it is gone when you close the page. Save it as a PNG if you want to use it again.",
      ],
    },
  ],
  useCases: [
    "Freelancers who return a signed quote or contract the same day.",
    "Parents who sign a school form without a printer.",
    "Tenants and landlords who sign a rental agreement from two places.",
    "Offices that put a signature and a date on delivery notes.",
  ],
  faq: [
    {
      question: "Is my signature stored or sent anywhere?",
      answer:
        "No. It exists only in the open page and in the file you save. Closing the page deletes it.",
    },
    {
      question: "Is a signature made here legally valid?",
      answer:
        "That depends on your country and on the document. A simple electronic signature is accepted for many agreements, but some papers need ink or a certificate. If in doubt, ask the person who wants the signature.",
    },
    {
      question: "Can two people sign the same PDF?",
      answer:
        "Yes. The first person signs and sends the saved file, and the second opens that file here and signs too.",
    },
    {
      question: "How do I sign on every page?",
      answer:
        "Place the signature or initials on one page, click it and press On all pages.",
    },
    {
      question: "Can someone copy my signature out of the PDF?",
      answer:
        "Someone with the right program can, as with any visible signature in a document or a scan. Send signed files only to people you trust.",
    },
  ],
});
