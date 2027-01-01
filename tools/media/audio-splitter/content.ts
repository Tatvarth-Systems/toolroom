import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a long recording onto the box.",
    "Choose whether to cut at pauses, by length, into equal parts or at your own marks.",
    "Check the lines on the waveform. Each one is a cut.",
    "Pick a format for the parts.",
    "Press Split audio and save all parts at once.",
  ],
  sections: [
    {
      heading: "Four ways to divide a recording",
      paragraphs: [
        "At pauses is made for recordings with gaps: a cassette or record side with several songs, a reading, a list of vocabulary. By length suits players and apps that take only short files. Equal parts helps when a job is shared, for example when three people type up one interview. With your own marks you decide everything yourself: play the recording and press Cut here.",
      ],
      table: {
        caption: "Settings to start with",
        head: ["Recording", "Way", "Setting"],
        rows: [
          [
            "Record or cassette side",
            "At pauses",
            "1.5 s pause, no part under 60 s",
          ],
          [
            "Audiobook or reading",
            "At pauses",
            "2.5 s pause, no part under 180 s",
          ],
          ["Words to learn", "At pauses", "0.8 s pause, no part under 1 s"],
          ["Lecture for a phone", "By length", "15 minutes"],
          ["Transcript in a team", "Equal parts", "One for each person"],
        ],
      },
    },
    {
      heading: "Cutting at pauses",
      paragraphs: [
        "Pauses of at least sets how long a gap has to be before it counts. If songs are cut in the middle, raise it or raise No part shorter than. If a gap is missed, it is probably not quiet enough: old records crackle and rooms hum. Move Quieter than to the right until the line appears.",
        "Cuts are made in the middle of a pause, so each part starts and ends with a short moment of quiet. Nothing is thrown away. Played one after another, the parts give the whole recording again.",
      ],
    },
    {
      heading: "Names and numbers",
      paragraphs: [
        "Parts are called recording-01, recording-02 and so on, with as many zeros as needed, so every player sorts them correctly. Each one also carries its track number. Artist, album and cover of the original are copied into all parts, though a WAV can't hold a cover. To give the tracks real titles, open them together in the [MP3 Tag Editor](/tools/mp3-tag-editor).",
      ],
    },
    {
      heading: "Quality",
      paragraphs: [
        "The parts are written anew in the format you choose. At 192 kbps nobody hears a difference to the original. For recordings you want to edit further, take WAV or FLAC, which lose nothing. If you need only a single piece instead of all of them, the [Audio Trimmer](/tools/audio-trimmer) is quicker.",
      ],
    },
  ],
  useCases: [
    "Turning a digitised record into single songs.",
    "Dividing an audiobook into chapters for an old player.",
    "Sharing out a long interview among people who type it up.",
    "Making one file for each word of a language lesson.",
  ],
  faq: [
    {
      question: "How do I split an MP3 into tracks?",
      answer:
        "Drop it and stay with At pauses. Lines show the cuts at once. If there are too many, raise No part shorter than, then press Split audio.",
    },
    {
      question: "Can I split a file into parts of ten minutes?",
      answer:
        "Yes. Choose By length and 10 minutes. The last part gets whatever is left and is usually shorter.",
    },
    {
      question: "How do I save all the parts?",
      answer:
        "Save as ZIP puts them into one file. In Chrome and Edge you can also save them straight into a folder.",
    },
    {
      question: "How many parts are possible?",
      answer:
        "Up to 200 in one go. For more, split the recording into a few long parts first and then divide those.",
    },
    {
      question: "Can it find chapters by their content?",
      answer:
        "No. It only hears loud and quiet, not what is said. If chapters begin without a pause, set your own marks.",
    },
  ],
});
