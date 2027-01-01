import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more videos onto the box.",
    "Choose By quality, or To a size if there is a limit to meet.",
    "Read below each file how large it will be, and how many pixels it gets.",
    "Press Compress and keep the tab open until it is done.",
    "Watch the result before you delete the original.",
  ],
  sections: [
    {
      heading: "By quality, or to a size",
      paragraphs: [
        "By quality is for making room. Light keeps the picture close to the original, Medium suits most videos from a phone, and Strong is for clips that are watched once on a small screen. The page estimates the result before it starts.",
        "To a size is for forms, chats and mailboxes with a fixed limit. Type the number of megabytes. The page spreads that amount over the length of the video and chooses picture size, frame rate and sound to match. If the file still comes out too large, it is made again with less data until it fits.",
      ],
    },
    {
      heading: "Limits you may have to meet",
      paragraphs: [
        "The figures below come from the help pages of the services and were checked in December 2026. Email needs some caution. Attachments are rewritten as text on their way, which makes them about a third larger, so 18 MB is a safe size for a limit of 25.",
        "WhatsApp names different limits for different devices, so this page doesn't state one. Try 16 MB if a chat refuses your video, or send it as a document, which may be much larger.",
      ],
      table: {
        caption: "Official limits for one file",
        head: ["Service", "Limit", "Type here"],
        rows: [
          ["Gmail, personal account", "25 MB for all attachments", "18"],
          ["Discord without Nitro", "20 MB", "20"],
          ["A form or portal", "See its own hint", "A little less"],
        ],
      },
    },
    {
      heading: "Length matters more than anything",
      paragraphs: [
        "A limit in megabytes has to be shared by all seconds. Twenty megabytes are plenty for half a minute in Full HD, but thin for ten minutes. The page then makes the picture smaller, because a small clean picture looks better than a large one full of blocks.",
        "The best way to save data is to leave out what nobody needs. Cut the start and the end with the [Video Trimmer](/tools/video-trimmer) first, and every second that stays looks better.",
      ],
    },
    {
      heading: "When a video doesn't get smaller",
      paragraphs: [
        "Clips from messengers and social networks were compressed before. Doing it again saves little and costs quality each time. If the new file isn't smaller, the page says so, and you should keep the original. Always start from the first recording if you still have it.",
      ],
    },
  ],
  useCases: [
    "Attaching a phone video to an email.",
    "Uploading a clip to a form with a size limit.",
    "Sharing a game clip on Discord.",
    "Making room on a full phone or disk.",
  ],
  faq: [
    {
      question: "How do I compress a video to an exact size?",
      answer:
        "Choose To a size and type the megabytes. The result stays at or below that number. It can be smaller if the video doesn't need all of it.",
    },
    {
      question: "Will I see a difference?",
      answer:
        "At Light hardly, at Strong yes, above all in fast scenes and fine patterns such as leaves. Compare both videos on the screen they are meant for.",
    },
    {
      question: "Which format do I get?",
      answer:
        "An MP4 with H.264. Only a video that already fits the size you typed stays as it is. Nearly every phone, computer and website plays it.",
    },
    {
      question: "Are my videos uploaded?",
      answer:
        "No. The work is done on your device, which is why long videos take a while on an older phone.",
    },
    {
      question: "What does a megabyte mean here?",
      answer:
        "One million bytes. Some services count a little more, so a file made here fits either way.",
    },
  ],
});
