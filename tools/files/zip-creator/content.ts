import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop files or whole folders on the page. You can add more in several steps.",
    "Take out what shouldn't go in with the cross behind its name.",
    "Give the ZIP a name, or keep the suggested one.",
    "Press Create ZIP. It is saved to your downloads.",
  ],
  sections: [
    {
      heading: "Folders stay folders",
      paragraphs: [
        "Drop a folder and everything in it comes along, including folders inside folders. The other person unpacks the ZIP and finds the same structure, with the dates on which your files were last changed. You can also gather files from different places and pack them together, which is awkward in most file managers.",
        "Empty folders are the exception. Browsers don't report them when you choose a folder, so they are left out. Put a small text file into a folder if it has to be there.",
      ],
    },
    {
      heading: "No clutter from your computer",
      paragraphs: [
        "macOS and Windows hide small files in your folders, such as `.DS_Store`, `Thumbs.db` and `desktop.ini`. On the other person's computer they show up as strange extras. This tool finds them and leaves them out. If you want an exact copy of a folder, tick the box that includes them.",
      ],
    },
    {
      heading: "How much smaller will it get?",
      paragraphs: [
        "That depends on what you pack. Text, spreadsheets saved as CSV, logs, program code and uncompressed pictures shrink a lot. Photos, videos, music and Office documents are compressed already, so a ZIP only puts them together. The tool knows such files by their ending and doesn't waste time on them.",
        "So a ZIP won't make a holiday album fit into an email. Reduce the pictures first with the [Image Compressor](/tools/image-compressor), or divide them with the [ZIP Splitter](/tools/zip-splitter).",
      ],
      table: {
        caption: "What to expect from a ZIP",
        head: ["Files", "Usually"],
        rows: [
          ["Text, CSV, logs, code", "Much smaller"],
          ["PDF documents", "A little smaller"],
          ["Word, Excel, PowerPoint", "About the same"],
          ["JPG, HEIC, PNG, MP4, MP3", "About the same"],
        ],
      },
    },
    {
      heading: "It opens everywhere",
      paragraphs: [
        "The result is a standard ZIP. Windows, macOS, Linux, Android and iPhones open it without extra software. File names are stored in Unicode, so names in Hindi, Tamil, Arabic or with accents arrive as you wrote them. Two files that would end up with the same name are told apart by a number, so none is lost.",
      ],
    },
  ],
  useCases: [
    "Handing in an assignment that has to be a single file.",
    "Sending a folder of documents to an accountant or a client.",
    "Putting files together on a phone or a computer without a ZIP program.",
    "Packing a project without the hidden files of your system.",
  ],
  faq: [
    {
      question: "Are my files uploaded to make the ZIP?",
      answer:
        "No. The ZIP is written by your browser on your own device, so it is also not held up by a slow connection.",
    },
    {
      question: "How large can the ZIP be?",
      answer:
        "There is no fixed limit. On a computer, several gigabytes work if there is enough free disk space. On a phone, stay below a few hundred megabytes.",
    },
    {
      question: "Can I add a password?",
      answer:
        "Yes, with Password Protect ZIP. It takes the same files and folders, or a ZIP that you have already made.",
    },
    {
      question: "Are my original files changed or moved?",
      answer: "No. They are only read. The ZIP is a new file beside them.",
    },
    {
      question: "What does turning off Make files smaller do?",
      answer:
        "The files are put into the ZIP as they are. That is quicker, and for photos and videos the size is nearly the same anyway.",
    },
  ],
});
