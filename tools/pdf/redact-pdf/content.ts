import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box.",
    "Type names or numbers to find, or tick details such as phone numbers and PAN. Every match is marked on all pages.",
    "Look through the pages. Click words or drag boxes over anything the search has missed.",
    "Press Redact PDF. The marked places are taken out and the new file is checked.",
    "Read the result before you share it, and keep the original for yourself.",
  ],
  sections: [
    {
      heading: "Why a black box alone isn't enough",
      paragraphs: [
        "Drawing a black rectangle in a PDF editor or in Word hides the text from view, but it stays in the file. Anyone can select the area, copy it and paste the words into a message. Courts, banks and newspapers have given away secrets this way.",
        "Here each marked page is drawn as a picture with the boxes painted into it, and that picture takes the place of the old page. There is nothing below a box any more, no text, no photo and no hidden layer. The new file is then opened again, and it is only offered when no text is found on those pages.",
      ],
    },
    {
      heading: "What the search finds, and what it doesn't",
      paragraphs: [
        "The search reads the text of all pages and marks whole words, also when a name runs over the end of a line. It knows the form of email addresses, phone numbers, Aadhaar, PAN and GSTIN, card and account numbers, UPI IDs, birth dates and some more.",
        "It can't know that “the tall man from the second floor” is a person. It also can't read scans, photos and handwriting. So treat it as a first pass, then go through the pages with your own eyes. After saving, the tool tells you if a word you covered can still be read in another place.",
      ],
    },
    {
      heading: "What else is taken out",
      paragraphs: [
        "A file says more than its pages do. Title, author, attached files, bookmarks and notes of programs are left out of the new file. You can keep the bookmarks if none of them names what you have covered. Files pinned to a page are left out as well.",
        "Pages without marks stay as they are, with text that can be selected and searched. A photo on such a page also keeps what its camera noted. If you want to be thorough, turn every page into a picture. That also leaves out hidden text, form data and the words of comments everywhere, but the file gets larger and screen readers can no longer read it.",
      ],
    },
  ],
  useCases: [
    "Bank statements for a landlord, without the other payments.",
    "Contracts and court papers that become public.",
    "Medical letters for an insurer, without unrelated details.",
    "Applications passed on without names and photos.",
  ],
  faq: [
    {
      question: "Can someone get the text back from below the boxes?",
      answer:
        "Not from the new file, because the text isn't in it. The page is a picture in which those dots are black. But what stays visible around a box, such as the length of a name or the rest of a sentence, can still give hints.",
    },
    {
      question: "Why can't I select text on some pages any more?",
      answer:
        "Pages with marks become pictures, which is what makes the redaction final. Pages without marks keep their text.",
    },
    {
      question: "Does it work with scanned documents?",
      answer:
        "Yes, with boxes drawn by hand. The search only finds real text, so it can't help with a plain scan. OCR PDF can add text to one first, although it may misread a name, so check every page.",
    },
    {
      question: "Are my documents sent to a server?",
      answer:
        "No. Searching, marking and saving happen in your browser. That matters here more than anywhere, since these files hold just what you don't want to pass on.",
    },
    {
      question: "Which is better, black or white boxes?",
      answer:
        "Black shows that something was taken out, which readers of official papers expect. White looks tidier but can be mistaken for an empty place.",
    },
    {
      question:
        "I only want to hide my Aadhaar number. Is there a quicker way?",
      answer:
        "For a photo of the card, use [Aadhaar Masking](/tools/aadhaar-masking), which covers the first eight digits. For a PDF, tick Aadhaar in the search on this page.",
    },
  ],
});
