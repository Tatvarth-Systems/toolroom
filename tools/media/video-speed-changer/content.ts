import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Set the speed with the slider, or press one of the numbers.",
    "Play it. The preview runs at the new speed.",
    "Choose what happens to the sound.",
    "Press Change speed and save the result.",
  ],
  sections: [
    {
      heading: "Faster without squeaky voices",
      paragraphs: [
        "When a recording simply runs faster, voices get higher and sound like a cartoon. Natural voices avoids this. The sound is cut into very short overlapping pieces that are laid closer together, so words come faster while the pitch stays.",
        "This works best with speech between 0.75 and 2 times the speed. Music can get a slight flutter, and very slow voices sound a bit rough. For an old tape effect, let the pitch follow the speed. For music videos, it is often better to leave the sound out.",
      ],
    },
    {
      heading: "What a speed is good for",
      paragraphs: [
        "Small changes are often enough. A talk at 1.25 times the speed still sounds normal and saves a fifth of the time.",
      ],
      table: {
        caption: "Ten minutes at different speeds",
        head: ["Speed", "New length", "Good for"],
        rows: [
          ["0.5×", "20 minutes", "Sports, dance steps, how a trick works"],
          ["1.25×", "8 minutes", "Talks and lessons"],
          ["1.5×", "6 minutes 40 seconds", "Slow speakers, repeats"],
          ["4×", "2 minutes 30 seconds", "Drawing, cooking, building"],
        ],
      },
    },
    {
      heading: "The limits of slow motion",
      paragraphs: [
        "A normal video has 30 pictures a second. At half the speed, 15 are left for each second, and at a quarter fewer than eight. Movements then become jerky, because the page doesn't invent pictures in between.",
        "Real slow motion starts with the recording. Set the phone to 60, 120 or 240 frames a second. Such a clip stays smooth when you slow it down here.",
        "To see whether a clip has enough pictures, slow it down in the preview and look at a fast movement, such as a hand or a ball. If it jumps from place to place, stay at three quarters of the speed. The change is still visible, and the movement holds together.",
      ],
    },
    {
      heading: "Fast motion and file size",
      paragraphs: [
        "When a video gets faster, pictures that nobody could see are left out, so that there are about 30 a second again. That keeps the file small. If you want only a part to run faster, cut it out with the [Video Trimmer](/tools/video-trimmer) first.",
      ],
    },
  ],
  useCases: [
    "Turning an hour of drawing into a short clip.",
    "Making a slow lecture quicker to watch.",
    "Showing a golf swing in slow motion.",
    "Fitting a clip into a time limit.",
  ],
  faq: [
    {
      question: "How do I speed up a video 2 times?",
      answer:
        "Press 2×, listen to the preview and press Change speed. The new video is half as long.",
    },
    {
      question: "Can I go faster than 4 times?",
      answer:
        "Yes, in two steps. Save the video at 4× and open the result again.",
    },
    {
      question: "Why does the preview sound different from the file?",
      answer:
        "The preview uses the browser's own method. The file is made with ours, so small differences are normal.",
    },
    {
      question: "Can only one part run faster?",
      answer:
        "Not in one step. Cut the video into parts and change the one you need.",
    },
    {
      question: "Is this the same as the speed button in a player?",
      answer:
        "A player changes the speed only while you watch. Here the file itself becomes faster, so everyone sees it that way.",
    },
  ],
});
