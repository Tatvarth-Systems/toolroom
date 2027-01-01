import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Tick the sounds you want: the computer, your microphone or both.",
    "Press Choose what to record and pick a tab, a window or the whole screen.",
    "Wait for the countdown, then show what you want to show.",
    "Come back to this tab and press Finish, or use the browser's own Stop button.",
    "Watch the video and download it.",
  ],
  sections: [
    {
      heading: "Tab, window or whole screen",
      paragraphs: [
        "The browser shows its own dialog, and only what you pick there is recorded. A tab is the safest choice: messages and other windows stay out of the picture, and its sound comes along most reliably. A window suits a program. The whole screen is for work that moves between programs, but it also shows every notification that pops up. Switch those off first.",
      ],
      table: {
        caption: "What suits which job",
        head: ["You want to show", "Pick", "Sound"],
        rows: [
          ["A website or web app", "Tab", "Sound of the tab"],
          ["A program", "Window", "Usually only your voice"],
          ["Several programs", "Whole screen", "Depends on the system"],
          ["Slides in the browser", "Tab", "Your voice"],
        ],
      },
    },
    {
      heading: "Getting the sound right",
      paragraphs: [
        "Computer sound has to be allowed twice: here, and with a switch in the browser's dialog. If it is missing, this page says so as soon as the recording begins. Which sound can be recorded depends on the browser and the system. Sound of a tab works in Chrome and Edge almost everywhere.",
        "For an explanation, tick My microphone. Voice and computer are mixed into one track. Wear headphones, or the microphone picks up the speakers and everything is heard twice.",
      ],
    },
    {
      heading: "Your face in the corner",
      paragraphs: [
        "Press Show my camera too, then let the small picture float above other windows. Move it to a corner and record the whole screen. It becomes part of the video because it really is on the screen. For a video of the camera alone, use the [Webcam Recorder](/tools/webcam-recorder).",
      ],
    },
    {
      heading: "Length, size and safety",
      paragraphs: [
        "There is no time limit. A Full HD screen takes roughly 30 to 50 MB a minute, less when little moves. Sharper screens need two to four times as much. The recording is held by the browser until you download it, so keep this tab open. For an hour or more, record in several parts: if the browser or the computer stops, only the last part is lost.",
        "Cut off the beginning and the end with the [Video Trimmer](/tools/video-trimmer), and make a large file fit for email with the [Video Compressor](/tools/video-compressor).",
      ],
    },
  ],
  useCases: [
    "Showing a colleague where a setting is hidden.",
    "Recording an error for a support team.",
    "Making a short lesson from slides and a voice.",
    "Keeping a web presentation that you hold yourself.",
  ],
  faq: [
    {
      question: "Is there a watermark or a time limit?",
      answer:
        "No. The video shows only your screen, and you can record as long as your device has room for it.",
    },
    {
      question: "Can I record my phone's screen here?",
      answer:
        "Not on Android, where browsers don't allow it. Safari allows it from iOS 27, but that is new and may not work in every case. The recorder built into the phone is the safer choice: look in the Control Center on an iPhone, or in the quick settings on most Android phones.",
    },
    {
      question: "Why is there no sound?",
      answer:
        "Most often the audio switch in the browser's dialog was off. Some systems share sound only for tabs, so try a tab in Chrome or Edge.",
    },
    {
      question: "Is my screen sent to anyone?",
      answer:
        "No. The picture goes from the browser into a file on your device. Nothing is uploaded, and the recording is gone when you close the page without saving.",
    },
    {
      question: "Can I pause?",
      answer:
        "Yes. Press Pause and later Go on. The break doesn't appear in the video.",
    },
    {
      question: "Why is the picture black?",
      answer:
        "Some programs and streaming services protect their pictures against recording. This page can't and doesn't try to get around that.",
    },
  ],
});
