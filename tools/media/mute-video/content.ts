import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a video onto the box.",
    "Choose Whole video, or Only parts for single words.",
    "For parts, mark each one with the two handles.",
    "Choose silence or a beep and listen to the result.",
    "Press Mute video and save the new file.",
  ],
  sections: [
    {
      heading: "The picture stays as it is",
      paragraphs: [
        "A video file keeps picture and sound in two separate tracks. To mute the whole video, the page leaves out the sound track and copies the picture as it is. That takes seconds, even for a long video, and costs no quality.",
        "With Only parts, the picture is copied too. Only the sound is written anew, with the marked places replaced.",
      ],
    },
    {
      heading: "Hiding a name or a number",
      paragraphs: [
        "Play the video and press Start here just before the word, and End here just after it. Then move the handles with the arrow keys, a tenth of a second at a time. Leave a little room on both sides, because the first letter of a word begins earlier than you think. Press Mark another part for the next word.",
        "The original sound of these parts isn't in the new file, neither below the beep nor anywhere else. Still, listen to the whole result once. The same name may be said a second time, or be readable in the picture.",
      ],
    },
    {
      heading: "Silence or a beep?",
      paragraphs: [
        "Silence is unobtrusive and suits coughs, wind and a ringing phone. A beep tells people that something was left out on purpose. That is fairer in interviews and evidence, where a silent gap could look like a fault.",
        "You can use only one of the two in a file. If you need both, silence the coughs first, then open the new file and add the beeps.",
      ],
      table: {
        caption: "What to choose",
        head: ["In the way is", "Choose"],
        rows: [
          ["Music you have no rights to", "Whole video"],
          ["Wind or chatter all the time", "Whole video"],
          ["A phone number or a name", "Only parts, beep"],
          ["A cough or a slammed door", "Only parts, silence"],
        ],
      },
    },
    {
      heading: "Muted for good",
      paragraphs: [
        "The mute button of an app often hides the sound for you only, and others can switch it on. A file made here has no sound to switch on. If you want to keep the sound as well, save it first with [Video to MP3](/tools/video-to-mp3).",
      ],
    },
  ],
  useCases: [
    "Removing private talk from a clip before posting it.",
    "Bleeping out a name in an interview.",
    "Taking the background music out of a video for a website.",
    "Preparing a silent loop for a shop window.",
  ],
  faq: [
    {
      question: "How do I remove the sound from a video?",
      answer:
        "Drop it, leave Whole video selected and press Mute video. The new file has the same picture and no sound track.",
    },
    {
      question: "Does the video lose quality?",
      answer:
        "No. The picture is copied exactly, both for the whole video and for parts.",
    },
    {
      question: "Can somebody bring the sound back?",
      answer:
        "Not from the new file. The sound isn't hidden in it, it is missing. Keep the original to yourself.",
    },
    {
      question: "Can I mute only the music and keep the voices?",
      answer:
        "No. Both are mixed into one sound, and this page can only silence stretches of time.",
    },
    {
      question: "Why don't I hear the beep in the preview?",
      answer:
        "The preview only turns the sound off at the marked places. The beep is added when the file is made.",
    },
  ],
});
