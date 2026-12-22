import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a letter, an email or a chat.",
    "Untick what may stay, and add names or addresses that should go as well.",
    "Read the result once from start to end.",
    "Copy it and share it, for example with an AI assistant.",
    "Paste the answer into the box below to get it with the real details.",
  ],
  sections: [
    {
      heading: "Ask an AI without telling it who you are",
      paragraphs: [
        "A chatbot can improve a complaint to your bank without knowing your account number. But when you paste the letter, everything in it goes to a company's servers, where it may be kept and, depending on your settings, used for training.",
        "Here each detail is replaced by a placeholder: [NAME_1], [PHONE_1], [BANK_1]. The same person always gets the same one, so the text still makes sense. The assistant writes its answer with the placeholders, you paste it back, and the page fills in the real details. The list of what stands for what exists only in this tab and is gone when you close it.",
      ],
    },
    {
      heading: "What is recognised",
      paragraphs: [
        "Most tools of this kind are made for American texts and look for social security numbers. This one knows the details that turn up in Indian letters and chats.",
      ],
      table: {
        caption: "Details and how they are found",
        head: ["Detail", "Recognised by"],
        rows: [
          [
            "Phone numbers",
            "Indian mobile and landline numbers, foreign ones with a + sign",
          ],
          ["Aadhaar, VID", "12 digits in groups, or 16 after VID"],
          ["PAN, GSTIN", "Their fixed pattern of letters and digits"],
          [
            "Bank account, IFSC",
            "Digits after words like account no., and the IFSC pattern",
          ],
          ["UPI ID, email", "The @ sign, with or without a domain ending"],
          [
            "Cards",
            "13 to 19 digits that pass the card check, or four groups of four",
          ],
          [
            "Names",
            "Mr, Smt, Dear, Regards, Name:, S/O and similar words before them",
          ],
          ["OTPs, birth dates", "The word next to them"],
        ],
      },
    },
    {
      heading: "What it misses",
      paragraphs: [
        "Names are the hard part. A name after Dear or Mr is found, and from then on everywhere else in the text. A name that only appears in the middle of a sentence is not, because it can't be told from any other word with a capital. Addresses, company names and nicknames aren't recognised either. Put them into the field for your own words.",
        "Details can also give a person away without any name: the only dentist in a small town, or a rare illness and a date. No program notices that. Read the text with the eyes of someone who knows the people in it.",
      ],
    },
    {
      heading: "Labels or blocks",
      paragraphs: [
        "Labels keep a text understandable and can be turned back. Choose blocks for something you publish, such as a screenshot of a complaint. All blocks have the same length, so they don't show how long a name was.",
        "For server logs and program code use the [Secret Redactor](/tools/secret-redactor). It knows passwords in settings, API keys and IP addresses, which this page doesn't look for.",
      ],
    },
  ],
  useCases: [
    "Having an AI assistant improve a letter with private details in it.",
    "Sharing a student's or a patient's case with colleagues.",
    "Posting a problem with a bank or a shop in a public forum.",
    "Preparing customer messages for training or for a report.",
  ],
  faq: [
    {
      question: "Is my text sent anywhere?",
      answer:
        "No. The search and the replacing are done in your browser, without any AI service behind it. Nothing is saved either, so the text is gone when you close the page.",
    },
    {
      question: "Can I rely on it for legal or medical documents?",
      answer:
        "Not on its own. It saves you most of the work, but it can miss details, so somebody has to read the result. Your rules for such documents still apply.",
    },
    {
      question: "How do I get the real names back?",
      answer:
        "Paste the answer into the box under your text. It works as long as the original text is still on the page and the placeholders in the answer weren't changed.",
    },
    {
      question: "Why was an ordinary number hidden?",
      answer:
        "Because it looks like a private one. A 10-digit order number that starts with 6 to 9 can't be told from a mobile number. Untick that kind of detail if it bothers you.",
    },
    {
      question: "Does it work for Hindi and other languages?",
      answer:
        "Numbers, emails and IDs are found in any language, if they are written with the digits 0 to 9. Names are found only in English text, so add them by hand.",
    },
  ],
});
