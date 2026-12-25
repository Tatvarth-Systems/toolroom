import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a recording onto the box. Its pauses are found at once.",
    "Look at the waveform. Red parts will go.",
    "Move Quieter than if words are red, or if pauses aren't.",
    "Set how much of each pause should stay.",
    "Press Play result, then Remove silence and save.",
  ],
  sections: [
    {
      heading: "Setting the three sliders",
      paragraphs: [
        "Quieter than decides what counts as silence. The page looks at the quietest and the loudest parts of your recording and suggests a number between them. Rooms with a fan or traffic need a value further to the right, a quiet studio one further to the left.",
        "For at least protects the short gaps between words. Leave of each pause keeps a rest, so that speech still has a rhythm. Without any rest, sentences run into each other, and listening gets tiring.",
      ],
      table: {
        caption: "Settings to start with",
        head: ["Recording", "For at least", "Leave"],
        rows: [
          ["Podcast or talk", "0.6 s", "0.3 s"],
          ["Lecture with long gaps", "1 s", "0.5 s"],
          ["Tight clip for a feed", "0.3 s", "0.1 s"],
          ["Dictation with thinking pauses", "1.5 s", "0.4 s"],
        ],
      },
    },
    {
      heading: "Check before you save",
      paragraphs: [
        "Play result jumps over everything that will go. Listen to two or three places with quiet word endings, because a soft s or f is easily taken for silence. If one is missing, move Quieter than a little to the left, or leave more of each pause.",
        "Every seam gets a very short fade, so it doesn't click. A change in the background noise can still be heard at a cut. The more even the room, the better it works.",
      ],
    },
    {
      heading: "Only the start and the end",
      paragraphs: [
        "Music, concerts and readings live from their pauses. For them choose Only start and end. The empty seconds before the first and after the last sound disappear, and everything in between stays as it was. The same choice cleans up voice notes, which often begin with a rustle and a moment of nothing.",
      ],
    },
    {
      heading: "What it can't do",
      paragraphs: [
        "Pauses are found by loudness alone. Breathing, an um or a humming fridge that is as loud as the speaker stays in. Cut out single spots with the [Audio Trimmer](/tools/audio-trimmer). If a recording is so quiet that voice and noise lie close together, the pauses can't be told apart safely, and it is better to cut by hand.",
      ],
    },
  ],
  useCases: [
    "Making an interview shorter without losing a word.",
    "Taking the thinking pauses out of a dictation.",
    "Cleaning up the start and the end of voice notes.",
    "Getting through a recorded lecture faster.",
  ],
  faq: [
    {
      question: "How do I remove silence from an MP3?",
      answer:
        "Drop the MP3. Pauses are marked in red right away. Press Play result to check, then Remove silence.",
    },
    {
      question: "How much time does it save?",
      answer:
        "That depends on the speaker. The page shows the new length before you save, and it follows every slider.",
    },
    {
      question: "Will words be cut off?",
      answer:
        "Quiet endings can be, if Quieter than is too far to the right. Leave at least 0.2 seconds of each pause, and listen to a few seams first.",
    },
    {
      question: "Does it work with videos?",
      answer:
        "It takes the sound of a video and saves an audio file. The picture isn't cut, so the result no longer fits the video.",
    },
    {
      question: "Does it remove background noise?",
      answer:
        "No, it only shortens the parts in which nothing else can be heard. For that there is the Background Noise Remover.",
    },
  ],
});
