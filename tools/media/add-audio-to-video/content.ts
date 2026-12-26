import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video, then the song or recording.",
    "Choose whether to add to the sound of the video or to replace it.",
    "Press play and set the loudness while you listen.",
    "Set where it begins, and how it fades out.",
    "Press Add the sound and save the new video.",
  ],
  sections: [
    {
      heading: "Music below a voice",
      paragraphs: [
        "Background music is nearly always too loud at first. Start at about 20 percent when somebody speaks, and go up only as long as every word is still easy to follow. Listen once on the speaker of a phone, where music covers voices sooner than in headphones.",
        "Songs with singing compete with speech. Instrumental pieces are easier. For a clip without talk, turn the music up and the sound of the video down until only a little of the place is left.",
      ],
      table: {
        caption: "Good starting points",
        head: ["Your video", "New sound", "Video"],
        rows: [
          ["Someone explains something", "15 to 25%", "100%"],
          ["Trip with wind and voices", "60 to 80%", "20 to 40%"],
          ["Screen recording without sound", "100%", "none"],
          ["Your own voice over a film", "100%", "10 to 20%"],
        ],
      },
    },
    {
      heading: "Making it fit",
      paragraphs: [
        "If the song is shorter than the video, it can start again until the video ends. If it is longer, it ends with the video, and the fade keeps the end from sounding cut off. Skip the first leaves out a slow beginning, so that the video starts right with the part you like.",
        "Begins at is for a voice or an effect that belongs to a certain moment. For several of them, add the first, open the new file and add the next.",
      ],
    },
    {
      heading: "The picture isn't touched",
      paragraphs: [
        "Only the sound is written anew. The picture is copied as it is, so this takes seconds even for a long video, and the quality of the picture stays the same.",
        "A recording is mixed in as it is. If yours has a long pause or a cough, cut it first with the [Audio Trimmer](/tools/audio-trimmer).",
      ],
    },
    {
      heading: "May I use this song?",
      paragraphs: [
        "For most music you need permission, also for a short clip and also when you name the artist. Many apps recognize songs and silence or block the video. Use music you made yourself, or pieces whose license allows your purpose, and keep a note of where you got them.",
      ],
    },
  ],
  useCases: [
    "Putting quiet music under a product video.",
    "Replacing the noise of a workshop with your own voice.",
    "Adding a spoken explanation to a screen recording.",
    "Giving a silent slideshow a song.",
  ],
  faq: [
    {
      question: "How do I add an MP3 to a video?",
      answer:
        "Drop the video first and the MP3 second. Set the loudness, then press Add the sound. The song and the video come out as one file.",
    },
    {
      question: "Can I remove the original sound?",
      answer:
        "Yes. Choose Replace the sound. Only the new sound is then in the file.",
    },
    {
      question: "Which audio files work?",
      answer:
        "MP3, M4A, AAC, WAV, FLAC and OGG. You can also drop another video, whose sound is then used.",
    },
    {
      question: "Does the video lose quality?",
      answer:
        "The picture doesn't, it is copied exactly. The sound is written anew at a high rate.",
    },
    {
      question: "Can I add a song to only a part of the video?",
      answer:
        "You can choose where it begins. To let it end earlier, cut the song to the right length first and don't let it repeat.",
    },
  ],
});
