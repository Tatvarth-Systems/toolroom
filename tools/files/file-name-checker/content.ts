import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the folder that won't copy or sync, or paste a list of names.",
    "Choose Windows, OneDrive and SharePoint, or both.",
    "Enter where the files will go, so that long paths are counted right.",
    "Read what is wrong with each name and what would be better.",
    "Save a corrected copy, or the list to rename files yourself.",
  ],
  sections: [
    {
      heading: "Why good files get stuck",
      paragraphs: [
        "A Mac accepts nearly every name, for example one with a question mark. Windows and OneDrive don't. The file then stays behind when a folder is synced, copied to a USB stick or unpacked, sometimes with an error that doesn't say why. This page checks all names at once and gives the reason for each.",
        "The rules come from the documentation of Microsoft for Windows, OneDrive and SharePoint.",
      ],
      table: {
        caption: "What is refused",
        head: ["Rule", "Windows", "OneDrive and SharePoint"],
        rows: [
          ['Characters " * : < > ? / \\ |', "Refused", "Refused"],
          ["Space at the start", "Allowed", "Refused"],
          ["Space at the end", "Refused", "Refused"],
          ["Dot at the end", "Refused", "Not mentioned"],
          ["Names such as CON, AUX, NUL, COM1", "Refused", "Refused"],
          ["Names that start with ~$, or contain _vti_", "Allowed", "Refused"],
          ["Longest path", "260 characters", "400 characters"],
        ],
      },
    },
    {
      heading: "Path too long",
      paragraphs: [
        "It isn't the name alone that counts, but the whole way to the file: every folder, every separator and the name. Many Windows programs stop at 260 characters, one of which is an invisible end mark. Windows can be set to allow more, but not every program follows. OneDrive and SharePoint allow 400.",
        "That is why a folder can be fine on your desktop and fail when it is moved into a deeper place. Enter the new place, and its length is added to each path. If a shorter file name solves the problem, the tool suggests one. If the folders alone are too long, it says so.",
      ],
    },
    {
      heading: "Names that only differ in capitals",
      paragraphs: [
        "`Logo.png` and `logo.png` can lie side by side on many Linux systems. Windows takes them for the same name, so one would replace the other. Such pairs are found, and the second gets a number.",
      ],
    },
    {
      heading: "Worth a look, but no obstacle",
      paragraphs: [
        "Some findings are only hints. OneDrive accepts # and %, but a few organisations haven't switched that on. Files ending in `.tmp` aren't synced. And invisible characters, which come along when a name is copied from a website or a chat, make a file hard to find by typing its name.",
        "To give files completely new names, go on to [Batch Rename Files](/tools/batch-rename-files).",
      ],
    },
  ],
  useCases: [
    "Finding out why OneDrive doesn't sync some files.",
    "Preparing a folder from a Mac for colleagues with Windows.",
    "Checking a file server before it moves to SharePoint.",
    "Shortening paths before a project is archived in a deeper folder.",
  ],
  faq: [
    {
      question: "Does the page rename files in my folder?",
      answer:
        "No. It suggests names, and saves a corrected copy if you want one. The files you dropped stay as they are.",
    },
    {
      question: "Is the content of my files read?",
      answer:
        "Not for the check, which needs only the names. They are read when you save a corrected copy, on your device and without any upload.",
    },
    {
      question: "OneDrive still doesn't sync, but all names are fine. Why?",
      answer:
        "Then it is something else: no space left in the account, a file that is open in a program, or a type that your organisation has blocked. Click the cloud symbol to see what OneDrive says.",
    },
    {
      question: "Do the rules also apply to a USB stick?",
      answer:
        "Sticks formatted for Windows refuse the same characters. Check with Windows only, and leave the folder field empty.",
    },
    {
      question: "Why should I avoid names like AUX or CON?",
      answer:
        "Windows has reserved them for devices since the days of DOS. Many programs and older Windows versions refuse even `aux.txt`, whatever the ending is, and Microsoft still advises against such names.",
    },
  ],
});
