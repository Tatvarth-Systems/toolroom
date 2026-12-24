import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a song or a voice recording onto the box.",
    "Move Half steps, or press one of the buttons.",
    "Go to a typical place and press Listen to 10 seconds first.",
    "Correct with Fine tuning if an instrument doesn't match.",
    "Press Change pitch and save the new file.",
  ],
  sections: [
    {
      heading: "Finding the right key",
      paragraphs: [
        "One half step is the distance from one piano key to the next, black ones included. If a song is written in C and you sing more easily in A, move it down by 3, or up by 9. The shorter way always sounds better.",
      ],
      table: {
        caption: "Common changes",
        head: ["You want", "Half steps"],
        rows: [
          ["From C to D", "+2"],
          ["From C to B flat", "-2"],
          ["Guitar tuned half a step down", "-1"],
          ["Capo on the third fret", "+3"],
          ["From a high to a low voice", "-4 to -5"],
        ],
      },
    },
    {
      heading: "How far is too far?",
      paragraphs: [
        "Up to three half steps, most songs still sound natural. Beyond that, voices give it away first: they become small and bright upwards, large and dull downwards, because the whole sound moves and not only the note. Drums change their character too.",
        "For effects that is just right. Four or five steps down make a dark voice for a story, and a full octave up gives you a cartoon figure. Don't rely on it to hide who is speaking. A changed pitch can be turned back by anyone.",
      ],
    },
    {
      heading: "Fine tuning",
      paragraphs: [
        "A half step has 100 cents. Old recordings are often a little off, because the tape ran too fast or the piano was tuned low. Play a note on your instrument along with the original and move Fine tuning until the wavering stops.",
        "The button for 432 Hz lowers music that is tuned to 440 Hz by 32 cents. You need it to play along with instruments that are tuned that way.",
      ],
    },
    {
      heading: "Pitch or speed?",
      paragraphs: [
        "Here the length stays exactly the same, so the result still fits a video or a choreography. To make a song slower and keep its key, use the [Audio Speed Changer](/tools/audio-speed-changer). You can also combine both, one after the other. Save as WAV in between, and nothing is compressed twice.",
      ],
    },
  ],
  useCases: [
    "Moving a backing track into the key of a singer.",
    "Playing along with a recording without retuning.",
    "Making voices for a radio play.",
    "Correcting an old tape that is slightly flat.",
  ],
  faq: [
    {
      question: "How do I change the key of a song?",
      answer:
        "Count the half steps between the old and the new key and set the slider to that number. Listen to ten seconds, then press Change pitch.",
    },
    {
      question: "Does the speed change?",
      answer: "No. Length and tempo stay the same, only the pitch moves.",
    },
    {
      question: "Why does the voice sound odd?",
      answer:
        "With large steps, the sound of the mouth and throat moves along with the note. Stay within three half steps if it should sound natural.",
    },
    {
      question: "Can it change only the singer?",
      answer:
        "No. Everything in the recording moves together. For a single voice you need a recording of that voice alone.",
    },
    {
      question: "Is 432 Hz better than 440 Hz?",
      answer:
        "It is a matter of taste. 440 Hz is the usual standard, so instruments tuned to it won't match music that was moved to 432 Hz.",
    },
  ],
});
