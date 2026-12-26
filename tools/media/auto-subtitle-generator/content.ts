import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your video, or only its sound.",
    "Select the spoken language and press Make subtitles.",
    "Wait while the speech is written down. Leave the page open.",
    "Go through the list, play each entry and correct its words and times.",
    "Choose SRT or another format and press Download.",
  ],
  sections: [
    {
      heading: "From speech to subtitles that can be read",
      paragraphs: [
        "Subtitles are more than a transcript with times. They need short lines, breaks where a speaker pauses, and enough time on the screen. This page listens to the video, notes when each word is spoken, and builds entries of one or two lines from that. A new one begins after a sentence or a pause, never in the middle of a word.",
        "The entries open in the same editor as the [Subtitle Editor](/tools/subtitle-editor), next to your video. A warning sign marks entries that are too fast or too long to read comfortably.",
      ],
    },
    {
      heading: "Plan a few minutes for corrections",
      paragraphs: [
        "Automatic subtitles always contain mistakes. Viewers notice a wrong name at once, and people who can't hear the sound have no way to spot an error. Check brand names, people, places, prices and anything technical first.",
        "Songs, loud music, strong accents and several voices at once make the result clearly worse. If hardly anything is right, writing by hand in the editor may be quicker.",
      ],
    },
    {
      heading: "What to do with the finished file",
      paragraphs: ["Where the video will be shown decides what comes next."],
      table: {
        caption: "Next step by destination",
        head: ["Destination", "What to use"],
        rows: [
          ["YouTube and other video sites", "Upload the SRT with the video"],
          ["Your own website", "Save as VTT for the track of the player"],
          [
            "Chats and social media",
            "Write the words into the picture with Add Subtitles to Video",
          ],
          [
            "A film on a computer or TV",
            "Give the SRT the name of the video and put it beside it",
          ],
        ],
      },
    },
    {
      heading: "Languages, and what is not possible",
      paragraphs: [
        "English, Spanish and Portuguese work best. German is offered too, but expect more to correct. Hindi and other languages are not available yet, because the results in our test were too poor.",
        "The subtitles are in the language that is spoken. This page doesn't translate. To translate, save the file, change the text entry by entry in the editor, and keep the times.",
      ],
    },
    {
      heading: "Why there is a download at the start",
      paragraphs: [
        "Your video isn't sent to a server, so the speech model has to come to you. It is loaded from this site after you press the button, and your browser usually keeps it for next time. A computer is the better choice for long videos; phones can do short clips, but slowly.",
      ],
    },
  ],
  useCases: [
    "Captions for a product clip that people watch without sound.",
    "Subtitles for lessons, so that every student can follow.",
    "A first version of an SRT file for a talk or a webinar.",
    "Timed text as a base for a translation.",
  ],
  faq: [
    {
      question: "Is the subtitle generator really free?",
      answer:
        "Yes. There is no account, no limit on the number of videos and no watermark. The work is done by your own device, so it costs us no server time.",
    },
    {
      question: "How exact are the times?",
      answer:
        "In our test, most sentences began within about a third of a second of the voice. A few were off by more than a second, so play the list through once and correct those.",
    },
    {
      question: "Are the subtitles added to the video itself?",
      answer:
        "Not on this page. You get a subtitle file. Open it together with the video in Add Subtitles to Video to write the words into the picture.",
    },
    {
      question: "Can it make English subtitles for a foreign video?",
      answer:
        "No, it writes down the language that is spoken. You can translate the entries yourself in the editor, where the times stay in place.",
    },
    {
      question: "Can I correct the result later?",
      answer:
        "Yes. Download the file and open it in the Subtitle Editor whenever you like. The open page itself is not saved, so download before you leave.",
    },
  ],
});
