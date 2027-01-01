import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste text, or open a .txt file.",
    "Pick a language and voice; Hindi is chosen for Devanagari text when your device has a Hindi voice.",
    "Set the speed and pitch, then press Read aloud.",
    "Follow the highlighted sentence as it is read, and pause, resume or stop at any time.",
  ],
  sections: [
    {
      heading: "Voices from your own device, nothing sent anywhere",
      paragraphs: [
        "Most online text to speech sites upload what you paste to a cloud voice service. This one uses the speech engine already built into your phone or computer through the browser's Web Speech API, and lists only the voices that run on the device. Browsers also offer online voices, such as some voices in Chrome and Edge, which send the text to the browser maker to be spoken; those are hidden, and the summary says how many were left out. Reading out an unpublished article, a contract or a student's essay stays private.",
        "Which voices you get depends on your system. Windows, macOS, iOS and Android all include several languages, and you can add more, including Hindi, Tamil, Bengali and other Indian languages, in the system's speech or accessibility settings. After adding one, reload this page. If no voices appear at all, the page says so instead of quietly using an online voice.",
      ],
    },
    {
      heading: "Long text, read sentence by sentence",
      paragraphs: [
        "Some browsers stop reading part way through a long passage, so the text is split into sentences, and very long sentences at commas, and queued one after another. The sentence being read is highlighted, and with voices that report their position the current word is too, which makes the tool handy for proofreading: hearing a draft catches missing words and clumsy phrasing that eyes skip over. Speed runs from half speed for language learners to double speed for skimming.",
        "Pause stops at once, and Resume reads that sentence again from its start, so you never lose your place. Speed, pitch and voice changes take effect when you resume or press Read aloud again. The browser doesn't let a page record its voices, so there is no audio download; to keep a recording, use your system's screen or audio recorder while it plays.",
      ],
      table: {
        caption: "Where to add voices",
        head: ["System", "Settings"],
        rows: [
          ["Windows", "Settings, Time and language, Speech, Manage voices"],
          [
            "macOS",
            "System Settings, Accessibility, Read & Speak (Spoken Content before macOS 26), System voice",
          ],
          ["Android", "Settings, Accessibility, Text-to-speech output"],
          [
            "iPhone and iPad",
            "Settings, Accessibility, Read & Speak (Spoken Content before iOS 26), Voices",
          ],
        ],
      },
    },
    {
      heading: "Good uses",
      paragraphs: [
        "Listen to your writing before you publish it, hear the pronunciation of a word in another language, rest your eyes on a long document, or help a child follow along with highlighted text. Check length first with the [Word Counter](/tools/word-counter), which also estimates speaking time, and see whether the text is easy to follow with the [Readability Checker](/tools/readability-checker).",
      ],
    },
  ],
  useCases: [
    "Proofreading a blog post, essay or email by listening to it.",
    "Hearing Hindi or English text read aloud while following the highlighted sentence.",
    "Listening to long notes or articles instead of reading them on screen.",
    "Reading private documents aloud without uploading them to an online voice service.",
  ],
  faq: [
    {
      question: "Is my text sent to a server?",
      answer:
        "No. Only voices that run on your own device are offered. Online browser voices, which send text to the browser maker, are hidden, so what you paste stays on your device.",
    },
    {
      question: "Why is there no Hindi voice?",
      answer:
        "Voices come from your operating system. Add a Hindi voice in your device's speech settings, such as Manage voices on Windows or Text-to-speech output on Android, then reload the page.",
    },
    {
      question: "Can I download the speech as an MP3?",
      answer:
        "Not here. Browsers don't let a page record the voices they speak with. To keep it, record the playback with your device's screen or audio recorder.",
    },
    {
      question: "Why does reading stop or skip in some browsers?",
      answer:
        "Long passages can trip up the browser's speech engine, so text is read one sentence at a time. If it still stops, press Stop and Read aloud again, or try another voice.",
    },
  ],
});
