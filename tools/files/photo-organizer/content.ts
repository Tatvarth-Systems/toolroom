import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your photos and videos, or a whole folder with subfolders.",
    "Press Sort by date. The dates are read from the files.",
    "Choose how the folders should look, for example one for each month.",
    "Look through the sorted folders on the page.",
    "Save the sorted copy as a folder in Chrome and Edge, or as a ZIP.",
  ],
  sections: [
    {
      heading: "Where the date comes from",
      paragraphs: [
        "The date that your computer shows is often the day a photo was copied. So the tool looks for something better first, and tells you how many files were sorted by which kind of date.",
      ],
      table: {
        caption: "Dates, in the order they are used",
        head: ["Source", "Where it is found"],
        rows: [
          [
            "Date taken",
            "Inside JPG, HEIC and most RAW files (DNG, CR2, NEF, ARW, ORF, PEF, SRW; not CR3, RAF or RW2), and in MP4 and MOV",
          ],
          ["File name", "IMG_20260114_093012, or IMG-20260114-WA0007"],
          ["Last change", "Only if you allow it, since it may be wrong"],
          ["None", "The file goes into the folder No date"],
        ],
      },
    },
    {
      heading: "Photos from WhatsApp",
      paragraphs: [
        "Messengers usually remove the details that a camera stores, including the date. But the names of saved pictures still say when they were sent: `IMG-20251231-WA0007.jpg` is from 31 December 2025. These names are understood, as are those of screenshots and of many phone cameras. The day of sending isn't always the day of the photo, though.",
      ],
    },
    {
      heading: "Folders that stay useful",
      paragraphs: [
        "Folders by year and month suit most collections. They start with numbers, so every device shows them in the right order. A folder for each day only pays off if you take many photos. With date and time in front of the names, pictures from two phones also line up within a folder.",
        "Nothing gets lost on the way. Two photos with the same name are told apart by a number, and files that aren't pictures go into a folder of their own.",
        "You can change the kind of folders as often as you like before saving, and the preview follows at once. The dates are read only the first time.",
      ],
    },
    {
      heading: "Before you start",
      paragraphs: [
        "Collections that were put together from several phones often hold the same picture twice. Run them through the [Duplicate File Finder](/tools/duplicate-file-finder) first. If you only want better names and no new folders, use [Batch Rename Files](/tools/batch-rename-files).",
        "Try it with the pictures of one month before you sort ten years. That way you see quickly whether the folders suit you.",
      ],
    },
  ],
  useCases: [
    "Bringing order to a phone's camera folder after copying it.",
    "Putting the photos of a family into one collection.",
    "Sorting pictures and videos that were saved from chats.",
    "Preparing an archive of RAW files by year.",
  ],
  faq: [
    {
      question: "Are my photos uploaded?",
      answer:
        "No. The dates are read in your browser, and the sorted copy is written on your device.",
    },
    {
      question: "Are the originals moved?",
      answer:
        "No, you get a sorted copy. Check it, and delete the old folder yourself. You need free space for both until then.",
    },
    {
      question: "Do photos lose quality or details?",
      answer:
        "No. The files are copied as they are, with camera details and location. Only the folder is new, and the name if you add the date.",
    },
    {
      question: "How many photos can I sort at once?",
      answer:
        "Thousands. For many gigabytes, use Chrome or Edge on a computer and save as a folder, since a ZIP of that size needs a lot of memory.",
    },
    {
      question: "Why is a video a few hours off?",
      answer:
        "Phones usually store the time of a video in world time, and it is shown in the time zone of your computer. Many cameras store their own local time instead, which then looks shifted. Around midnight or after a journey, that can be another day.",
    },
  ],
});
