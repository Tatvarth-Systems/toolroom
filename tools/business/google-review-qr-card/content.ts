import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "On a computer, search Google for your business while you are signed in as its owner.",
    "Choose Read reviews, then Get more reviews, and copy the link.",
    "Paste it here and type the name of your business.",
    "Pick a size, a language and a color.",
    "Scan the code on the screen with your phone, then print the card.",
  ],
  sections: [
    {
      heading: "Why a card works",
      paragraphs: [
        "Most happy customers would write a review, but not one that takes ten minutes to find. A code on the counter removes the search: point the camera, tap, write. A good moment is just after the meal, the haircut or the repair. Leave it at an invitation: Google doesn't want customers pushed to write while they are still in the shop.",
        "Google gives you a QR code too, in the same place as the link. It is a bare picture. This page puts it on a card with your name and a clear request, in the size you need, several on one sheet.",
      ],
    },
    {
      heading: "Which size for which place",
      paragraphs: [
        "A code should be about a tenth as wide as the distance it is scanned from. The small card is for the hand, the poster works from about a metre away.",
      ],
      table: {
        caption: "Sizes and where they fit",
        head: ["Size", "Good for", "On one A4 sheet"],
        rows: [
          ["Counter card, A6", "Beside the till, in a stand", "4"],
          ["Table card, A5", "Reception, waiting room", "1"],
          ["Poster, A4", "Door, wall, exhibition stand", "1"],
          ["Hand-out card, 85 × 55 mm", "With the bill or in the parcel", "10"],
        ],
      },
    },
    {
      heading: "What Google allows, and what it doesn't",
      paragraphs: [
        "You may ask for reviews. You may not pay for them, and a discount, a free coffee or a prize draw counts as payment. You may not ask only the customers you expect to be happy, and you may not ask for particular words, for the name of an employee or for five stars. Don't set your staff a number of reviews to collect either.",
        "Google can remove reviews that break these rules, and restrict the business. The texts offered here stay on the safe side: they ask how it was, and they are the same for everybody. Be careful if you change them.",
      ],
    },
    {
      heading: "After the review",
      paragraphs: [
        "Reply to every review, and briefly. People who read about you look at how you deal with criticism. For a bad review, say sorry for what went wrong, offer a way to reach you, and leave it at that.",
        "To take payments at the same counter, make a second card with the [UPI QR Code Generator](/tools/upi-qr-code-generator). Keep the two apart, so that nobody scans the wrong one.",
      ],
    },
  ],
  useCases: [
    "Cafes and restaurants that put a card beside the bill.",
    "Salons, clinics and workshops with a reception desk.",
    "Online shops that add a small card to each parcel.",
    "Hotels and homestays, in the room or at check-out.",
  ],
  faq: [
    {
      question: "Where do I find my Google review link?",
      answer:
        "Search for your business on a computer while signed in as its owner. Choose Read reviews, then Get more reviews. The link often starts with g.page and ends in /review.",
    },
    {
      question: "Do customers need a Google account?",
      answer:
        "Yes. Google only accepts reviews from people who are signed in. Most Android phones are already, and iPhone users may have to sign in first.",
    },
    {
      question: "May I offer a discount for a review?",
      answer:
        "No. Google forbids rewards for writing, changing or deleting reviews, whatever their content. You can thank people in words, as the last line of the card does.",
    },
    {
      question: "Does the code expire?",
      answer:
        "The code itself never does, because it contains your link directly and doesn't pass through us. It works as long as Google keeps the link and your profile exists.",
    },
    {
      question: "Why is there no Google logo on the card?",
      answer:
        "The logo is a trademark with its own rules. Naming Google in the text is enough for people to understand, and it saves you the trouble.",
    },
  ],
});
