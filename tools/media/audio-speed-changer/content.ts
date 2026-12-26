import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a recording or a song onto the box.",
    "Press play and move the slider until the speed is right.",
    "Or type the length that the result should have.",
    "Decide whether the pitch should stay.",
    "Press Change speed and save the new file.",
  ],
  sections: [
    {
      heading: "Finding the right speed",
      paragraphs: [
        "Most people follow a clear speaker at 1.25 times the speed without any effort, and at 1.5 after a few minutes of getting used to it. Above 2, only recordings with little new content still make sense. In the other direction, 0.75 is a good start for writing down what was said, or for learning a melody by ear.",
      ],
      table: {
        caption: "Speeds for common tasks",
        head: ["Task", "Speed"],
        rows: [
          ["Listening to a lecture again", "1.25 to 1.5×"],
          ["Learning a language", "0.8 to 0.9×"],
          ["Writing down an interview", "0.6 to 0.75×"],
          ["Practicing a fast solo", "0.5 to 0.7×"],
        ],
      },
    },
    {
      heading: "With or without the pitch",
      paragraphs: [
        "Keep the pitch changes only the pace. Voices stay natural, and a song stays in its key, so you can play along. Short pieces of the sound are laid closer together or further apart for this. At extreme speeds, drums and applause begin to sound a little rough.",
        "Without it, the recording behaves like a tape: slower is deeper, faster is higher. That is the way to repair a tape or record that was digitized at the wrong speed. It is also the sound of slowed songs, for which 0.8 to 0.9 is usual.",
      ],
    },
    {
      heading: "When the length is what counts",
      paragraphs: [
        "A talk has to fit into ten minutes, or a piece of music has to last as long as a dance. Type the wanted time under New length, and the speed follows. Changes of up to about five percent go unnoticed by most listeners.",
        "If a spoken text is much too long, take out the pauses first with the [Silence Remover](/tools/silence-remover). It gains time without anybody speaking faster.",
      ],
    },
    {
      heading: "For other players too",
      paragraphs: [
        "Many players can change the speed while they play. A file of its own helps where that isn't possible: in the car, on a simple player, in a presentation, or when you pass it on to a class. For films, use the [Video Speed Changer](/tools/video-speed-changer).",
      ],
    },
  ],
  useCases: [
    "Practicing an instrument along with a slower song.",
    "Going through recorded lectures in less time.",
    "Fitting a speech into a fixed slot.",
    "Repairing a cassette that was recorded too fast.",
  ],
  faq: [
    {
      question: "How do I slow down a song without changing its pitch?",
      answer:
        "Drop it, leave Keep the pitch ticked and move the slider to the left. Between 0.7 and 1 it sounds almost untouched.",
    },
    {
      question: "Can I hear the speed before I save?",
      answer:
        "Yes. The player follows the slider at once. The saved file is computed with another method, so at extreme speeds it can sound slightly different.",
    },
    {
      question: "How far can I go?",
      answer:
        "From a quarter of the speed up to four times as fast. For more, run the result through once again.",
    },
    {
      question: "Does the file get smaller?",
      answer:
        "Yes, when it gets shorter. At 1.5 times the speed, the same recording needs about a third less space.",
    },
    {
      question: "Can I change only a part?",
      answer:
        "Not here. Cut the part out with the Audio Trimmer, change its speed and put everything together with the Audio Joiner.",
    },
  ],
});
