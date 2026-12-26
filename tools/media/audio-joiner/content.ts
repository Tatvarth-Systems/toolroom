import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop two or more audio files onto the box.",
    "Bring them into order with the arrows.",
    "Choose what comes in between: nothing, silence or a blend.",
    "Tick Make all equally loud if they come from different places.",
    "Press Join audio, listen and save the file.",
  ],
  sections: [
    {
      heading: "What to put between two recordings",
      paragraphs: [
        "Nothing is right when the files belong together, such as a long recording that a phone cut into parts. Silence gives listeners a moment to breathe between chapters, questions or poems. A blend lets the end of one song fade away while the next one is already rising, as a radio station does it.",
        "A blend makes the whole shorter, because both sounds play at the same time. Three seconds suit most songs. For speech, leave it off, or two people will talk over each other.",
      ],
      table: {
        caption: "Which seam for what",
        head: ["You are joining", "In between"],
        rows: [
          ["Parts of one recording", "Nothing"],
          ["Chapters of an audiobook", "2 seconds of silence"],
          ["Words for a listening exercise", "5 seconds of silence"],
          ["Songs for a party or a workout", "Blend for 3 or 6 seconds"],
        ],
      },
    },
    {
      heading: "Quiet and loud files",
      paragraphs: [
        "A voice note from the street and one from the kitchen rarely have the same volume. Make all equally loud measures each file the way people hear it, not just by its highest peak, and brings all of them to -16 LUFS, a level common for podcasts. Listeners then don't have to reach for the volume button at every seam.",
        "Leave it off for an album or a concert, where quiet pieces are meant to be quiet. If you want to choose the level yourself, use the [Audio Volume Changer](/tools/audio-volume-changer) on the files first.",
      ],
    },
    {
      heading: "Different formats in one list",
      paragraphs: [
        "MP3, M4A, WAV, FLAC and OGG files can be mixed freely, and videos give you their sound. The new file takes the highest sample rate among them, and it is in stereo if at least one of them is.",
        "All files are unpacked and written once more, so an MP3 loses a tiny bit. At 192 kbps or more nobody hears it. For recordings that you want to edit further, save as WAV or FLAC.",
      ],
    },
    {
      heading: "Before you join",
      paragraphs: [
        "Take out what nobody needs first. The [Audio Trimmer](/tools/audio-trimmer) removes the rustling at the start of a recording, and the [Silence Remover](/tools/silence-remover) shortens long pauses.",
      ],
    },
  ],
  useCases: [
    "Turning ten voice notes into one file to send.",
    "Building a listening test with pauses for the answers.",
    "Joining the chapters of a book read aloud.",
    "Making a mix in which songs flow into each other.",
  ],
  faq: [
    {
      question: "How do I merge MP3 files?",
      answer:
        "Drop all of them together, put them in order and press Join audio. They are played from top to bottom in one new MP3.",
    },
    {
      question: "Is there a gap between the files?",
      answer:
        "Not with Nothing in between. Many MP3 files contain a tiny bit of silence at both ends, though. If you hear it, choose a blend of one second or cut the ends first.",
    },
    {
      question: "How many files can I join?",
      answer:
        "There is no fixed number. They are read one after another, so mostly the length of the result counts, and hours are possible.",
    },
    {
      question: "What happens to title and cover?",
      answer:
        "The new file has none, since it consists of several recordings. You can give it a name when you save it.",
    },
    {
      question: "Can I join a song with a video?",
      answer:
        "This page always makes an audio file. To put a song under a video, use Add Audio to Video.",
    },
  ],
});
