import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a pitch in hertz, move the slider or press one of the usual values.",
    "Choose the wave and the side.",
    "Start with a low volume and press Play.",
    "For a glide through many pitches, choose Sweep and set both ends.",
    "To keep the sound, set a length and press Make file.",
  ],
  sections: [
    {
      heading: "What you hear at which pitch",
      paragraphs: [
        "Hertz counts the waves in a second. People hear from about 20 to 20,000 of them, and the upper end sinks with age. Many adults hear nothing above 14,000 or 15,000 Hz. Small speakers add their own limits: a phone gives hardly anything below 200 Hz.",
      ],
      table: {
        caption: "Pitches to compare",
        head: ["Pitch", "Sounds like"],
        rows: [
          ["100 Hz", "The hum of a transformer where the mains has 50 Hz"],
          ["90 to 250 Hz", "The pitch at which most adults speak"],
          ["440 Hz", "The A that orchestras tune to"],
          ["1,000 Hz", "The usual test tone"],
          ["8,000 Hz", "The hiss of an S"],
          ["15,000 Hz", "A fine whistle that many adults don't hear"],
        ],
      },
    },
    {
      heading: "Four waves",
      paragraphs: [
        "A sine is a pure tone with nothing beside it, which makes it right for measuring. The other three contain overtones and sound louder at the same setting. Triangle is soft like a flute, square is hollow like an old video game, sawtooth is bright like a string. They are the raw material of many synthesizers.",
      ],
    },
    {
      heading: "Testing speakers and headphones",
      paragraphs: [
        "Play on the left only, then on the right only, and see whether both sides are connected the right way round. After that, run a sweep from 20 to 20,000 Hz in 20 seconds. It should glide evenly. If something rattles at one point, note the number on the screen and look for a loose part. Every octave gets the same time, which matches how people hear.",
        "Do the same with a second pair if you have one. A dip or a peak that appears on both pairs at the same number probably comes from the room or from your ears, not from the speakers.",
      ],
    },
    {
      heading: "Protect your ears",
      paragraphs: [
        "Tones are more tiring than music, and very high or low ones can be strong without seeming loud. Don't turn up the volume because you hear nothing. This page can't replace a hearing test, since nobody knows how loud your device really plays. If you notice a change in your hearing, see a doctor.",
      ],
    },
  ],
  useCases: [
    "Checking whether both headphones work.",
    "Finding the pitch at which a shelf starts to rattle.",
    "Showing waves in a physics lesson.",
    "Making a test tone for a video or a recording.",
  ],
  faq: [
    {
      question: "How exact is the pitch?",
      answer:
        "Very exact. It follows the clock of your sound device, which is off by far less than anyone could hear.",
    },
    {
      question: "Can I play a tone for a long time?",
      answer:
        "Yes, it plays until you press Stop. A saved file can be up to ten minutes long, and players can repeat it.",
    },
    {
      question: "Is there a tone that drives away mosquitoes or dogs?",
      answer:
        "Studies haven't found that such tones keep mosquitoes away. For dogs, loud high tones are unpleasant, so please don't use them as a tool.",
    },
    {
      question: "Can a tone get water out of my phone?",
      answer:
        "Some phones and apps use a low tone to shake drops out of the speaker. It may help a little, but it doesn't dry the phone. Let it dry in the air.",
    },
    {
      question: "Why does a square wave sound louder than a sine?",
      answer:
        "It stays at its highest point the whole time and has many overtones, so it carries more energy at the same volume setting.",
    },
  ],
});
