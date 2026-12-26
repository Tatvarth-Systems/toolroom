import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a recording or a video.",
    "Select the language that is spoken in it.",
    "Press Turn into text. The first time, the speech model is loaded.",
    "Keep the page open until the text appears.",
    "Listen again, correct the mistakes, then copy or download the text.",
  ],
  sections: [
    {
      heading: "A draft, not a finished transcript",
      paragraphs: [
        "The program writes down what it thinks it hears. Clear speech from one person close to the microphone gives a text that needs light corrections. Names, numbers, technical words and people talking at once go wrong most often, and sometimes a wrong word looks perfectly sensible.",
        "So play the recording once while you read along, above all before you quote anyone. In stretches with only music or noise, the program may invent a short phrase such as “Thank you”. Don't rely on an unchecked text for medical, legal or other important records.",
      ],
      table: {
        caption:
          "Mistakes in our own small test with 40 short, clearly read recordings in each language",
        head: ["Language", "Wrong, missing or extra words in 100"],
        rows: [
          ["English", "about 10"],
          ["Spanish", "about 12"],
          ["Portuguese", "about 16"],
          ["German", "about 22"],
        ],
      },
    },
    {
      heading: "Why other languages are missing",
      paragraphs: [
        "The model knows many more languages by name, but a language is only offered here if the text is worth correcting. Hindi, Arabic and French didn't pass our test, so they are left out for now. A recording in a language that isn't on the list gives nonsense, even if it looks like real sentences.",
        "For a recording that changes between languages, cut it into parts with the [Audio Trimmer](/tools/audio-trimmer) and do each part with its own language.",
      ],
    },
    {
      heading: "Your recording stays with you",
      paragraphs: [
        "Most transcription services receive your file on their servers. Here it is the other way round: the speech model comes to your browser, and the recording never leaves the device. That suits interviews with a promise of confidence, job talks and private notes.",
        "The model is a large download, so nothing is loaded before you press the button. Use Wi-Fi if your data plan is small. Your browser usually keeps it for the next visit.",
      ],
    },
    {
      heading: "How to get a better text",
      paragraphs: [
        "Good sound helps more than anything else. Put the phone near the speaker rather than in the middle of a large room. If a fan or traffic covers the voice, try the [Background Noise Remover](/tools/background-noise-remover) first, and compare both results, because cleaning can also blur a voice.",
        "Long pauses are skipped, so there is no need to cut them out. Very long recordings are easier to handle in parts, which the [Audio Splitter](/tools/audio-splitter) makes at pauses.",
      ],
    },
  ],
  useCases: [
    "Getting the words of an interview into an article.",
    "Turning a recorded lecture into notes that can be searched.",
    "Reading a long voice message instead of playing it.",
    "Making a written version of a podcast episode.",
  ],
  faq: [
    {
      question: "Is my recording uploaded to be transcribed?",
      answer:
        "No. The speech model runs inside your browser. It is downloaded from this site once, and your recording stays on your device the whole time.",
    },
    {
      question: "How long does it take?",
      answer:
        "On our test laptop, ten minutes of speech took about two to five minutes. An older computer or a phone needs clearly longer. The page has to stay open while it works.",
    },
    {
      question: "Can it tell who is speaking?",
      answer:
        "No. You get the words without the names of the speakers. Choose With times to find each place in the recording again, and add the names yourself.",
    },
    {
      question: "Can I transcribe Hindi?",
      answer:
        "Not yet. The model made so many mistakes in Hindi that correcting them would take longer than typing. Only languages with a usable result are on the list.",
    },
    {
      question: "Which files can I use?",
      answer:
        "MP3, M4A, WAV, FLAC and OGG recordings, and the sound of MP4, MOV, WebM and MKV videos, up to three hours long.",
    },
  ],
});
