import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type an extension, a MIME type or a word such as subtitles.",
    "Copy the type, or read the row to see which extensions belong to it.",
    "To identify a file, drop it on the box below the list.",
    "Compare the result with the name. A warning appears when they don't fit together.",
  ],
  sections: [
    {
      heading: "What a MIME type is for",
      paragraphs: [
        "Browsers mostly don't look at the extension of a file. They go by the `Content-Type` header the server sends. If it is wrong, a style sheet may be ignored, a video may not play, or a page may be downloaded instead of shown.",
        "A MIME type has two parts, a group and a name, such as `image/webp`. Text can also state its encoding: `text/html; charset=utf-8`. Without it, letters such as ₹ or é may turn into nonsense.",
      ],
    },
    {
      heading: "Types people look for most",
      paragraphs: [
        "These come up again and again in upload forms and server settings.",
      ],
      table: {
        caption: "Common MIME types",
        head: ["Extension", "MIME type"],
        rows: [
          [".js", "`text/javascript`"],
          [".json", "`application/json`"],
          [".pdf", "`application/pdf`"],
          [".csv", "`text/csv`"],
          [".svg", "`image/svg+xml`"],
          [".webp", "`image/webp`"],
          [
            ".docx",
            "`application/vnd.openxmlformats-officedocument.wordprocessingml.document`",
          ],
          [
            ".xlsx",
            "`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`",
          ],
          ["Unknown", "`application/octet-stream`"],
        ],
      },
    },
    {
      heading: "How a file is recognised",
      paragraphs: [
        "Many formats begin with a fixed pattern. A PNG image always starts with the same eight bytes, whatever it is called. The page reads the beginning and the end of your file and compares them with such patterns.",
        "Word, Excel and Android files are ZIP archives inside, so the page also looks for the names of their inner parts. Formats without a fixed start, such as CSV, can only be judged by their name, and the result says so.",
      ],
    },
    {
      heading: "When name and contents don't match",
      paragraphs: [
        "Often it is harmless: a photo saved as .jpg that is really a WebP image, for example. Rename it and it opens. But if something that calls itself an invoice turns out to be a Windows program, don't open it.",
        "A matching type doesn't prove that a file is safe either. If you accept uploads on a website, check the contents on the server, not only the name and the type the browser reports. To check that a download is complete, compare its [checksum](/tools/file-checksum).",
      ],
    },
  ],
  useCases: [
    "Setting the right Content-Type on a server or storage bucket.",
    "Listing the allowed types in an upload form.",
    "Opening an attachment that arrived without an extension.",
    "Finding out why an image won't open in an editor.",
  ],
  faq: [
    {
      question: "What is the MIME type of an Excel file?",
      answer:
        "For .xlsx it is application/vnd.openxmlformats-officedocument.spreadsheetml.sheet. The older .xls uses application/vnd.ms-excel.",
    },
    {
      question: "Is it text/javascript or application/javascript?",
      answer:
        "text/javascript. The other one was common for years and still works, but the standard now recommends only text/javascript.",
    },
    {
      question: "How do I find out what type a file is?",
      answer:
        "Drop it on the page. If its contents follow a pattern this page knows, you see the real type even when the extension is missing or wrong.",
    },
    {
      question: "What does application/octet-stream mean?",
      answer:
        "Just data of an unknown kind. Browsers usually download such a file instead of showing it.",
    },
    {
      question: "Is my file uploaded?",
      answer:
        "No. Your browser reads a small part of it on your device, and nothing is sent.",
    },
  ],
});
