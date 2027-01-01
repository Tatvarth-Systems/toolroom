import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the text you want to clean, or open a text file.",
    "Tick the steps you need. Invisible characters, special spaces, curly quotes, Markdown and spacing are on by default.",
    "Read the line under the result to see what was changed and how many times.",
    "Copy the clean text, download it, or press Use as input to clean it again with other steps.",
  ],
  sections: [
    {
      heading: "What the text cleaner removes",
      paragraphs: [
        "Text copied from websites, Word, PDFs and chat apps carries clutter you can't always see. Invisible characters such as zero-width spaces and byte order marks break searches, passwords and code. No-break spaces stop text from wrapping and spreadsheet formulas from matching. Curly quotes and long dashes look tidy in a document but turn into odd symbols in some systems and force SMS messages into Unicode. Markdown symbols such as `**`, `#` and backticks are left behind when you copy an answer from an AI chat tool into an email or a document.",
        "The cleaner deals with all of this in one pass, in a fixed order, and tells you how many of each it found. Steps you leave unticked are skipped entirely, so it changes only what you ask it to.",
      ],
      table: {
        caption: "What each cleaning step does",
        head: ["Step", "Before", "After"],
        rows: [
          [
            "Remove invisible characters",
            "`it` + zero-width space + `s`",
            "`its`",
          ],
          [
            "Make special spaces ordinary",
            "`₹` + no-break space + `500`",
            "`₹ 500`",
          ],
          [
            "Straighten quotes, dashes and …",
            "`“done” — wait…`",
            '`"done" - wait...`',
          ],
          [
            "Remove Markdown",
            "`**Note:** see [docs](https://…)`",
            "`Note: see docs`",
          ],
          ["Remove emoji", "`Great 👍🏽 deal`", "`Great deal`"],
          ["Remove accents", "`Café crème`", "`Cafe creme`"],
          [
            "Tidy spaces and blank lines",
            "`a   b` and 3 blank lines",
            "`a b` and 1 blank line",
          ],
        ],
      },
    },
    {
      heading: "Cleaning text copied from ChatGPT and other AI tools",
      paragraphs: [
        "AI chat tools answer in Markdown. In the chat window `**bold**` shows as bold and `## Heading` as a heading, but paste the answer into Gmail, WhatsApp, a Word document or a CMS and you get the raw asterisks and hash signs. Remove Markdown keeps the words and drops the symbols: bold and italic marks, heading hashes, quote markers, code backticks and fences, and link syntax, where `[text](url)` keeps only the text. Bullets written with `*` or `+` become a plain `-`, so lists still read as lists.",
        "Copied answers sometimes also contain zero-width or other invisible characters and typographic punctuation such as `—` and curly quotes. The default steps handle those too. The cleaner doesn't rewrite any words; it changes only characters and formatting. Snake-case names like `user_id` and maths like `2 * 3` are left alone, because a single underscore or asterisk only counts as Markdown when it wraps a word.",
      ],
    },
    {
      heading: "Steps to use with care",
      paragraphs: [
        "Remove emoji takes out emoji with their skin tones and flags, but keeps symbols such as `©`, `®` and `™` and keeps the digit of a keycap like `1️⃣`. Remove accents turns accented Latin letters into plain ones (`é` to `e`, `ß` to `ss`, `ł` to `l`), which helps with file names, old systems and URLs, but it changes names such as `José`. Accents in other scripts, including Devanagari vowel signs, are never touched.",
        "Keep only plain ASCII is the strongest step. It removes every character outside basic English, including `₹`, `€`, Hindi, Tamil and all other non-Latin text, so use it only for systems that accept nothing else. Invisible-character removal is careful in the other direction: joiners that hold family emoji together or shape conjuncts in Indian scripts are kept.",
        "To see exactly which hidden characters a text contains and where, open it in the [Unicode Inspector](/tools/unicode-inspector), which uses the same rules. To join lines broken by a PDF, use [Remove Line Breaks](/tools/remove-line-breaks) before cleaning.",
      ],
    },
  ],
  useCases: [
    "Pasting answers from ChatGPT, Gemini or Claude into emails and documents without stray asterisks.",
    "Cleaning product descriptions and blog posts copied from Word before pasting them into a CMS.",
    "Preparing text for SMS, old databases or systems that reject special characters.",
    "Removing hidden characters that make passwords, codes or search terms fail to match.",
  ],
  faq: [
    {
      question: "How do I remove asterisks and hashtags from ChatGPT text?",
      answer:
        "Paste the answer here with Remove Markdown ticked. Bold and italic asterisks, heading hashes, backticks and link syntax are removed and the words stay. Copy the clean text from the right.",
    },
    {
      question: "What are invisible characters and why remove them?",
      answer:
        "They are characters that take up no space, such as the zero-width space and byte order mark. They can stop searches, logins and code from working and are hard to find by eye.",
    },
    {
      question: "Will it change my words or spelling?",
      answer:
        "No. The steps that are ticked at the start only remove or replace spaces, punctuation and formatting marks. Two others change words when you tick them: Remove accents turns accented letters into plain ones, and Keep only plain ASCII deletes every letter outside the English alphabet, so Hindi text disappears. Tidying also removes the spaces at the start of lines, so don't use it on code.",
    },
    {
      question: "Does it work with Hindi and other Indian languages?",
      answer:
        "Yes. Indian scripts pass through untouched by every step except Keep only plain ASCII, and joiners that Indian scripts need are never removed.",
    },
    {
      question: "Is anything I paste uploaded?",
      answer:
        "No. All cleaning runs in your browser tab. Nothing is sent to a server or saved, so it is safe for drafts and client work.",
    },
  ],
});
