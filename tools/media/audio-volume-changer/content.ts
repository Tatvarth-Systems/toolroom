import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more audio files onto the box.",
    "Look at what was measured for each file.",
    "Choose Louder or quieter, All equally loud, or As loud as it fits.",
    "Set the number and leave the protection against distortion on.",
    "Press Change volume, listen and save.",
  ],
  sections: [
    {
      heading: "How much louder is louder?",
      paragraphs: [
        "Volume is counted in decibels, and the numbers feel odd at first. Six decibels double the strength of the signal, but to the ear it takes about ten until something sounds twice as loud. A change of one decibel is barely noticed.",
      ],
      table: {
        caption: "What a change sounds like",
        head: ["Change", "To the ear"],
        rows: [
          ["+3 dB", "A little louder"],
          ["+6 dB", "Clearly louder"],
          ["+10 dB", "About twice as loud"],
          ["-10 dB", "About half as loud"],
          ["-20 dB", "Quiet in the background"],
        ],
      },
    },
    {
      heading: "Louder without distortion",
      paragraphs: [
        "Digital sound has a hard limit. Whatever goes beyond it is cut off, and that is the crackling you know from recordings that were turned up too far. With Hold back peaks, only the short loud moments are turned down, a few thousandths of a second before they come, while everything else gets louder.",
        "That works well for speech up to about 10 dB. With much more, whispers and shouts end up at the same level, and the noise of the room comes up too. If a recording was already distorted when it was made, no setting brings it back.",
      ],
    },
    {
      heading: "Making several files equally loud",
      paragraphs: [
        "Two songs with the same peak can differ a lot in how loud they seem. That is why All equally loud measures in LUFS, a unit made to match hearing. Long pauses are left out of the measurement, so they don't confuse it.",
        "Apple asks for around -16 LUFS for podcasts, and Spotify plays music at about -14 by default. A file that is louder is simply turned down there, so extra volume gains nothing. For a playlist, a course or an audiobook of your own, the exact number matters less than using the same one everywhere.",
      ],
    },
    {
      heading: "As loud as it fits",
      paragraphs: [
        "This choice raises the whole recording by the same amount until its highest peak lies 1 dB below the limit. The difference between quiet and loud passages stays as it was. That is right for music with a wide range, such as classical pieces. If a single clap is already near the limit, though, nothing can be gained this way. Then take one of the other two choices.",
      ],
    },
  ],
  useCases: [
    "Making a quiet voice recording easy to understand.",
    "Bringing the lessons of a course to one level.",
    "Preparing a podcast episode for upload.",
    "Turning down a sound that startles people.",
  ],
  faq: [
    {
      question: "How do I make an MP3 louder?",
      answer:
        "Drop it, move the slider to the right and press Change volume. Start with 6 dB and go up from there.",
    },
    {
      question: "Why does my file hardly get louder?",
      answer:
        "As loud as it fits stops at the highest peak. If the file has one loud moment, choose Louder or quieter with the peaks held back.",
    },
    {
      question: "Does it lower the quality?",
      answer:
        "The file is written once more, which nobody hears at 192 kbps or above. Strong boosts also raise hiss and background noise.",
    },
    {
      question: "What does LUFS mean?",
      answer:
        "Loudness Units relative to Full Scale. It tells how loud people hear a recording as a whole. The numbers are negative, and those closer to zero are louder.",
    },
    {
      question: "Can I change many files at once?",
      answer:
        "Yes. Each is measured on its own. You can save the results one by one or as a ZIP.",
    },
  ],
});
