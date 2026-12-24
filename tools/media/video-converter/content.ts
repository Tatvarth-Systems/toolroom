import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more videos onto the box.",
    "Choose MP4, unless you know that you need something else.",
    "Read the line below each file. It says whether the picture stays as it is.",
    "Press Convert and keep the tab open until it is done.",
    "Watch the result, then save it.",
  ],
  sections: [
    {
      heading: "A video file is a box with two things in it",
      paragraphs: [
        "MP4, MOV and MKV are boxes. Inside lie the picture and the sound, each packed in a format of its own, such as H.264 and AAC. When a video won't open, either the box or one of the formats inside is unknown to the device.",
        "If only the box is the problem, the converter moves the content into a new one. Nothing is lost, and it takes about as long as copying the file. If the picture has to change, it is unpacked and written again, frame by frame. That takes longer and costs a little sharpness, which you hardly see at High.",
      ],
      table: {
        caption: "What happens on the way to MP4",
        head: ["Your video", "Picture", "Time"],
        rows: [
          ["MOV or MKV with H.264", "Stays as it is", "Seconds"],
          ["iPhone video in High Efficiency", "Written as H.264", "Longer"],
          ["WebM from a screen recorder", "Written as H.264", "Longer"],
          ["MP4 with H.265 or AV1", "Written as H.264", "Longer"],
        ],
      },
    },
    {
      heading: "iPhone videos that won't open on Windows",
      paragraphs: [
        "Newer iPhones record in H.265, also called HEVC, inside a MOV file. It saves room on the phone, but many Windows computers, older TVs and websites can't show it. Converted to MP4, the video is stored as H.264, which nearly everything plays.",
        "To avoid the detour next time, open Settings on the iPhone, then Camera and Formats, and choose Most Compatible. Videos with extra bright HDR colors are changed to normal colors, since H.264 players would show them pale.",
      ],
    },
    {
      heading: "Which format should I take?",
      paragraphs: [
        "MP4 is right for sending, uploading, presentations and TVs. WebM suits a website of your own. MOV helps when a program on a Mac insists on it, and MKV keeps unusual sound formats that MP4 has no place for.",
        "A larger file is not a better one. The new file can turn out bigger than the old one if the original was packed in a newer format. Medium quality helps then. If you need only a piece of it, use the [Video Trimmer](/tools/video-trimmer) first and save the time.",
      ],
    },
    {
      heading: "What is left behind",
      paragraphs: [
        "Phones write the place, the date and the model into a video. The new file doesn't get these details. Subtitles, chapters and second sound tracks are left out too. To see what is stored in a file, open it in the [File Metadata Viewer](/tools/file-metadata-viewer).",
      ],
    },
  ],
  useCases: [
    "Opening an iPhone video on a Windows computer.",
    "Uploading a screen recording to a site that takes only MP4.",
    "Playing an MKV on a TV from a USB stick.",
    "Preparing a WebM for your own website.",
  ],
  faq: [
    {
      question: "How do I convert MOV to MP4?",
      answer:
        "Drop the MOV file, leave MP4 selected and press Convert. If the picture is H.264, it is moved over without any loss.",
    },
    {
      question: "Are my videos uploaded?",
      answer:
        "No. Your browser does the work on your device. The page also works when you turn the connection off after it has loaded.",
    },
    {
      question: "Why does AVI or WMV not work?",
      answer:
        "Browsers can't read these older formats. A program on your computer, such as the free HandBrake, can convert them.",
    },
    {
      question: "How long does it take?",
      answer:
        "Moving the content into a new box takes seconds. Writing the picture anew depends on your device, the length and the resolution. A 4K video can take longer than it plays.",
    },
    {
      question: "Why is there no sound in my new file?",
      answer:
        "The sound was in a format that your browser can't read, for example Dolby Digital. The page tells you when that happens. MKV can take over many of these formats unchanged.",
    },
  ],
});
