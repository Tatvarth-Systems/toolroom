import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the address of a video, Short, playlist or channel. A name such as `@YouTube` works too.",
    "For a video, type where it should start, for example 2:30.",
    "Copy the short or the full link.",
    "For your website, choose options such as captions or repeat, and copy the code.",
  ],
  sections: [
    {
      heading: "Send people to the right moment",
      paragraphs: [
        "Forty minutes of a lecture, and the answer sits at 31:20. A link with a start time takes people there. YouTube's own Share window can do it as well, but only while you have the video open, and in the phone app the option is easy to miss. Here you paste the address and type the time as minutes and seconds.",
        "The link you get is also cleaner. Addresses copied from the app carry a code after `si=` that says which share the click came from. This page rebuilds the address from the video's ID, so such extras are gone. If you paste a link that has a start time already, it is taken over and you can change it.",
      ],
      table: {
        caption: "What you can make from an address",
        head: ["You paste", "You get"],
        rows: [
          ["A video", "Short and full link with start time, embed code"],
          [
            "A Short",
            "A link to the normal player with a timeline, upright embed code",
          ],
          ["A playlist", "A tidy link and embed code"],
          ["A channel or @name", "A subscribe link and the channel link"],
        ],
      },
    },
    {
      heading: "Embedding without surprises",
      paragraphs: [
        "The code works in any website that accepts HTML. The player fills the width it is given and keeps its shape, so it fits phones too. It loads only when visitors scroll near it, which keeps the page fast.",
        "Privacy Enhanced Mode is switched on at first. It loads the player from youtube-nocookie.com, and Google describes it as a way to show videos without using the viewing to personalise YouTube for that visitor. It isn't a replacement for a consent notice where the law asks for one. Repeat plays a video in a loop. Stop at works in embedded players only, since normal YouTube links have no end time.",
        "Two wishes can't be fulfilled any more. Related videos can't be switched off, only limited to the same channel, and the YouTube logo stays. Any generator that promises otherwise relies on settings that Google has retired.",
      ],
    },
    {
      heading: "About the subscribe link",
      paragraphs: [
        "Adding `?sub_confirmation=1` to a channel address makes YouTube ask visitors whether they want to subscribe. They still decide themselves. YouTube doesn't mention this in its help pages, so it may change. Reports say that it shows up in browsers on computers, while phones often just open the channel.",
        "It needs the address of the channel, not of a video. For print or slides, make a code from it with the [QR Code Generator](/tools/qr-code-generator). If your video is long, chapters help viewers more than any link, and the [YouTube Chapters Generator](/tools/youtube-chapters-generator) checks yours against YouTube's rules. This page isn't connected to YouTube or Google.",
      ],
    },
  ],
  useCases: [
    "Teachers linking to the exact minute of a lecture.",
    "Website owners adding a video that starts after the intro.",
    "Creators putting a subscribe link in a newsletter.",
    "Viewers who want to watch a Short with a timeline.",
  ],
  faq: [
    {
      question: "How do I link to a specific time in a YouTube video?",
      answer:
        "Paste the address, type the time under Start at, such as 2:30, and copy the link. By hand, add ?t=150 to a youtu.be link, with the time in seconds.",
    },
    {
      question: "Can a YouTube link have an end time?",
      answer:
        "Not a normal link. Only the embedded player on a website knows an end, so use Stop at and the embed code. Or make a clip on YouTube itself, if the channel allows it.",
    },
    {
      question: "Why does the embedded video say it is unavailable?",
      answer:
        "The owner may have switched off embedding, or the video is private or has an age limit. Nothing in the code can change that.",
    },
    {
      question: "Can I download videos with this?",
      answer:
        "No. This page only writes links and code. It never contacts YouTube and doesn't load the video.",
    },
  ],
});
