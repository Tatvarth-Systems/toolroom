import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your list of names, one folder per line, or choose an example.",
    "Add subfolders that every folder should have, if you need them.",
    "Check the folders in the preview.",
    "Save them straight to your disk in Chrome and Edge, or as a ZIP to unpack.",
  ],
  sections: [
    {
      heading: "From a list to real folders",
      paragraphs: [
        "A folder for each of 40 students, each client or each week of the year: by hand, that is a boring half hour with typing errors. If the names are in a spreadsheet, copy the column and paste it here. Two columns next to each other become folders with subfolders, so Class 7 beside Asha makes a folder Asha in Class 7.",
        "The second box is for folders that repeat. Write Offers, Invoices and Contracts there, and each client gets all three.",
      ],
    },
    {
      heading: "Ways to write a list",
      paragraphs: [
        "You can mix all of these. The preview shows at once what comes out.",
      ],
      table: {
        caption: "What a line makes",
        head: ["Line", "Folders"],
        rows: [
          ["Clients/Mehta", "Mehta in the folder Clients"],
          ["A line that is moved in", "A subfolder of the line above"],
          ["Week {1-52}", "Week 1 to Week 52"],
          ["Room {01-20}", "Room 01 to Room 20"],
          ["2026/{months}", "01 January to 12 December in 2026"],
        ],
      },
    },
    {
      heading: "Copy the structure of another folder",
      paragraphs: [
        "Open a finished project in [Folder to File List](/tools/folder-to-file-list), choose Folder tree, hide the files and copy the text. Paste it here, and you get the same empty folders for the next project. The lines of the drawing are understood.",
        "It is worth keeping one good structure as a text file for that. When a new client or a new year begins, paste it, change the first line, and the whole set stands ready in seconds.",
      ],
    },
    {
      heading: "Names that work everywhere",
      paragraphs: [
        "Characters that Windows doesn't allow, such as a question mark or a colon, are replaced, and you see which names were changed. Folders that only differ in capital letters are treated as one, as on Windows and most Macs.",
        "Put numbers in front if the order matters, such as 01 Offers and 02 Invoices. File managers sort by name, so the folders then stay in the order of your work instead of the alphabet. Use two digits from the start if there may be more than nine.",
      ],
    },
  ],
  useCases: [
    "A folder for each student, with one for every subject in it.",
    "The same set of folders for each new client or project.",
    "Folders for the months or weeks of a year.",
    "An empty structure for a shared drive that a team fills later.",
  ],
  faq: [
    {
      question: "How do I create folders from an Excel list?",
      answer:
        "Mark the cells in Excel, copy them and paste them into the first box. Each row becomes a folder, and further columns become subfolders.",
    },
    {
      question: "Can the folders be made right where I need them?",
      answer:
        "Yes, in Chrome and Edge on a computer: press Save as a folder and choose the place. In other browsers you get a ZIP that you unpack there.",
    },
    {
      question: "What happens if a folder is there already?",
      answer:
        "All new folders go into one folder around them, whose name you choose. If that name is taken, a number is added, so nothing you have is touched.",
    },
    {
      question: "Is there a limit?",
      answer:
        "20,000 folders at once, which mainly protects you from a slip in a number.",
    },
  ],
});
