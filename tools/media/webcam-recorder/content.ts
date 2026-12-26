import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Turn on camera and allow it.",
    "Choose Video or Photo.",
    "Set the size and, if you like, a wait of 3 or 10 seconds.",
    "Press Record or Take photo.",
    "Download what you like and delete the rest.",
  ],
  sections: [
    {
      heading: "Looking good without extra gear",
      paragraphs: [
        "Light matters more than the camera. Sit so that a window or a lamp is in front of you, not behind you. Put the camera at the height of your eyes, for example with a few books under the laptop, and wipe the lens. Look into the camera while you speak, not at your own picture.",
        "Tidy what is behind you, or sit a little further from the wall so that the background becomes less sharp. Then record ten seconds as a test and watch them. Most problems, such as a buzzing fan, a dark face or a cut-off head, show up right there and are easy to fix before the real take.",
        "The bar under the picture shows whether your voice arrives. If it hardly moves, come closer or try another microphone. The [Microphone Test](/tools/microphone-test) helps to find the reason.",
      ],
    },
    {
      heading: "Mirrored or not",
      paragraphs: [
        "People know themselves from the mirror, so the preview is mirrored at first. Videos are saved the way others see you, which keeps writing on a page or a shirt readable. Photos are saved exactly as the preview shows them. Untick Mirror if a photo contains writing.",
      ],
    },
    {
      heading: "Choosing a size",
      paragraphs: [
        "Full HD is a good start. Your camera gives its best size when it can't reach the one you chose, so asking for 4K does no harm, but files become much larger.",
      ],
      table: {
        caption: "Sizes and their use",
        head: ["Size", "Good for", "About a minute"],
        rows: [
          ["HD, 720p", "Messages, calls, slow devices", "20 MB"],
          ["Full HD, 1080p", "Lessons, applications, social media", "45 MB"],
          ["4K", "Large screens, cropping later", "180 MB"],
        ],
      },
    },
    {
      heading: "Before you send it",
      paragraphs: [
        "Nearly every recording has a second too much at both ends. The [Video Trimmer](/tools/video-trimmer) cuts that off without loss. If a form accepts only small files, the [Video Compressor](/tools/video-compressor) aims for a size you choose.",
      ],
    },
  ],
  useCases: [
    "Recording an answer for a job application.",
    "Greeting someone who can't be there.",
    "Practising a talk and watching it afterwards.",
    "Taking a quick picture for a profile or a document.",
  ],
  faq: [
    {
      question: "Is my video uploaded?",
      answer:
        "No. The camera's picture stays in your browser and becomes a file on your device. Nobody else can see it.",
    },
    {
      question: "Can I use the camera of my phone?",
      answer:
        "Yes. Open this page on the phone. After you allowed it, you can switch between the front and the back camera.",
    },
    {
      question: "Why does the camera not start?",
      answer:
        "Either it is blocked for this site, or another program such as a video call is using it. Close that program, or allow the camera behind the icon beside the address.",
    },
    {
      question: "Can I take a photo with a timer?",
      answer:
        "Yes. Choose Photo and a start after 3 or 10 seconds. The seconds are counted on the picture.",
    },
    {
      question: "How do I know that the camera is off again?",
      answer:
        "Press Turn camera off or leave the page. The small light beside the camera goes out.",
    },
  ],
});
