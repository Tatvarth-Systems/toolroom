import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Fill in your name, job and the ways to reach you.",
    "Choose a layout, a font and your company's color.",
    "Add the web address of your logo, if you have one.",
    "Press Copy signature.",
    "Paste it into the signature settings of your mail program and save.",
  ],
  sections: [
    {
      heading: "Where to paste it",
      paragraphs: [
        "The copied signature keeps its colors and links. Paste it with Ctrl + V, or Cmd + V on a Mac, into the box for signatures. The names of the menus change now and then.",
      ],
      table: {
        caption: "Signature settings",
        head: ["Program", "Where to look"],
        rows: [
          [
            "Gmail in the browser",
            "Settings, See all settings, General, Signature",
          ],
          [
            "Outlook on the web and new Outlook",
            "Settings, Accounts, Signatures",
          ],
          ["Classic Outlook", "File, Options, Mail, Signatures"],
          ["Apple Mail", "Settings, Signatures"],
          [
            "Thunderbird",
            "Account settings, tick Use HTML, then paste the copied HTML",
          ],
        ],
      },
    },
    {
      heading: "Why the logo needs a web address",
      paragraphs: [
        "A signature is a small web page, and the logo is loaded from where it lies. Upload it to your own website and enter its address, which should end in .png or .jpg. Google Drive and Dropbox links open a page around the picture and usually don't work.",
        "Without a website, leave the logo out here, paste the signature, and use the picture button of your mail program. Save the logo at twice the width you show it, so that it looks sharp on phones.",
      ],
    },
    {
      heading: "Keep it short",
      paragraphs: [
        "People look for one thing in a signature: how to reach you. Four or five lines are enough. Leave out quotes, a second phone number that nobody answers and rows of icons. Gmail accepts at most 10,000 characters, formatting included, and the checks show how many you use.",
        "Not every program shows pictures at first. So never put your phone number into an image. As text it can be tapped, copied and read aloud.",
      ],
    },
    {
      heading: "Made for difficult mail programs",
      paragraphs: [
        "Mail programs ignore much of what works on websites, and some versions of Outlook draw emails with the engine of Word. This signature therefore uses plain tables, fonts that every computer has, and the style on each element. There is no tracking and no link back to us.",
        "When you reply, a long signature repeats under every message. Gmail and Outlook can use a second, shorter one for replies. The layout with one line each suits that.",
      ],
    },
  ],
  useCases: [
    "Giving everyone in a small company the same signature.",
    "A freelancer who wants to look settled from the first email.",
    "Adding a link for booking a call or leaving a review.",
    "Putting registration details under business emails.",
  ],
  faq: [
    {
      question: "Why does my signature look different after sending?",
      answer:
        "The mail program of the other person decides. In dark mode, many change the colors on their own. Send a test to a Gmail and an Outlook address before you use it.",
    },
    {
      question: "Can I use it on my phone?",
      answer:
        "In the Gmail app, leave the mobile signature off: it then uses the one you set up on the computer. A mobile signature of its own is plain text. On an iPhone, open an email with your signature, copy it and paste it into the signature settings of Mail.",
    },
    {
      question: "Is it really free?",
      answer:
        "Yes. There is no account, no hidden link and no picture that counts who opens your emails.",
    },
    {
      question: "Can I set it up for the whole team?",
      answer:
        "Tick Remember on this device or save a file, then change the name, title and number for each colleague. Send them the HTML file, or paste it for them.",
    },
  ],
});
