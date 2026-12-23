import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more files, or a whole folder.",
    "Look at the top for what stands out, such as names or a place.",
    "Read all details below, sorted by topic.",
    "Copy them, or save the details of all files as one CSV table.",
  ],
  sections: [
    {
      heading: "Details that no preview shows",
      paragraphs: [
        "Most files carry a second layer of information beside their content. A document knows who created it and who saved it last. A video knows its codec, its frame rate and often the phone that recorded it. Your computer shows a small part of this, and a different part on every system.",
        "This page reads the file itself and puts everything in plain words. It doesn't need the program that made the file, so you can check a presentation without PowerPoint or a film without a player.",
      ],
    },
    {
      heading: "What it finds in which file",
      paragraphs: [
        "The type is taken from the content and not from the name, so a renamed file is still read correctly. If name and content don't match, the page says so.",
      ],
      table: {
        caption: "Details by kind of file",
        head: ["File", "Details"],
        rows: [
          [
            "Video",
            "Length, size, codec, frames per second, sound tracks, subtitles, phone, place",
          ],
          [
            "Music and voice",
            "Title, artist, album, cover, length, bitrate, sample rate",
          ],
          ["PDF", "Title, author, program, dates, pages, paper size"],
          [
            "Word, Excel, PowerPoint",
            "Author, last editor, company, editing time, comments, tracked changes",
          ],
          ["Photos", "Camera, date, place, software, captions"],
          ["E-books", "Title, author, publisher, language, cover"],
          ["Archives", "Number of files, size when unpacked, dates, password"],
        ],
      },
    },
    {
      heading: "Why a video won't play or upload",
      paragraphs: [
        "The ending tells you little. An .mp4 file can hold H.264, which plays nearly everywhere, or H.265, which older computers and some websites refuse. Look under Picture for the format. The size, frame rate and data rate are there as well, which is what upload rules usually ask for. Sound has a format of its own: a film without sound on your TV often has a track that the TV can't decode.",
      ],
    },
    {
      heading: "Before you pass a file on",
      paragraphs: [
        "Names, companies and places travel with the file. If you see something that should stay private, the [Office Metadata Remover](/tools/office-metadata-remover), the [PDF Metadata Editor](/tools/pdf-metadata-editor) and the [Image Metadata Remover](/tools/image-metadata-remover) save a clean copy.",
        "Details are also easy to change, and some programs write wrong ones. Take them as a hint and not as proof. The date under File is only the one on your device: it often shows when you downloaded a file and not when it was made.",
      ],
    },
  ],
  useCases: [
    "Finding out who wrote a document and when it was last changed.",
    "Checking the codec and frame rate of a video before an upload.",
    "Making a table of all recordings in a folder with their lengths.",
    "Looking for names and places in files before they go to a client.",
  ],
  faq: [
    {
      question: "Can I see who created a file?",
      answer:
        "Only if the program wrote it down. Word, Excel, PowerPoint and many PDF programs do. Plain text files, screenshots and most downloads hold no name.",
    },
    {
      question: "Can the page change or remove details?",
      answer:
        "No, it only reads. For Office files, PDFs and photos it leads you to the tool that can.",
    },
    {
      question: "Does it work with large videos?",
      answer:
        "Yes. Only the parts with the details are read, so a film of several gigabytes takes hardly longer than a short clip.",
    },
    {
      question: "Are my files uploaded?",
      answer:
        "No. Your browser reads them on your device. Only if you press the map link of a photo or video does the map site learn that place.",
    },
  ],
});
