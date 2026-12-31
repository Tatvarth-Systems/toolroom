import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write your message, or paste one.",
    "Select words and press a button for bold, italic, strikethrough or code.",
    "Select lines to make a list or a quote.",
    "Pasted from ChatGPT or a document with `**` signs? Press Convert from Markdown.",
    "Check the preview, copy the message and paste it into WhatsApp.",
  ],
  sections: [
    {
      heading: "The signs behind the formatting",
      paragraphs: [
        "WhatsApp formats a message by looking for certain signs around your words. Put an asterisk on both sides and the words turn bold once the message is sent. This page adds the signs for you and shows the result next to the box, so you can check a long message before it goes to a customer or a group of five hundred.",
        "The signs have to touch the words. `*Sale*` turns bold, while `* Sale *` doesn't, which is the most common reason why formatting fails. At the start of a line, an asterisk with a space behind it even begins a list. The buttons keep spaces outside the signs, and mark each line on its own, since formatting such as bold doesn't run on into the next line.",
      ],
      table: {
        caption: "Formatting that WhatsApp's help page lists",
        head: ["You type", "You get"],
        rows: [
          ["`*text*`", "Bold"],
          ["`_text_`", "Italic"],
          ["`~text~`", "Strikethrough"],
          ["Three backticks on both sides", "Monospace"],
          ["One backtick on both sides", "Inline code"],
          ["`- text` or `* text`", "Bulleted list"],
          ["`1. text`", "Numbered list"],
          ["`> text`", "Quote"],
        ],
      },
    },
    {
      heading: "Pasting from ChatGPT, Notion or a README",
      paragraphs: [
        "AI assistants and many note apps write Markdown, which looks similar but uses other signs. There, bold is `**two asterisks**`, headings start with `#`, and links hide behind their name. Pasted into WhatsApp, such a text is full of stray signs. Convert from Markdown changes bold, italic and strikethrough to the WhatsApp form, turns headings into bold lines, and writes links out in full, so they can be tapped.",
        "Code stays untouched, and so do sums such as `2 * 3 * 4`. Tables have no counterpart in WhatsApp, so they remain as text. For those, send a picture or a PDF, which [Markdown to PDF](/tools/markdown-to-pdf) can make.",
      ],
    },
    {
      heading: "Older versions and other apps",
      paragraphs: [
        "Bold, italic, strikethrough and monospace have worked for years. Lists, quotes and inline code came later, and WhatsApp's help page says that new formatting may be limited to certain versions. People who can't see it get the plain signs, and a list with hyphens is still easy to read. Don't rely on formatting alone for something important, such as a price that no longer applies.",
        "The same signs mostly don't work elsewhere. For LinkedIn, use the [LinkedIn Text Formatter](/tools/linkedin-text-formatter), which works with styled letters. This page isn't connected to WhatsApp, and it can't send anything: the message leaves your device only when you send it.",
      ],
    },
  ],
  useCases: [
    "Shops sending offers with old and new prices.",
    "Teachers and housing societies posting notices to a group.",
    "Support teams preparing replies with numbered steps.",
    "Anyone who moves text from an AI assistant into a chat.",
  ],
  faq: [
    {
      question: "How do I write bold text in WhatsApp?",
      answer:
        "Put an asterisk directly before and after the words, like *this*. There must be no space between the asterisk and the word. The button B on this page does it for you.",
    },
    {
      question: "Why does my formatting not work?",
      answer:
        "Usually there is a space between the sign and the word, or the sign is missing on one side. Signs in the middle of a word are ignored too. The preview here shows whether a part will be formatted.",
    },
    {
      question: "Can I combine bold and italic?",
      answer:
        "Yes. Put both signs around the words, for example *_like this_*. Select the words and press both buttons one after the other.",
    },
    {
      question: "Can I turn formatting off?",
      answer:
        "No, WhatsApp says that it can't be disabled. If you need to show an asterisk as it is, put the text in backticks. In the middle of a line a space next to the asterisk is enough.",
    },
    {
      question: "Is my message sent through this site?",
      answer:
        "No. The page formats the text in your browser. It never sees your contacts or chats, and sending happens in WhatsApp itself.",
    },
  ],
});
