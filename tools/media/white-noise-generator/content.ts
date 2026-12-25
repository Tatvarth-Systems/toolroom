import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a color of noise.",
    "Press Play and set a low volume.",
    "Take away high tones until it feels pleasant.",
    "Choose when it should stop, if at all.",
    "For your phone, make a file and play it in your music app.",
  ],
  sections: [
    {
      heading: "The colors",
      paragraphs: [
        "The names come from light. White noise holds all pitches in the same strength, as white light holds all colors. Because hearing is keener at high pitches, it seems sharp. Pink and brown noise lose strength towards the top and sound warmer. Here all colors are set to about the same strength, so you can compare them fairly.",
      ],
      table: {
        caption: "Colors of noise",
        head: ["Color", "Change with each octave", "Often used for"],
        rows: [
          ["White", "None", "Covering voices"],
          ["Pink", "3 dB weaker", "Reading, resting, testing speakers"],
          ["Brown", "6 dB weaker", "A calm background"],
          ["Blue", "3 dB stronger", "Tests and sound design"],
          ["Violet", "6 dB stronger", "Tests and sound design"],
        ],
      },
    },
    {
      heading: "Why noise covers other sounds",
      paragraphs: [
        "A quiet room makes every door and every word stand out. An even noise raises the floor, and small sounds no longer reach above it. It doesn't have to be loud for that. Set it so that the disturbing sound just stops catching your attention. Whether it helps you to sleep or to focus differs from person to person, and studies don't agree, so trust your own experience.",
      ],
    },
    {
      heading: "At night and for children",
      paragraphs: [
        "Keep it as low as possible and use the timer, which fades out during the last 30 seconds. For babies, put the device far away from the bed and ask a doctor if you want to use it regularly, because small ears are sensitive.",
        "Phones often stop web pages when the screen is locked. Make a file instead: 30 minutes or an hour, played by your music app, goes on in the dark and without a connection.",
      ],
    },
    {
      heading: "Shaping the sound",
      paragraphs: [
        "High tones works like a door that closes. At 100% everything passes, at 50% the hiss is mostly gone, and near 0% only a distant rumble is left. Brown noise with fewer high tones comes close to the inside of a plane, white noise at about 60% to a shower in the next room. The file you save sounds the same.",
      ],
    },
  ],
  useCases: [
    "Working beside people who talk.",
    "Covering the street at night.",
    "Testing speakers with an even signal.",
    "Laying a soft hiss under a cut in a recording.",
  ],
  faq: [
    {
      question: "Does it repeat after a while?",
      answer:
        "The page repeats a piece of 20 seconds without an audible seam. Files don't repeat at all, every second is new.",
    },
    {
      question: "Which color is best for sleeping?",
      answer:
        "There is no right one. Many people find pink and brown softer than white. Try each for some nights, at a low volume.",
    },
    {
      question: "Can noise harm my ears?",
      answer:
        "At a low volume it is as harmless as any other quiet sound. Played loudly for hours it is not. If you have to raise your voice over it, it is too loud.",
    },
    {
      question: "May I use the file in a video?",
      answer:
        "Yes. It is made fresh on your device and belongs to nobody else.",
    },
    {
      question: "Does the timer work when the tab is hidden?",
      answer:
        "Yes. The end is set in advance on the clock of the sound device, so it comes on time even when the page sleeps.",
    },
  ],
});
