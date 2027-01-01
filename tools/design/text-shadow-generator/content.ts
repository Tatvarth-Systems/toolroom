import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the words you want to style, further down on the page.",
    "Choose 3D, Glow, Outline or Layers.",
    "Set the size, direction and colors of the effect.",
    "Copy the CSS into the rule for your heading.",
  ],
  sections: [
    {
      heading: "Four effects from one property",
      paragraphs: [
        "`text-shadow` draws a copy of your text behind the original. A copy can be moved, blurred and colored, and you can have as many as you like. All effects here are made that way, so the text stays real text. People can select it, search engines can read it and translation tools can translate it.",
        "The 3D effect stacks one copy per pixel, each a little further along. The outline places copies in a circle around the letters. The glow lays three blurred copies on top of each other, a tight one, a medium one and a wide one, because a single blur looks flat.",
      ],
      table: {
        caption: "Which effect fits",
        head: ["Effect", "Looks like", "Works best with"],
        rows: [
          ["3D", "Signs, retro posters", "Bold letters, short words"],
          ["Glow", "Neon tubes", "Light text on a dark page"],
          ["Outline", "Stickers, comics", "Thick, simple letters"],
          ["Layers", "Soft paper shadow", "Headings of any kind"],
        ],
      },
    },
    {
      heading: "Text on top of photos",
      paragraphs: [
        "The most useful text shadow is one nobody notices. White text on a photo gets lost over a bright cloud. A soft dark shadow, with no offset, about 10 pixels of blur and 50% opacity, keeps the edges of the letters visible.",
        "Don't rely on it alone, though. The usual rules count a solid outline around the letters, but not a soft shadow, so the text color itself should stand out from the picture. Test the pair with the [Contrast Checker](/tools/contrast-checker), or darken the photo a little.",
      ],
    },
    {
      heading: "Where to stop",
      paragraphs: [
        "Keep strong effects for a few large words. In body text, a shadow makes letters look out of focus and tires the eyes. Below a size of about 24 pixels it rarely helps.",
        "Long 3D sides also mean many copies. Thirty of them on one heading are fine, but the same on a whole list, or on text that moves, can make a page stutter. If you animate the heading, move the whole element instead of changing its shadow.",
      ],
    },
  ],
  useCases: [
    "Designing a retro or neon headline for an event page.",
    "Keeping a caption readable on top of a photo.",
    "Adding an outline to subtitles or meme-style text.",
    "Making a price or a sale banner stand out.",
  ],
  faq: [
    {
      question: "Should I use text-shadow or -webkit-text-stroke for outlines?",
      answer:
        "The stroke is drawn half inside the letters and makes them thinner, though paint-order: stroke fill can prevent that. The shadow version stays outside the letters. For lines wider than about 6 pixels, the stroke usually gives smoother corners.",
    },
    {
      question: "Why does my outline look bumpy?",
      answer:
        "It is made of copies in a circle, so sharp corners come out rounded. Use fewer pixels, a larger font or a rounder typeface.",
    },
    {
      question: "Does it work with gradient text?",
      answer:
        "Not directly. Gradient text is transparent, so the shadow shows through the letters. Use filter: drop-shadow() on the element instead, which follows the visible letters.",
    },
    {
      question: "Can I use the effect in Word or PowerPoint?",
      answer:
        "No, the code only works on web pages. Office programs have their own text effects with similar settings, and you can reuse the HEX colors there.",
    },
  ],
});
