import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Click each button inside the field, and see its number go up.",
    "Turn the wheel slowly in one direction, then in the other.",
    "Click the left button slowly 20 times. One press has to count as one.",
    "Move the mouse quickly in circles for a few seconds to measure its reports.",
  ],
  sections: [
    {
      heading: "Is my mouse double clicking by itself?",
      paragraphs: [
        "It is the most common fault of an old mouse. The metal spring inside the switch gets tired and touches twice, so one press opens a file you only wanted to select, or drops what you are dragging.",
        "The test calls a click suspicious if it follows the one before within 80 milliseconds, or if the button is back within 25 milliseconds after letting go. A quick double click by hand usually takes 100 to 250 milliseconds. Click slowly while you check. Then every suspicious click is the mouse and not you.",
      ],
    },
    {
      heading: "What usual faults look like",
      paragraphs: [
        "Compare what you see with this list before you buy a new one.",
      ],
      table: {
        caption: "Signs in the test",
        head: ["What happens", "Likely cause"],
        rows: [
          ["One press counts as two", "Worn switch"],
          [
            "The wheel jumps back while you turn it",
            "Dust or a worn sensor in the wheel",
          ],
          [
            "A button never counts",
            "Broken switch, or a program that took it over",
          ],
          [
            "The pointer stands still on glass",
            "The sensor needs a surface with some texture",
          ],
          [
            "Everything stops for moments",
            "Weak battery or a disturbed wireless signal",
          ],
        ],
      },
    },
    {
      heading: "How often the mouse reports",
      paragraphs: [
        "A mouse tells the computer its place many times a second. At 125 Hz a report comes every 8 milliseconds, at 1,000 Hz every single millisecond. For office work you won't feel a difference. In fast games some people do.",
        "The value here is an estimate. Browsers often bundle or thin out reports. Chrome, Edge and recent versions of Firefox pass on more of them than Safari and older browsers, which may show no more than the refresh rate of your screen. A low value alone doesn't prove a slow mouse, but a high one can't come from nowhere.",
      ],
      formula: ["Time between reports = 1,000 ÷ rate in Hz"],
    },
    {
      heading: "Before you throw it away",
      paragraphs: [
        "Try another USB port, then another computer. If the fault travels along, it is the mouse. Clean the wheel with short bursts of air. Windows has a slider for the double click speed and Mac has one too, but neither repairs a worn switch. Many mice have a warranty of a year or more, so look for the bill first.",
      ],
    },
  ],
  useCases: [
    "Proving a double click fault for a warranty claim.",
    "Checking the side buttons of a second-hand mouse.",
    "Finding out whether the wheel or the program is to blame.",
    "Comparing cable and wireless on the same mouse.",
  ],
  faq: [
    {
      question: "Does it work with a touchpad?",
      answer:
        "Partly. A click, a two-finger click and scrolling are counted. The rate and the side buttons only make sense for a mouse.",
    },
    {
      question: "Why do Back and Forward not count?",
      answer:
        "Your mouse may not have them, or its own software has given them another job. On a Mac the side buttons often need such software to do anything.",
    },
    {
      question: "Can I measure the DPI?",
      answer:
        "No. A web page doesn't learn how far the mouse moved on your desk, so any value would be a guess. The maker's software shows the real setting.",
    },
    {
      question: "What does a jump of the wheel mean?",
      answer:
        "At least three steps went the same way and then one came back within a tenth of a second. Nobody turns a wheel like that on purpose.",
    },
    {
      question: "Why did my wheel count many steps at once?",
      answer:
        "Touchpads and smooth wheels send lots of small steps instead of one per notch. That is how they are meant to work.",
    },
  ],
});
