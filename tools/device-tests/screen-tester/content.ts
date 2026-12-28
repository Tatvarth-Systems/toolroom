import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Wipe the screen, because dust looks just like a dead dot.",
    "Press Test the screen. The first picture fills the whole display.",
    "Look from up close, then press → or tap for the next picture.",
    "Press Esc to leave. On a phone, tap once and use the cross.",
    "For a touch screen, press Test touch and paint every field with a finger.",
  ],
  sections: [
    {
      heading: "What to look for in which picture",
      paragraphs: [
        "One white page isn't enough. Each fault shows best on another background, so take a few seconds for every picture.",
      ],
      table: {
        caption: "Faults and where they show",
        head: ["Fault", "What it looks like", "Best picture"],
        rows: [
          ["Dead dot", "Always black", "White"],
          [
            "Stuck dot",
            "Always red, green or blue",
            "Black and the three colors",
          ],
          [
            "Backlight bleed",
            "Bright clouds at the edges",
            "Black, in a dark room",
          ],
          ["Burn-in", "Shadow of a taskbar or a logo", "Gray"],
          ["Bands", "Steps instead of a smooth change", "Gradient"],
          ["Ghosting", "A tail behind moving things", "Motion"],
        ],
      },
    },
    {
      heading: "Dead or only stuck?",
      paragraphs: [
        "A Full HD screen has 1,920 × 1,080 = 2,073,600 dots, and each has a red, a green and a blue part. A dead one gets no power and stays black. A stuck one is always on in one color. Stuck dots sometimes recover by themselves or after hours of changing pictures. Dead ones don't.",
        "A few bad dots are not always a reason for a free repair. Many makers set a number, which can depend on the place on the screen. Read the warranty terms, take a photo of the dot, and look at a new screen during the first days, while returning it is still easy.",
      ],
    },
    {
      heading: "Checking a used phone or laptop",
      paragraphs: [
        "Start with white at full brightness, then black with your hand around the screen, then gray. On phones with an OLED display gray matters most, because that is where burn-in from the status bar and the keyboard shows. After that paint the touch fields, especially along the edges and around the camera. A strip that stays white is a sign of a broken or cheaply replaced screen.",
        "Two more minutes are well spent on the [keyboard](/tools/keyboard-tester), the [speakers](/tools/speaker-test) and the [microphone](/tools/microphone-test).",
      ],
    },
    {
      heading: "What the numbers mean",
      paragraphs: [
        "Dots, as set now, comes from your settings and the zoom of the page, so set the zoom to 100% first. If the number is lower than what the maker promises, the system doesn't use the full resolution, and text looks soft. The pictures a second are measured with this page. Battery saving can halve them, and phones often lower them while nothing moves.",
      ],
    },
  ],
  useCases: [
    "Looking for dead dots on the day a new monitor arrives.",
    "Checking the screen of a used phone before paying.",
    "Seeing whether a monitor really runs at 144 Hz.",
    "Testing the touch panel of a shop counter or a kiosk.",
  ],
  faq: [
    {
      question: "Can this repair a stuck dot?",
      answer:
        "No, it only shows it. Some people run quickly changing colors for hours, which sometimes helps with a stuck dot. We don't offer it because strong flicker can harm people who are sensitive to it.",
    },
    {
      question: "Are light corners on black normal?",
      answer:
        "A little is normal on LCD screens, as their light comes from behind. If you notice it during a dark film at normal brightness, ask for an exchange. OLED screens should show nothing at all.",
    },
    {
      question: "Why can't I leave the address bar on my iPhone?",
      answer:
        "Safari on the iPhone doesn't let pages use the full screen. Turn the phone or scroll the bar away before you start, or add the page to the home screen.",
    },
    {
      question: "How do I test a second monitor?",
      answer:
        "Drag the browser window over to it and start again. The picture opens on the screen where the window is.",
    },
    {
      question: "Does a screenshot show a dead dot?",
      answer:
        "No. A screenshot saves what the computer sent, not what the display shows. Take a photo with another device instead.",
    },
  ],
});
