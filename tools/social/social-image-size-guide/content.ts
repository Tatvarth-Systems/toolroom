import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a platform, or show one kind of picture, such as covers, for all of them.",
    "Drop a picture of your own to compare it with every size in the list.",
    "Read under each size whether your picture fits, what gets cut off and whether it is too small.",
    "Copy the size you need, or open the source to read the platform's own words.",
  ],
  sections: [
    {
      heading: "Official sizes and common habits aren't the same",
      paragraphs: [
        "Size charts on the web are often copied from one another for years. This list says where each figure comes from. **Official** means that the platform prints it in its own help pages, and the word links to that page. **Commonly used** means that no public page of the platform names a size, although most designers work with this one and it does well in the app.",
        "The difference matters. LinkedIn's help page, for example, asks for a company cover of 1512 × 256 pixels, while many charts still show older numbers. YouTube now recommends thumbnails of 3840 × 2160 pixels, not the 1280 × 720 that most guides repeat.",
      ],
    },
    {
      heading: "If you want to remember only four",
      paragraphs: [
        "Most posts can be made from four shapes. Design in one of them, keep the important part near the middle, and the other platforms lose little. A story is the exception: it is so tall that it deserves a version of its own.",
      ],
      table: {
        caption: "Four sizes that cover most posts",
        head: ["Shape", "Pixels", "Works for"],
        rows: [
          [
            "4:5",
            "1080 × 1350",
            "Feed posts on Instagram, Facebook, LinkedIn and Threads",
          ],
          [
            "9:16",
            "1080 × 1920",
            "Stories, Reels, TikTok, Shorts and WhatsApp Status",
          ],
          ["1.91:1", "1200 × 630", "Preview pictures of shared links"],
          ["16:9", "1600 × 900", "Landscape posts on X"],
        ],
      },
    },
    {
      heading: "What the check of your picture tells you",
      paragraphs: [
        "A platform fills its frame with your picture. When the shapes differ, it cuts off two opposite edges, and the check says which ones and how much. When the picture has fewer pixels than the size, it has to be enlarged and looks softer. More pixels than needed do no harm, since the platform makes the picture smaller by itself.",
        "Two things can't be read from numbers. Covers are cut differently on phones and computers, and a profile picture often lies over one corner. For upright videos, the app puts buttons and texts on top; the [Safe Zone Checker](/tools/safe-zone-checker) shows where.",
      ],
    },
  ],
  useCases: [
    "Briefing a designer with sizes that can be traced back to the platform.",
    "Finding out why a cover photo loses the top of everybody's head.",
    "Checking whether an old logo has enough pixels for a new profile.",
    "Deciding on one format for a campaign that runs on several platforms.",
  ],
  faq: [
    {
      question: "What is the best size for an Instagram post?",
      answer:
        "1080 × 1350 pixels, which is 4:5, takes up a lot of the screen and is safe almost everywhere. Instagram also keeps photos up to 1080 × 1440 pixels, which is 3:4. Anything taller is cropped.",
    },
    {
      question: "Should I upload larger pictures than listed?",
      answer:
        "You can. Platforms make them smaller and compress them. Pictures that already have the right size leave less of that work to the platform, so you know what comes out.",
    },
    {
      question: "Why is a size marked as commonly used?",
      answer:
        "Because we found no public help page of that platform that names it. It is a sound choice, but the platform hasn't promised anything.",
    },
    {
      question: "How current is this list?",
      answer:
        "The date of the last check stands below the list. Platforms change sizes without notice, so follow the link to the source before you order an expensive design.",
    },
    {
      question: "Is my picture uploaded for the check?",
      answer:
        "No. Your browser reads its width, height and file size on your device. Nothing is sent to us or to any platform.",
    },
  ],
});
