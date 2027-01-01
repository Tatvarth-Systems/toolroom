import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your audio files, or videos whose sound you need.",
    "Choose the format. MP3 is right in most cases.",
    "Set the quality. The size to expect stands below each file.",
    "Press Convert.",
    "Save one file, or all of them as a ZIP.",
  ],
  sections: [
    {
      heading: "MP3, M4A, WAV, FLAC or Opus?",
      paragraphs: [
        "The question is where the file will be played. For a car radio, a website form or a friend with an unknown phone, take MP3. If an editing program asks for uncompressed sound, take WAV. For an archive of music that should lose nothing, FLAC does the same as WAV in less room.",
        "M4A and Opus sound better than MP3 when the file has to be very small. M4A is at home on Apple devices, and Opus is what many messengers use for voice notes.",
      ],
      table: {
        caption: "One minute of stereo sound at 44.1 kHz",
        head: ["Format", "Size", "Loses sound"],
        rows: [
          ["WAV, 16 bit", "10.6 MB", "No"],
          ["FLAC", "Often 5 to 7 MB", "No"],
          ["MP3, 320 kbps", "2.4 MB", "Hardly"],
          ["MP3, 192 kbps", "1.4 MB", "A little"],
          ["MP3, 64 kbps", "0.5 MB", "Yes, fine for speech"],
        ],
      },
    },
    {
      heading: "What the bit rate does",
      paragraphs: [
        "The bit rate says how much room one second may take. At 192 kbps, most people can't tell a song from the CD. A lecture or an interview is easy to follow at 64 kbps in mono, at a third of the size.",
        "Setting it higher than the original brings nothing. A voice note with 32 kbps that is saved as MP3 with 320 kbps grows ten times as large and sounds the same. Every new MP3 also loses a little again, so keep the original and convert from there.",
      ],
    },
    {
      heading: "Sample rate and channels",
      paragraphs: [
        "Leave both like the original unless something asks for a certain value. Programs for speech recognition often want 16 kHz in mono, and video projects 48 kHz. Mono puts both sides together, which halves an uncompressed file and evens out a recording that can be heard on one side only.",
        "Some formats allow only certain rates. Opus always uses 48 kHz, and MP3 ends there, so a studio recording with 96 kHz is brought down with a proper filter.",
      ],
    },
    {
      heading: "Title, artist and cover",
      paragraphs: [
        "These details move into the new file, so your player still sorts the songs correctly. Untick the box if a recording shouldn't carry any. A WAV has room for the title, artist, album, track, genre, year and comment, but not for a cover. MP3 files are written by LAME, an encoder that has been refined for more than twenty years.",
      ],
    },
  ],
  useCases: [
    "Turning iPhone voice memos into MP3 for a colleague.",
    "Making a WAV for a program that takes nothing else.",
    "Shrinking an interview before sending it by email.",
    "Bringing a FLAC collection onto an old MP3 player.",
  ],
  faq: [
    {
      question: "How do I convert M4A to MP3?",
      answer:
        "Drop the M4A files, keep MP3 selected and press Convert. Voice memos from an iPhone are M4A files too.",
    },
    {
      question: "Can I convert many files at once?",
      answer:
        "Yes. They are converted one after another. If one of them is damaged, the others are finished all the same.",
    },
    {
      question: "Does WAV make my MP3 sound better?",
      answer:
        "No. The WAV holds exactly the sound of the MP3, only in a much larger file. What the MP3 left out doesn't come back.",
    },
    {
      question: "Why can't I choose M4A in Firefox?",
      answer:
        "You can choose it, but Firefox has no encoder for AAC and reports an error. Take MP3 there, or open the page in Chrome, Edge or Safari.",
    },
    {
      question: "Do protected songs work?",
      answer:
        "No. Files with copy protection, such as old iTunes purchases with the ending .m4p or downloads of streaming apps, can't be opened.",
    },
  ],
});
