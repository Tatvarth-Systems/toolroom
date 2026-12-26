import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Turn or mirror it until the preview looks right.",
    "Choose Works everywhere, or No quality loss for a quick result.",
    "Press Save video.",
    "Play the new file where it caused trouble before.",
  ],
  sections: [
    {
      heading: "Why videos end up sideways",
      paragraphs: [
        "A phone always records in the same direction as its camera chip. If you hold it upright, it adds a small note to the file: turn this by 90 degrees. Players that read the note show the video correctly. Some older programs, projectors and websites skip it, and the clip lies on its side.",
        "The other cause is a phone that was lying flat when the recording began. It guessed the wrong direction, and then the video is sideways everywhere.",
      ],
    },
    {
      heading: "Two ways to save",
      paragraphs: [
        "Works everywhere writes every frame in its new direction. No player has to know anything about notes, so this is the safe choice. No quality loss only changes the note. It is done in seconds and leaves picture and sound untouched.",
      ],
      table: {
        caption: "Which one to take",
        head: ["", "Works everywhere", "No quality loss"],
        rows: [
          ["Time", "Depends on the length", "Seconds"],
          ["Picture", "Written anew, nearly the same", "Identical"],
          [
            "Players",
            "All",
            "Those that read the note, which is nearly all today",
          ],
          ["Files", "MP4, MOV, WebM, MKV", "MP4 and MOV"],
        ],
      },
    },
    {
      heading: "Right here, wrong elsewhere",
      paragraphs: [
        "If the preview looks right without any turning, but another program shows the video sideways, leave it as it is and press Save video with Works everywhere. The note disappears, and the picture itself stands upright.",
        "This also helps before editing. Some programs mix clips with and without a note and then show half of them lying down.",
        "Saving every frame anew takes about as long as for any other change of the picture. For a clip of an hour, try No quality loss first and test the result on the device that caused the trouble. Only if it still lies on its side is the longer way worth the time.",
      ],
    },
    {
      heading: "Mirrored selfies",
      paragraphs: [
        "Front cameras often show you like a mirror, and some apps save the video that way. Writing on a shirt or a board then reads backwards. Mirror turns left and right around and makes it readable. For photos, there is [Rotate Image](/tools/rotate-image).",
      ],
    },
  ],
  useCases: [
    "Turning a clip that was filmed sideways.",
    "Preparing a phone video for a projector or a TV.",
    "Making mirrored writing readable.",
    "Correcting a camera that hangs upside down.",
  ],
  faq: [
    {
      question: "How do I rotate a video by 90 degrees?",
      answer:
        "Press Turn right or Turn left once. Press twice for 180 degrees.",
    },
    {
      question: "Can I rotate a video without losing quality?",
      answer:
        "Yes, with No quality loss for MP4 and MOV files. Picture and sound are copied, and only the note about the direction changes.",
    },
    {
      question: "Why is the video still sideways after saving?",
      answer:
        "The player ignores the note. Save it again with Works everywhere.",
    },
    {
      question: "Can I straighten a slightly tilted video?",
      answer: "Not here. The page turns by quarter turns only.",
    },
    {
      question: "Does the sound change?",
      answer:
        "No. It is copied as it is wherever the format allows. Mirroring doesn't swap left and right in the sound.",
    },
  ],
});
