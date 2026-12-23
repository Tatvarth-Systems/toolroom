import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start with a ready-made button and type your own label.",
    "Set the colors, corners, spacing and shadow.",
    "Point at the preview, press it and reach it with the Tab key to try each state.",
    "Read the notes on contrast and height, then copy the HTML and CSS.",
  ],
  sections: [
    {
      heading: "A button is more than one picture",
      paragraphs: [
        "Most button code on the web covers a single moment: nobody is touching it. A real button has at least five. It rests, it reacts to the pointer, it gives way when pressed, it shows a ring when someone uses the keyboard, and sometimes it is switched off.",
        "The tool writes all five, and the preview runs the same code. Under the pointer, the color always moves away from the text color, so the label gets easier to read rather than harder.",
      ],
      table: {
        caption: "The states in the code",
        head: ["State", "In CSS", "What people notice"],
        rows: [
          ["Rest", ".button", "It looks like something to press"],
          ["Pointer over it", ":hover", "It reacts, so it works"],
          ["Pressed", ":active", "The press was registered"],
          ["Keyboard focus", ":focus-visible", "Where I am on the page"],
          ["Switched off", ":disabled", "Not available right now"],
        ],
      },
    },
    {
      heading: "Two numbers worth checking",
      paragraphs: [
        "The first is contrast. Text needs at least 4.5:1 against the button, or people will struggle to read it in sunlight. White on orange, light green or sky blue is the usual trap. If you want to keep such a color, use dark text.",
        "The second is height. A fingertip covers far more than a mouse pointer. Apple recommends 44 points, Google 48. The accessibility guidelines set a lower limit of 24 pixels. The height shown here is worked out from the text size, the spacing and the border.",
      ],
    },
    {
      heading: "Styles and where they fit",
      paragraphs: [
        "The Block preset follows the style known as neo-brutalism: flat color, thick border, square corners and a hard shadow. When pressed, the button moves exactly onto its shadow, which makes it feel mechanical. Key uses the same idea downwards, like a key on a keyboard.",
        "Use one loud button per screen, for the thing you most want people to do. Everything else can be an outline or a quiet grey one. For full control over the shadow, copy the button and replace its `box-shadow` with one from the [Box Shadow Generator](/tools/box-shadow-generator).",
      ],
    },
  ],
  useCases: [
    "Making a sign-up or order button for a landing page.",
    "Adding missing hover and focus states to an existing design.",
    "Building a matching set of main, second and quiet buttons.",
    "Styling the buttons of a website builder that accepts custom CSS.",
  ],
  faq: [
    {
      question: "Can I use the style for a link?",
      answer:
        "Yes. Give the link the class button and add text-decoration: none. Use a link when it opens a page and a real button when it does something on the page, such as sending a form.",
    },
    {
      question: "Why should I keep the focus ring?",
      answer:
        "People who can't use a mouse move through a page with the keyboard. Without the ring, they can't see where they are. With :focus-visible, it usually doesn't show up for mouse clicks.",
    },
    {
      question: "Why does the font differ on my page?",
      answer:
        "The button takes over the font of your page. That is what font-family: inherit does, because browsers otherwise use their own font for buttons.",
    },
    {
      question: "How do I make the button as wide as the screen on phones?",
      answer:
        "Add a rule such as @media (max-width: 480px) { .button { width: 100%; } } below the code.",
    },
  ],
});
