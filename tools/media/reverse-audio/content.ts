import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a recording onto the box.",
    "Move the handles if only a part should be turned.",
    "Choose whether the rest stays around it.",
    "Press Reverse audio.",
    "Listen to the result and save it.",
  ],
  sections: [
    {
      heading: "What happens to a sound",
      paragraphs: [
        "Every sound has a beginning and an end that differ. A piano note starts with a hard stroke and fades slowly. Turned around, it swells out of nothing and stops at once. Speech keeps its melody, but nobody understands a word, because each sound now comes from its end to its start.",
      ],
      table: {
        caption: "What works well backwards",
        head: ["Sound", "Effect"],
        rows: [
          ["Cymbal", "Rises before a beat"],
          ["Piano or guitar chord", "Swells and stops short"],
          ["Laughter", "Sounds like a strange animal"],
          ["Spoken word", "A riddle for others to solve"],
        ],
      },
    },
    {
      heading: "The game with backwards words",
      paragraphs: [
        "Record a word, turn it and try to copy the strange result with your own voice. Record that and turn it once more. With some practice, the original word comes out again, with a funny accent. Short words with clear vowels, such as banana, are easiest.",
        "For a class it is also a way to talk about sounds: which letters stay easy to recognize, and which don't? An m hardly changes, while a k becomes something nobody expects.",
      ],
    },
    {
      heading: "Using it in music and film",
      paragraphs: [
        "A reversed cymbal that leads into the first beat is one of the oldest studio tricks. Mark the cymbal, choose Only this part and save it as WAV. Then place it so that it ends exactly where the beat begins, for example with the [Audio Joiner](/tools/audio-joiner).",
        "Keep the rest around it turns just one spot and leaves everything else where it was. That makes a name or a swear word impossible to understand and is less harsh than a beep. Anyone can turn it back, however. For private details, cut the part out for good with the [Audio Trimmer](/tools/audio-trimmer).",
      ],
    },
    {
      heading: "Twice is back again",
      paragraphs: [
        "If you reverse a reversed file, you get the original sound. With WAV or FLAC it is the same again to the ear. MP3 loses a little each time it is written, so use WAV if you plan to go back and forth.",
      ],
    },
  ],
  useCases: [
    "Playing the backwards word game with friends.",
    "Making a riser for a song or a trailer.",
    "Hiding a name in a clip for a joke.",
    "Listening for messages people claim to hear in songs.",
  ],
  faq: [
    {
      question: "How do I play an MP3 backwards?",
      answer:
        "Drop it and press Reverse audio. Without moving the handles, the whole file is turned.",
    },
    {
      question: "Can I reverse only one word?",
      answer:
        "Yes. Put the handles around the word and choose Keep the rest around it. The length of the recording doesn't change.",
    },
    {
      question: "Can I turn it back later?",
      answer:
        "Yes. Drop the reversed file here and reverse it again. If you turned only a part, mark the same part.",
    },
    {
      question: "Does it work with long recordings?",
      answer:
        "Yes. They are read in pieces from the end to the start, so hours are possible.",
    },
    {
      question: "Can I reverse a video?",
      answer:
        "No, this page makes audio files. If you drop a video, you get its sound backwards.",
    },
  ],
});
