import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste your message, such as an OTP text, an order update or a promotional SMS.",
    "Check whether it will be sent as GSM-7, which fits 160 characters, or as Unicode, which fits 70.",
    "Read how many SMS segments the message takes and how many characters are left in the last one.",
    "If a curly quote, a dash or the ₹ sign is pushing it into Unicode, press Replace with plain characters.",
  ],
  sections: [
    {
      heading: "Why an SMS is sometimes 160 characters and sometimes 70",
      paragraphs: [
        "Text messages are sent in one of two encodings. GSM-7 is a small alphabet of 128 characters: English letters, digits, common punctuation and a few accented letters. Each character takes 7 bits, so 160 of them fit in one SMS. If the message contains even one character outside that alphabet, the whole message is sent as Unicode (UCS-2) instead, where each character takes 16 bits and only 70 fit.",
        "The switch is easy to trigger by accident. Text copied from Word, Google Docs or a website often carries curly quotes (`’` instead of `'`), long dashes (`–`) or a non-breaking space, and none of those are in GSM-7. The rupee sign `₹` isn't either. One of them in a 150-character message halves the room and can double the cost of a bulk campaign. This counter marks every such character in red and offers a plain replacement where one exists.",
      ],
    },
    {
      heading: "How segments are counted",
      paragraphs: [
        "A message longer than one SMS is split into parts that the phone joins back together. Each part spends a few bytes on a header that says which message it belongs to, so the room per part drops: 153 characters for GSM-7 and 67 for Unicode. A 161-character plain message is therefore two SMS, not one and a bit, and most providers bill each part as a full SMS.",
        "Some GSM-7 characters take two places because they are sent with an escape code first: `€`, `[`, `]`, `{`, `}`, `\\`, `^`, `~` and `|`. A character is never split between two parts, so a two-place character that doesn't fit at the end of a part moves to the next one. The counter follows all of these rules, so its segment count matches what the network sends.",
      ],
      table: {
        caption: "Characters per SMS by encoding",
        head: ["Encoding", "One SMS", "Each part of a longer SMS", "Used for"],
        rows: [
          [
            "GSM-7",
            "160",
            "153",
            "English letters, digits and basic punctuation",
          ],
          [
            "Unicode (UCS-2)",
            "70",
            "67",
            "Hindi and other Indian scripts, emoji, curly quotes, ₹",
          ],
        ],
      },
    },
    {
      heading: "Hindi, regional languages and emoji",
      paragraphs: [
        "Messages in Hindi, Tamil, Bengali, Marathi or any other Indian script almost always go as Unicode, so plan for 70 characters per SMS and 67 per part. Emoji also force Unicode, and most emoji take two of the 70 places because they sit outside the basic Unicode range. A short Hindi OTP message is usually fine in one SMS; a long promotional one can run to four or five.",
        "In India, businesses send promotional and transactional SMS through templates registered on a DLT platform under TRAI rules. The template text decides the encoding and segment count in exactly the same way, so check the full message, with sample values filled in for the variables, before you register it.",
      ],
    },
    {
      heading: "What Replace with plain characters changes",
      paragraphs: [
        "The button swaps characters that have a close GSM equivalent: curly quotes become straight quotes, long dashes become a hyphen, `…` becomes three dots, special spaces become ordinary spaces, `₹` becomes `Rs.` and accented letters outside GSM lose their accent. Letters GSM already has, such as `é` and `ü`, are kept. Emoji and Indian scripts have no plain equivalent and are left as they are. Read the message once more afterwards, because `Rs.` takes more room than `₹`.",
      ],
    },
  ],
  useCases: [
    "Small businesses keeping order, delivery and payment reminders to a single SMS.",
    "Marketers estimating the cost of a bulk SMS campaign before sending it.",
    "Developers checking OTP and alert templates before registering them.",
    "Anyone sending a long text who wants to know why it arrived in parts.",
  ],
  faq: [
    {
      question: "How many characters are in one SMS?",
      answer:
        "160 characters if the message uses only GSM-7 characters, and 70 if it contains any character outside that set, such as Hindi letters, emoji or curly quotes.",
    },
    {
      question: "Why is my 150-character message counted as 3 SMS?",
      answer:
        "Something in it, often a curly apostrophe or a long dash copied from a document, switched it to Unicode. Then it fits 70 characters per SMS and 67 per part, so 150 characters take 3 parts.",
    },
    {
      question: "Does a space count as a character in an SMS?",
      answer:
        "Yes. Spaces and line breaks each take one place, the same as a letter. A non-breaking space copied from a web page is not in GSM-7 and forces Unicode.",
    },
    {
      question: "Is the € sign allowed in a plain SMS?",
      answer:
        "Yes, it is part of GSM-7, but it takes two places because it is sent with an escape code. The same applies to brackets, braces, the backslash, caret, tilde and vertical bar.",
    },
    {
      question: "Is my message sent anywhere to be counted?",
      answer:
        "No. The count is worked out in your browser. Nothing is sent to an SMS provider or saved, so drafts with customer details stay on your device.",
    },
  ],
});
