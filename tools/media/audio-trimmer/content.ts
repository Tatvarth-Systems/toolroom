import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an audio file, or a video if you need its sound.",
    "Mark a part with the two handles on the waveform.",
    "Choose whether to keep it or to take it out.",
    "Add a fade at the start or the end if you like.",
    "Press Play result, then Cut audio and save the file.",
  ],
  sections: [
    {
      heading: "Reading the waveform",
      paragraphs: [
        "High bars are loud, flat stretches are pauses. In speech, each sentence looks like a small hill with a gap behind it. Put the handle into the gap, and no word is cut off. In music, the first beat of a bar often stands out as a peak.",
        "Quiet recordings are drawn larger, so you can work with them as well. That changes only the drawing, not the sound. For fine steps, click a handle and use the arrow keys: a tenth of a second for each press, a whole second with Shift.",
      ],
    },
    {
      heading: "Keep a part, or take one out",
      paragraphs: [
        "Keep the part is what you need for a quote or a sample. For phones, the [Ringtone Maker](/tools/ringtone-maker) also picks the right format. Take it out does the opposite. It removes a cough, a phone call or a private remark from the middle and joins what is left. Play result jumps over the gap, so you hear the seam before you save.",
        "If the seam clicks or a breath is cut in two, move one of the handles by a tenth of a second. Two spots of silence always join best. What was taken out is not in the new file at all.",
      ],
    },
    {
      heading: "Fades",
      paragraphs: [
        "A song that breaks off in the middle sounds like a mistake. A fade out of two to four seconds makes it an ending. At the start, half a second is enough to take away the hard edge.",
      ],
      table: {
        caption: "Lengths that work",
        head: ["For", "Fade in", "Fade out"],
        rows: [
          ["Voice recording", "0 s", "0 to 0.5 s"],
          ["Ringtone", "0 to 0.5 s", "1 s"],
          ["Music under a slideshow", "1 s", "3 to 4 s"],
          ["Intro of a podcast", "0 s", "2 s"],
        ],
      },
    },
    {
      heading: "Formats and quality",
      paragraphs: [
        "MP3, M4A, WAV, FLAC, OGG and AAC open here, and so do videos. The new file is written from the unpacked sound. An MP3 that is saved as MP3 again loses a tiny bit, which nobody hears at 192 kbps or more. If you want to avoid even that, save as WAV or FLAC. MP3 is written by LAME.",
        "Need a whole folder in another format instead? The [Audio Converter](/tools/audio-converter) takes many files at once.",
      ],
    },
  ],
  useCases: [
    "Cutting the silence before a voice recording begins.",
    "Taking a private remark out of an interview.",
    "Making a short piece of music for a school play.",
    "Picking one answer out of a long podcast.",
  ],
  faq: [
    {
      question: "How do I cut an MP3?",
      answer:
        "Drop it, drag the handles around the part you want and press Cut audio. MP3 is selected already.",
    },
    {
      question: "Can I hear the result before I save it?",
      answer:
        "Yes. Play result plays exactly the parts that stay. Fades can be heard too, except on iPhones and iPads, where web pages may not change the volume. They are in the saved file all the same.",
    },
    {
      question: "Can I take out several parts?",
      answer:
        "One in each round. Save the result, drop it here again and mark the next part. Use WAV in between, so that nothing is compressed twice.",
    },
    {
      question: "Is my recording uploaded?",
      answer:
        "No. The waveform, the preview and the new file are all made on your device.",
    },
    {
      question: "How long can a recording be?",
      answer:
        "Hours are fine. Drawing the waveform takes a moment for them. The file is read in pieces, so it doesn't have to fit into memory at once.",
    },
  ],
});
