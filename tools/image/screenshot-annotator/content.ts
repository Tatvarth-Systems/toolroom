import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Take a screenshot and paste it here with Ctrl+V or ⌘V.",
    "Pick Arrow, Step, Text or another tool and draw on the picture.",
    "Click a mark to move it, resize it or change its color.",
    "Cover names, numbers and passwords that nobody should see.",
    "Press Copy and paste the picture into your message, or download it.",
  ],
  sections: [
    {
      heading: "Explain it in one picture",
      paragraphs: [
        "“Click the button at the top right, no, the other one.” A single arrow saves that whole conversation. A good marked-up screenshot shows one thing, points at it, and leaves out the rest. Three arrows are a lot, six are a puzzle.",
        "For anything with an order, use Step instead of arrows. Every click places the next number, so readers know where to begin. If you remove a step in the middle, those after it count down by themselves and you never have to renumber.",
      ],
      table: {
        caption: "Which mark for what",
        head: ["You want to", "Use"],
        rows: [
          ["Point at one button", "Arrow"],
          ["Show the order of several clicks", "Step"],
          ["Frame a whole area", "Box or Oval"],
          ["Stress a line of text", "Highlight"],
          ["Say why something is wrong", "Text"],
          ["Hide a password or a number", "Cover"],
          ["Hide a face or a profile picture", "Pixelate"],
        ],
      },
    },
    {
      heading: "Look for private things first",
      paragraphs: [
        "Screenshots show more than you meant to share: open tabs, notifications, email addresses, customer names, keys in an address bar. Go around the edges once before you send one.",
        "Cover paints a solid box over the pixels, and the saved picture holds nothing underneath. Pixelate looks lighter but isn't made for text. There are programs that can guess short words and numbers from the squares, so keep it for faces and backgrounds. If hiding things is all you want, [Blur Image](/tools/blur-image) has more options for it.",
      ],
    },
    {
      heading: "Quick to use",
      paragraphs: [
        "Copy puts the finished picture on the clipboard, without a file on your desktop that you have to delete later. Paste it into a chat, a ticket, an email or a document.",
        "After an arrow, box or text the tool goes back to Select, so you can adjust it right away. Steps and the pen stay active, as they are mostly used several times in a row. With the keyboard, Delete removes what is chosen, the arrow keys move it, and Ctrl+Z or ⌘Z takes back the last change.",
        "Everything is drawn at the real size of the screenshot. Text in the screenshot stays as crisp as it was when you save as PNG.",
      ],
    },
  ],
  useCases: [
    "Reporting a bug with an arrow at the exact spot.",
    "Writing step-by-step instructions for parents, students or customers.",
    "Giving feedback on a design or a draft page.",
    "Asking for help without showing your account number.",
  ],
  faq: [
    {
      question: "How do I take a screenshot?",
      answer:
        "On Windows press Windows+Shift+S and mark an area. On a Mac press Control+Shift+⌘+4, which copies the area instead of saving a file. Then paste it here.",
    },
    {
      question: "Can covered text be made visible again?",
      answer:
        "Not from the picture you save or copy when you used Cover, since the pixels are replaced. The original screenshot still has everything, so make sure to send the new one.",
    },
    {
      question: "Can I mark up photos as well?",
      answer:
        "Yes, any picture works, for example a photo of a machine with numbered parts. Thickness and text grow with the picture, so they fit large photos too.",
    },
    {
      question: "Can I come back later and move the arrows?",
      answer:
        "Only while the page is open. The marks aren't stored anywhere, and in the saved picture they are part of the pixels. The page warns you before you close it with unsaved marks.",
    },
    {
      question: "Why is there no Copy in my browser?",
      answer:
        "The button is always there, but some older browsers don't let websites copy pictures. You get a message then, and Download does the same job.",
    },
  ],
});
