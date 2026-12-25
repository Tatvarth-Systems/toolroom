import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a song, or a video with the right sound.",
    "Press Find the loudest part, or move the handles yourself.",
    "Choose your kind of phone.",
    "Press Play result and adjust the fades.",
    "Press Make ringtone and save the file on your phone.",
  ],
  sections: [
    {
      heading: "Finding the right seconds",
      paragraphs: [
        "In most songs the loudest stretch is the chorus, and that is where the button takes you. It also looks for a quiet spot close by, so the tone doesn't start in the middle of a word. If it lands on the wrong part, drag the handles. A ringtone needs a clear start: people hear the first three seconds, rarely the last ten.",
        "Make it loud is switched on because phones ring from pockets and bags. It raises the whole part and holds back single peaks, so nothing crackles.",
      ],
    },
    {
      heading: "Setting it on an iPhone",
      paragraphs: [
        "From iOS 26 on it works without a computer. Choose the M4A file, save it to Files, hold your finger on it, tap Share and look for Use as Ringtone. It may be hidden behind More. The sound has to be 30 seconds long or shorter.",
        "On older versions, take the M4R file. Connect the iPhone to a Mac or a PC and drag the file onto it in the Finder or in iTunes. It then appears under Settings, Sounds & Haptics, Ringtone. GarageBand on the iPhone is another way.",
      ],
    },
    {
      heading: "Setting it on Android",
      paragraphs: [
        "Save the MP3 on the phone and open Settings, Sound & vibration, Phone ringtone. On many phones there is an entry such as My Sounds with a plus sign, where you pick the file. Names differ between makers. In the app Files by Google you can also open the sound, tap More and then Set as ringtone.",
      ],
      table: {
        caption: "Which file for which phone",
        head: ["Phone", "File", "Length"],
        rows: [
          ["Android", "MP3", "Any, 20 to 30 s is usual"],
          ["iPhone, iOS 26 or later", "M4A", "Up to 30 s"],
          ["iPhone, older", "M4R", "Up to 30 s"],
          ["Message or alarm sound", "Same as above", "1 to 5 s"],
        ],
      },
    },
    {
      heading: "What you may use",
      paragraphs: [
        "A ringtone from a song you bought, for your own phone, is a private matter in many countries. Passing it on or offering it for download is something else and needs permission. Songs from streaming apps are locked and don't open here. Your own recordings, a child's laugh or a dog's bark make good ringtones too, and nobody else has them.",
      ],
    },
  ],
  useCases: [
    "Giving each family member a tone of their own.",
    "Turning a voice recording into a message sound.",
    "Using the chorus of a favourite song as an alarm.",
    "Making a short, calm tone for work.",
  ],
  faq: [
    {
      question: "How do I turn an MP3 into an iPhone ringtone?",
      answer:
        "Drop the MP3, mark up to 30 seconds and choose M4A for iOS 26 or later, or M4R for older versions. Then set it as described on this page.",
    },
    {
      question: "What is an M4R file?",
      answer:
        "The same as M4A, only with another ending. It tells Apple's programs that the sound is a ringtone and not a song.",
    },
    {
      question: "Why can't I make an iPhone ringtone in this browser?",
      answer:
        "Some browsers, such as Firefox, can't write the AAC sound that iPhones want. Open the page in Chrome, Edge or Safari, or choose MP3, which iOS 26 takes as well.",
    },
    {
      question: "How long should a ringtone be?",
      answer:
        "Between 20 and 30 seconds is enough before the mailbox answers. For messages take one to three seconds.",
    },
    {
      question: "Can I use a song from Spotify or Apple Music?",
      answer:
        "No. Songs from streaming services are protected and can't be opened outside their apps. Use music you own as a file, or your own recording.",
    },
  ],
});
