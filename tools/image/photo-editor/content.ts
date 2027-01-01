import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo onto the box, choose one, or paste it.",
    "Press Improve light for a first suggestion, or pick a look.",
    "Move the sliders until you like the photo.",
    "Open Crop and turn to cut, turn or straighten it.",
    "Choose a file format and press Download.",
  ],
  sections: [
    {
      heading: "Which slider fixes what",
      paragraphs: [
        "Most disappointing photos have one of four problems, and each has its own slider. The trick is to change as few as possible. When a photo starts to look edited, go back by a third.",
      ],
      table: {
        caption: "Common problems and where to start",
        head: ["The photo is", "Try first", "Then"],
        rows: [
          ["Too dark all over", "Brightness up", "Contrast up a little"],
          ["Dark in front of a bright sky", "Shadows up", "Highlights down"],
          ["Flat and gray, as on a foggy day", "Contrast up", "Saturation up"],
          ["Yellow from lamp light", "Warmth down", "Brightness up a little"],
          ["Cold and blue from the shade", "Warmth up", "Shadows up a little"],
          ["Slightly soft", "Sharpness up", "Contrast up a little"],
        ],
      },
    },
    {
      heading: "Brightness is not the same as shadows",
      paragraphs: [
        "Brightness lifts the whole photo but leaves pure black and pure white where they are, so the sky doesn't turn into a white hole as quickly. Shadows and Highlights only touch one end. With a face against a window, raise Shadows: the face gets lighter and the window stays as it is.",
        "Parts that are completely white in the photo hold no detail, and no slider can bring it back. Dark parts usually hide more than you would expect, although strong brightening also shows the grain in them.",
      ],
    },
    {
      heading: "Looks you can take apart",
      paragraphs: [
        "A look such as Faded, Noir or Sepia is nothing but a set of slider positions. Pick one and you see which sliders moved. You can then soften it, or use it as a starting point for your own. For a series of photos, note the numbers and set them again on the next one.",
        "Improve light measures how dark and light tones are spread in your photo and suggests brightness and contrast from that. It knows nothing about the subject. A night scene is meant to be dark, so take the suggestion back with Undo if it spoils the mood.",
      ],
    },
    {
      heading: "What happens to the photo",
      paragraphs: [
        "Nothing is applied until you download. All changes are then calculated in one pass from your original, at its full number of pixels, so it makes no difference how often you moved a slider before. Cropping comes with it, and the original file stays untouched on your device.",
      ],
    },
  ],
  useCases: [
    "Rescuing a photo taken against the light.",
    "Giving product photos for a shop the same brightness and warmth.",
    "Turning a portrait black and white for a website or program booklet.",
    "Straightening and brightening a photo of a notice before sharing it.",
  ],
  faq: [
    {
      question: "How do I make a dark photo brighter?",
      answer:
        "Press Improve light first. If only parts are too dark, reset that and raise Shadows instead, which leaves the bright parts alone.",
    },
    {
      question: "Does editing reduce the quality?",
      answer:
        "The number of pixels stays the same unless you crop or straighten. JPG and WebP are compressed once when you download, at high quality. Choose PNG if you want to edit the file again later.",
    },
    {
      question: "Can I undo a change?",
      answer:
        "Yes. Undo and Redo go through your steps one by one, and Reset brings the photo back to how you opened it.",
    },
    {
      question: "Can it smooth skin or change a face?",
      answer:
        "No. The sliders work on the light and color of the whole photo. Nothing in it is moved, removed or invented.",
    },
    {
      question: "Can I edit iPhone photos?",
      answer:
        "Yes. HEIC photos open directly. They are saved as JPG, because browsers can't write HEIC, and you can choose another format before the download.",
    },
  ],
});
