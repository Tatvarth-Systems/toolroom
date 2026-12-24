import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more videos.",
    "Choose MP3, WAV or the original sound.",
    "For MP3, set the quality. Speech needs less than music.",
    "Press Convert.",
    "Listen to the result and save it.",
  ],
  sections: [
    {
      heading: "MP3 or the original sound?",
      paragraphs: [
        "The sound in a video is compressed already, in most cases as AAC. Making an MP3 of it means unpacking and compressing it a second time. You won't notice that at 192 kbps, and the MP3 plays everywhere.",
        "The original sound skips this step. The track is lifted out of the video exactly as it is, in a moment, with not a single tone changed. From an MP4 you usually get an M4A, from a WebM an OGG file. Take this way if you want to go on editing, or if your player knows the format anyway.",
        "Films and TV recordings often carry Dolby Digital sound, which many browsers can't play. The list tells you so, and Original still takes the track out for a player such as VLC.",
      ],
      table: {
        caption: "What to choose",
        head: ["You want to", "Choose"],
        rows: [
          ["Listen on any device", "MP3, 192 kbps"],
          ["Keep a lecture or a meeting", "MP3, 64 kbps in mono"],
          ["Edit in an audio program", "WAV, or the original"],
          ["Lose nothing at all", "Original sound"],
        ],
      },
    },
    {
      heading: "From a two-hour lecture to a small file",
      paragraphs: [
        "A recorded lecture easily takes a gigabyte, nearly all of it picture. As an MP3 with 64 kbps, two hours come to about 58 MB. That fits on every phone and can be played with the screen off, on the way home.",
        "Large videos are no obstacle, because the file is read piece by piece and the picture isn't unpacked at all. If you need only one section, save the sound first and cut it in the [Audio Trimmer](/tools/audio-trimmer), where you can see the pauses.",
      ],
    },
    {
      heading: "Only for sound you may use",
      paragraphs: [
        "This page works with files that are on your device. It doesn't download from YouTube or other sites. Music in a video belongs to somebody even when the video is yours, so check the rights before you publish a soundtrack.",
      ],
    },
  ],
  useCases: [
    "Listening to a recorded lecture on the bus.",
    "Turning a video interview into a podcast episode.",
    "Getting the sound of a family video, such as a speech or a song.",
    "Handing the sound of a meeting to someone who writes it down.",
  ],
  faq: [
    {
      question: "How do I turn an MP4 into an MP3?",
      answer:
        "Drop the MP4, leave MP3 selected and press Convert. The video on your disk stays as it is.",
    },
    {
      question: "Why does it say that there is no sound?",
      answer:
        "The video has no sound track. That is common with screen recordings and with clips that were muted in a messenger before sending.",
    },
    {
      question: "What is an M4A file?",
      answer:
        "The usual wrapper for AAC sound. iPhones, Macs, Android phones and Windows play it. If something refuses it, choose MP3 here.",
    },
    {
      question: "Is my video uploaded?",
      answer:
        "No. The sound is taken out on your own device, and neither the video nor the audio file leaves it.",
    },
  ],
});
