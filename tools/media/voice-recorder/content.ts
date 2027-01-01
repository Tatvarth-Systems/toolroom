import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Record and allow the microphone.",
    "Speak. The bar shows whether you are heard.",
    "Press Pause for a break and Go on to continue.",
    "Press Finish, choose a format and listen.",
    "Download the takes you want to keep.",
  ],
  sections: [
    {
      heading: "A clear recording at home",
      paragraphs: [
        "Distance decides nearly everything. A hand's width between mouth and microphone gives a full voice with little room in it. A bit to the side of the mouth is better than straight in front, because P and B then don't thump. Soft things help: a room with curtains, a sofa and clothes sounds calmer than a kitchen.",
        "Do a short test first. Record one sentence, listen to it with headphones and change one thing at a time: the distance, the place in the room or the microphone. Each take stays in the list, so you can compare them side by side and delete the ones you no longer need.",
        "Watch the bar while you speak at your normal strength. It should move well past the middle. When it turns red, that moment is too loud and will crackle.",
      ],
    },
    {
      heading: "Speech or music",
      paragraphs: [
        "Reduce noise and echo is made for speech. The browser then filters fans and evens out loud and quiet words. An instrument suffers from the same help: long notes fade away and quiet ones start to pump. Switch it off for music, singing and sounds of nature.",
      ],
    },
    {
      heading: "Which format to save",
      paragraphs: [
        "Every take can be saved in several formats, one after another. You don't have to decide before recording.",
      ],
      table: {
        caption: "Formats for recordings",
        head: ["Format", "Good for", "A minute"],
        rows: [
          ["MP3, 192 kbps", "Sending, playing everywhere", "1.4 MB"],
          ["MP3, 64 kbps", "Long notes and lectures", "0.5 MB"],
          ["M4A", "iPhones and Macs", "1.2 to 1.4 MB"],
          ["WAV or FLAC", "Editing further", "3 to 11 MB"],
        ],
      },
    },
    {
      heading: "Making it better afterwards",
      paragraphs: [
        "Take out hiss with the [Background Noise Remover](/tools/background-noise-remover), cut the start and the end with the [Audio Trimmer](/tools/audio-trimmer) and shorten long pauses with the [Silence Remover](/tools/silence-remover). Do it in this order. If someone else is on the recording, ask before you record. In many places the law demands it.",
      ],
    },
  ],
  useCases: [
    "Keeping an idea before it is gone.",
    "Recording a lecture you hold or are allowed to record.",
    "Practising a language and comparing two takes.",
    "Reading a text aloud for a video.",
  ],
  faq: [
    {
      question: "Can I record straight to MP3?",
      answer:
        "Yes. When you press Finish, the recording is turned into an MP3 at once. You can choose another format afterwards.",
    },
    {
      question: "How long can I record?",
      answer:
        "There is no fixed limit. An hour works well on a computer. For longer events, finish and start anew now and then, so that a crash can't cost you everything.",
    },
    {
      question: "Does it go on when the screen turns off?",
      answer:
        "The page keeps the screen on while it records. If you lock a phone or switch to another app, most phones stop the microphone, so leave the page open.",
    },
    {
      question: "Can I record a phone call?",
      answer:
        "No. Browsers get no access to calls. A second device beside the phone would work, but ask the other person first.",
    },
    {
      question: "Where are my recordings kept?",
      answer:
        "Only on this page until you download them. They aren't uploaded, and they are gone when you close the tab.",
    },
  ],
});
