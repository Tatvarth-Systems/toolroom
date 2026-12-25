import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one MP3, or all songs of an album.",
    "Pick a song in the list and fill in its details.",
    "Add a cover from any picture.",
    "For an album, copy what the songs have in common and number the tracks.",
    "Save the MP3, or write all files at once.",
  ],
  sections: [
    {
      heading: "What a tag is",
      paragraphs: [
        "An MP3 holds more than sound. In front of it sits a small block of text, called an ID3 tag, with title, artist, album, year and often a picture. Phones, cars and music programs show these details and sort by them. The file name plays hardly any part, which is why a song with a perfect name can still appear as Unknown Artist.",
        "This page changes only that block. The sound behind it is copied byte for byte, so nothing is compressed again and saving takes no time.",
      ],
    },
    {
      heading: "A whole album at once",
      paragraphs: [
        "Fill in the first song completely, cover included. Then use the button that copies artist, album, year, genre and cover to all songs, and number the tracks. What is left are the titles. If your files have names such as 03 Artist - Title, Fill in from the file name reads them for you.",
        "For albums with guests on some songs, put the main artist into Album artist everywhere. Otherwise many players split the album into several.",
      ],
    },
    {
      heading: "Covers",
      paragraphs: [
        "JPG, PNG, WebP and other pictures work. Large ones are reduced to 1000 pixels and saved as JPG, because some car radios refuse big covers. Square pictures look best, others get bars or are cropped by the player. An existing cover can be saved as a picture too. To cut one square first, use the [Image Cropper](/tools/image-cropper).",
      ],
    },
    {
      heading: "Which version is written",
      paragraphs: [
        "Tags are written as ID3v2.3, which old and new devices read. Files that already have the newer ID3v2.4 keep it. Entries that aren't shown here, such as volume data from other programs, stay in the file. Old tags at the end of a file, limited to 30 letters, are taken over and replaced.",
      ],
      table: {
        caption: "Fields that players use",
        head: ["Field", "What it does"],
        rows: [
          ["Album artist", "Keeps an album together"],
          ["Track", "Order within the album, such as 3/12"],
          ["Disc", "Order in a set of several CDs"],
          ["Genre", "Lists and radio functions"],
          ["Lyrics", "Shown by many phone players"],
        ],
      },
    },
    {
      heading: "Removing everything",
      paragraphs: [
        "Remove all details empties the tag completely, including entries that aren't shown here. That is useful before you pass on a recording, since programs may note names, dates or comments in it. The [Audio Converter](/tools/audio-converter) can turn other formats into MP3 first.",
      ],
    },
  ],
  useCases: [
    "Giving songs from old CDs their proper names.",
    "Adding a cover to a podcast episode or an audiobook.",
    "Repairing albums that a player shows in several pieces.",
    "Taking personal notes out of a recording before it is shared.",
  ],
  faq: [
    {
      question: "Does editing tags lower the quality?",
      answer:
        "No. The sound is copied exactly as it is. Only the block of text and the picture in front of it are written anew.",
    },
    {
      question: "How do I add a cover to an MP3?",
      answer:
        "Drop the MP3, press Add a cover, choose a picture and save. The cover is stored inside the file and moves with it.",
    },
    {
      question: "Why does my player still show the old details?",
      answer:
        "Many players keep their own list. Remove the song from the library and add the new file, or let the player scan its folder again.",
    },
    {
      question: "Can I edit M4A, FLAC or WAV?",
      answer:
        "Not here, this page is for MP3. You can convert them to MP3 with the Audio Converter and edit the details afterwards.",
    },
    {
      question: "Is the original file changed?",
      answer:
        "No. You get a new file, and the original stays as it is until you replace it yourself.",
    },
    {
      question: "Are my songs uploaded?",
      answer: "No. Reading, editing and saving all happen in your browser.",
    },
  ],
});
