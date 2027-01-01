import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a ready-made curve that comes close to what you want.",
    "Drag the two handles and press Play to compare it with an even speed.",
    "Set the duration, since the same curve feels different when it is slow.",
    "Copy the CSS, or send the curve to someone as a link.",
  ],
  sections: [
    {
      heading: "How to read the curve",
      paragraphs: [
        "Time runs from left to right, progress from bottom to top. Where the line is steep, things move fast. Where it is flat, they are slow. The dashed diagonal is an even speed, which looks mechanical because hardly anything in nature moves like that.",
        "The four numbers are the positions of the two handles. The first handle shapes the start, the second the end. Time can't run backwards, so the first and the third number must lie between 0 and 1. The other two may go beyond that, and then the movement shoots past its goal or swings back first.",
      ],
    },
    {
      heading: "Which curve for what",
      paragraphs: [
        "Things that appear should start fast and settle gently, as if they had been on their way already. Things that leave may start slowly and speed up, since nobody needs to follow them out. For movements from one place to another on the screen, a curve that is gentle at both ends works best.",
        "The names in CSS are a bit confusing. `ease-out` slows down at the end, and it is the one you want for most things that come in. The default, `ease`, starts a little more gently and then hurries: after half the time, 80% of the way is done, against 68% with `ease-out`.",
      ],
      table: {
        caption: "Starting points",
        head: ["Movement", "Curve", "Duration"],
        rows: [
          ["Color of a button", "ease", "100 to 200 ms"],
          ["Menu or tooltip opens", "Quick start", "150 to 300 ms"],
          ["Dialog closes", "ease-in", "100 to 200 ms"],
          ["Card changes its place", "Gentle", "250 to 500 ms"],
          ["Playful pop", "Overshoot", "300 to 500 ms"],
        ],
      },
    },
    {
      heading: "Common mistakes",
      paragraphs: [
        "Too long is the most frequent one. An animation that looks elegant the first time gets annoying the tenth time. Test at full speed, not only in slow motion, and shorten it until it nearly feels too quick.",
        "Overshooting suits position and size, but not color or opacity. Those often sit at their limits already, such as an opacity of 1, and then the extra swing can't be seen. A single curve can't bounce several times either. For that you need keyframes or the newer `linear()` function.",
        "Some people get dizzy from movement on screens. Wrap large animations in a `prefers-reduced-motion` rule. The [CSS Loader Generator](/tools/css-loader-generator) shows how that looks in code.",
      ],
    },
  ],
  useCases: [
    "Making menus, dialogs and drawers feel quicker.",
    "Finding out what a curve in somebody else's code does.",
    "Agreeing on one curve for a whole design system.",
    "Taking an easing from a design program into CSS.",
  ],
  faq: [
    {
      question: "Where do I put the curve?",
      answer:
        "In the transition or animation property, as in the code above. You can also store it in a CSS variable such as --ease and use it everywhere with var(--ease).",
    },
    {
      question: "Can I use the numbers in Figma or After Effects?",
      answer:
        "Figma accepts the same four numbers for a custom curve. After Effects works with speed and influence instead, so you need a plugin or have to match the curve by eye.",
    },
    {
      question: "What is the difference between ease and ease-in-out?",
      answer:
        "ease starts quickly and takes its time at the end. ease-in-out is symmetrical, so exactly half the way is done after half the time.",
    },
    {
      question: "How do I use the curve in JavaScript?",
      answer:
        "Pass the whole text, such as cubic-bezier(0.16, 1, 0.3, 1), as the easing option of element.animate(). This page plays its preview the same way.",
    },
  ],
});
