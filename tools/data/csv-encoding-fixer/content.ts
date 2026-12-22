import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the CSV file that shows odd characters, or paste garbled text into the box.",
    "Check the preview. The encoding is detected for you; if letters still look wrong, pick another Read as option.",
    "Leave Repair garbled characters ticked to turn sequences such as `Ã©` and `â‚¹` back into `é` and `₹`.",
    "Leave Save with UTF-8 marker for Excel ticked, then download the fixed file and open it in Excel.",
  ],
  sections: [
    {
      heading: "Why ₹ turns into â‚¹ in Excel",
      paragraphs: [
        "A CSV file is just bytes, and every program has to guess how those bytes map to letters. Modern exports use UTF-8, which covers ₹, Hindi, Tamil, accented letters and emoji. But when you double-click a CSV, Excel on Windows usually assumes an older Western encoding unless the file starts with a small marker, so each special character is read as two or three wrong ones: `é` becomes `Ã©`, `₹` becomes `â‚¹`, and a curly apostrophe becomes `â€™`. This garbling is often called mojibake.",
        "The opposite happens too. A file saved by old software in a Windows encoding shows `�` or question marks when opened as UTF-8, and Indian-language text saved without Unicode may be lost entirely, shown as `????`.",
      ],
      table: {
        caption: "Common garbled characters and what they should be",
        head: ["You see", "It should be"],
        rows: [
          ["`â‚¹`", "`₹`"],
          ["`Ã©`, `Ã¨`, `Ã¶`", "`é`, `è`, `ö`"],
          ["`â€™`, `â€œ`, `â€“`", "`’`, `“`, `–`"],
          ["`à¤¨à¤®à¤¸à¥à¤¤à¥‡`", "`नमस्ते`"],
        ],
      },
    },
    {
      heading: "Three fixes in one tool",
      paragraphs: [
        "First, the file is read in the right encoding. A byte order mark settles it; otherwise the file is checked for valid UTF-8 and UTF-16, and falls back to Western Windows encoding. You can switch Read as to Cyrillic, Greek, Turkish, Arabic, Central European, Japanese, Chinese or Korean encodings and watch the preview change until the text looks right. A warning shows how many characters can't be read in the chosen encoding.",
        "Second, Repair garbled characters reverses mojibake that is already saved in the file, which happens when someone opened a UTF-8 file in Excel, saw the garbled text and saved it again. Each garbled sequence is converted back only when it forms a valid character, so correct accented text such as `Café` or `Straße` is left alone, and text garbled twice is repaired too.",
        "Third, the result is saved as UTF-8 with the marker Excel looks for, so the next time anyone opens it, ₹ and every script display properly.",
      ],
    },
    {
      heading: "What can't be recovered",
      paragraphs: [
        "If a file was saved in an encoding that has no way to store a character, the character was replaced by `?` at the time of saving and the original is gone. This is common when Hindi or Tamil text is saved from Excel as plain CSV rather than CSV UTF-8. No tool can bring those letters back, so export again from the original source and choose a UTF-8 or Unicode option.",
        "Your file is read on your device and never uploaded. After fixing the encoding, the [CSV Cleaner](/tools/csv-cleaner) can remove leftover invisible characters, and the [CSV Validator](/tools/csv-validator) can check the file's structure.",
      ],
    },
  ],
  useCases: [
    "Fixing ₹ signs that show as â‚¹ in a sales or GST report opened in Excel.",
    "Repairing customer names with accents or Indian scripts in a CRM export.",
    "Reading old exports from accounting or billing software that used Windows encodings.",
    "Making a CSV that colleagues can open in Excel without any special import steps.",
  ],
  faq: [
    {
      question: "Why does Excel show strange characters in my CSV?",
      answer:
        "The file is UTF-8 but Excel read it with an older encoding, so each special character became two or three others. Saving it here with the UTF-8 marker makes Excel read it correctly.",
    },
    {
      question: "How do I make Excel show the rupee symbol from a CSV?",
      answer:
        "Open the file here, leave Save with UTF-8 marker for Excel ticked and download it. Excel recognises the marker and shows ₹ instead of â‚¹.",
    },
    {
      question: "Can garbled text like Ã© be fixed after it has been saved?",
      answer:
        "Yes, in most cases. Repair garbled characters converts sequences like Ã© and â‚¹ back into é and ₹, even if the file was saved again in the garbled state.",
    },
    {
      question: "My Hindi text shows as ???? Can it be fixed?",
      answer:
        "Not from that file. Question marks mean the letters were thrown away when it was saved. Export it again from the source, choosing CSV UTF-8 or a Unicode format.",
    },
  ],
});
