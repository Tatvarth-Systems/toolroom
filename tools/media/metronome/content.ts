import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set the tempo with the slider, the buttons or by tapping along to a song.",
    "Choose how many beats a bar has.",
    "Press single beats to make them strong, normal or silent.",
    "Press Start, or the space bar.",
    "To build up speed, tick Get faster while I practise.",
  ],
  sections: [
    {
      heading: "Practising with a metronome",
      paragraphs: [
        "Begin slower than you think you need to. A tempo is right when you can play a passage three times without a mistake. Then go up by a few beats. Rushing through at full speed trains the mistakes as well. The practice mode does the counting for you: for example 5 beats faster every 4 bars, up to a limit you set.",
        "When that feels easy, switch some beats to silent. With only beats 2 and 4, or only the first beat of a bar, you have to keep the time yourself, and the click merely checks you.",
      ],
    },
    {
      heading: "Tempo words",
      paragraphs: [
        "Sheet music often names a tempo in Italian. The words describe a mood rather than a number, and books differ by some beats, so take the ranges as a guide.",
      ],
      table: {
        caption: "Usual ranges",
        head: ["Word", "Beats per minute", "Meaning"],
        rows: [
          ["Largo", "40 to 60", "Broad, slow"],
          ["Adagio", "66 to 76", "At ease"],
          ["Andante", "76 to 108", "Walking"],
          ["Moderato", "108 to 120", "Medium"],
          ["Allegro", "120 to 156", "Quick, lively"],
          ["Presto", "176 to 200", "Very fast"],
        ],
      },
    },
    {
      heading: "Bars and clicks in between",
      paragraphs: [
        "For a waltz choose 3 beats, for most pop songs 4. In 6/8 set 6 beats and make the first and the fourth one strong. Clicks adds quieter ones between the beats: halves for eighth notes, thirds for triplets and quarters for sixteenths. That helps with slow tempos, where the space between two beats is hard to feel.",
      ],
    },
    {
      heading: "How steady it is",
      paragraphs: [
        "The clicks are set ahead on the clock of your sound device and not by the timer of the page. So they stay even while you scroll, switch tabs or work in another program. Wireless headphones play everything a moment later. That doesn't disturb the beat, but the light and the sound may drift apart a little.",
        "A song you know well is a good test for a new setting. Tap along to it, and the number should stay within one or two beats of the real tempo.",
      ],
    },
  ],
  useCases: [
    "Practising scales with a slow rise in speed.",
    "Finding the tempo of a song by tapping.",
    "Keeping a choir or a class together.",
    "Pacing exercises, steps or a talk.",
  ],
  faq: [
    {
      question: "How do I find the BPM of a song?",
      answer:
        "Play the song and press Tap, or the T key, on every beat. After a few taps the tempo settles. A pause of three seconds starts a new count.",
    },
    {
      question: "What does BPM mean?",
      answer:
        "Beats per minute. At 60, one beat takes a second. At 120, it takes half a second.",
    },
    {
      question: "Does it work with the phone locked?",
      answer:
        "No, most phones stop web pages then. The page keeps the screen on while the metronome runs, so this rarely matters.",
    },
    {
      question: "Can I use it without a connection?",
      answer: "Yes. Once the page is open, it needs no connection any more.",
    },
    {
      question: "How do I set a 5/4 or 7/8 time?",
      answer:
        "Choose 5 or 7 beats and press the beats that should be strong. For 7/8 a common pattern is 2, 2 and 3, so make beats 1, 3 and 5 strong.",
    },
  ],
});
