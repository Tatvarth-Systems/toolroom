import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop two or more videos onto the box.",
    "Bring them into order with the arrows.",
    "Choose a shape, and what comes between the clips.",
    "Read the line below. It says whether the picture can be copied.",
    "Press Merge videos, watch the result and save it.",
  ],
  sections: [
    {
      heading: "When clips can be joined without loss",
      paragraphs: [
        "Clips from the same camera with the same settings are usually built alike, down to the way their frames are packed. The page compares them. If they match and use H.264, the most common format, their pictures move into the new file one after another, exactly as they are. Clips that an iPhone records in its High Efficiency format are always written anew. That takes seconds, even for long recordings.",
        "As soon as one clip differs in size, format or camera, every frame is drawn anew into one common picture. A fade between the clips needs that too. It takes longer and costs a little sharpness, which is hard to see at High. The line above the button tells you which way it will be.",
      ],
    },
    {
      heading: "Upright and wide clips in one video",
      paragraphs: [
        "The first clip sets the size, unless you pick a shape. A clip of another shape is shown whole, with a blurred copy of itself or a plain color around it. If you would rather have no border, choose to cut off the sides. Then check that no head or text gets lost.",
        "Think of where the video will be shown. For phones, 9:16 suits best, even if one or two clips are wide. For a TV or a presentation, take 16:9.",
      ],
      table: {
        caption: "Which shape for what",
        head: ["Shown on", "Shape"],
        rows: [
          ["Phone, held upright", "9:16, upright"],
          ["TV, laptop, projector", "16:9, wide"],
          ["Posts in a feed", "1:1, square"],
          ["Clips from one phone", "Like the first clip"],
        ],
      },
    },
    {
      heading: "Sound across the cuts",
      paragraphs: [
        "Each clip keeps its own sound, and one without sound stays silent for its length. Loudness isn't evened out, so listen to the places where clips meet. With a fade through black, the sound also goes down and comes up again, which hides a sudden change of noise.",
        "For one song below everything, tick Without sound and use [Add Audio to Video](/tools/add-audio-to-video) on the result.",
      ],
    },
    {
      heading: "Before you merge",
      paragraphs: [
        "Cut each clip to its good part first, with the [Video Trimmer](/tools/video-trimmer). Its fast way keeps the format, so clips from one camera can often still be joined without loss.",
      ],
    },
  ],
  useCases: [
    "Putting the pieces of a split recording back together.",
    "Making one video from the clips of a trip.",
    "Adding an intro to a lesson.",
    "Showing phone and camera clips in one film.",
  ],
  faq: [
    {
      question: "How do I combine several videos into one?",
      answer:
        "Drop all of them together, put them in order and press Merge videos. They are joined from top to bottom.",
    },
    {
      question: "Do I lose quality?",
      answer:
        "The picture doesn't, if the clips are alike, use H.264 and you choose a straight cut without a new shape. Otherwise it is written once more, and at High the difference is small. The sound is always written anew at 192 kbps, which is hard to hear.",
    },
    {
      question: "Can I mix MP4, MOV and WebM?",
      answer:
        "Yes. The result is an MP4, or a WebM if all your clips are WebM files.",
    },
    {
      question: "How many clips can I join?",
      answer:
        "There is no fixed number. The new video has to fit into the memory of your device. For large results, Chrome and Edge on a computer ask where to save and write straight to the disk.",
    },
    {
      question: "Can I add photos in between?",
      answer:
        "Not here. This page joins videos only. Turn pictures into a video in a slideshow program first, then add that clip.",
    },
  ],
});
