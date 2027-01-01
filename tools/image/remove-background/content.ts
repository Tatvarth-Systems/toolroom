import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more photos of people onto the box.",
    "Press Remove the background. The first time, the page loads the program that finds people.",
    "Take away what is left over with Erase, and restore missing parts with Bring back.",
    "Keep the background see-through, or choose a color or a blurred version of the old one.",
    "Press Download. Several photos are saved together as a ZIP.",
  ],
  sections: [
    {
      heading: "What happens to your photo",
      paragraphs: [
        "Most background removers send your photo to a server, where a large model does the work. This page brings a small model to you instead. It is called MODNet, was made for portraits, and runs inside your browser. Your photo stays where it is, which matters with pictures of children, staff or customers.",
        "The price is a download of about 28 MB before the first photo. After that, one photo takes a few seconds, depending on your device. The model looks at a small copy to find the person, and the edge is then worked out again on the full photo, so the result has as many pixels as the original.",
        "Old background also hides in the colors of loose hair. That is taken out as well, so a cut-out from a green lawn doesn't carry a green rim onto a white page.",
      ],
    },
    {
      heading: "Which photos work, and which don't",
      paragraphs: [
        "The model knows people. One person from the waist up, clearly apart from what is behind, gives the best result. What a person holds often comes along, but not always. Dogs and other animals sometimes work by luck. For products, logos and drawings, use the [Transparent Background Maker](/tools/transparent-background-maker), which goes by color.",
        "This tool is marked Beta because mistakes happen. Zoom in and look at hands, hats and the space between arm and body before you use a picture.",
      ],
      table: {
        caption: "What to expect",
        head: ["Photo", "Result"],
        rows: [
          ["Portrait on a calm background", "Usually good at once"],
          [
            "Long hair in front of trees or sun",
            "Good, with a few strands lost",
          ],
          ["A person among other people", "The one in front, check the rest"],
          [
            "A small figure in a wide landscape",
            "Often fails, crop the photo first",
          ],
          [
            "Dark clothes at night or on a stage",
            "Holes are likely, repair with the brush",
          ],
        ],
      },
    },
    {
      heading: "Choosing the new background",
      paragraphs: [
        "See-through is the right choice if the picture goes into a design. Save it as PNG or WebP, since JPG has no see-through parts. White or a light color suits staff pages, badges and profile photos. Blurred keeps the place recognizable but calm, like a portrait lens does.",
        "For a profile picture, go on with [Circle Crop](/tools/circle-crop). For an official ID photo, stop and read the rules first: some offices reject photos changed by software, and a replaced background counts as a change. Taking the photo in front of a white wall is the safe way.",
      ],
    },
  ],
  useCases: [
    "Giving all photos on a team page the same background.",
    "Cutting yourself out for a slide, a poster or a video thumbnail.",
    "Blurring a messy room behind a portrait.",
    "Putting a person on a plain color for a badge or a profile.",
  ],
  faq: [
    {
      question: "Is my photo sent to a server?",
      answer:
        "No. The model comes to your browser and works there, so there is no server that could keep a copy.",
    },
    {
      question: "Why does it load 28 MB first?",
      answer:
        "That is the program and the model that find people. Other sites keep them on a server and ask for your photo instead. Your browser usually keeps the files for a while, so a second visit starts faster.",
    },
    {
      question: "Can I remove the background of a product photo?",
      answer:
        "This model was made for people. Use the Transparent Background Maker for products, logos and drawings on a plain background.",
    },
    {
      question: "How do I get a white background?",
      answer:
        "Choose One color under New background. White is already selected. A JPG is then much smaller than a PNG and opens everywhere.",
    },
    {
      question: "Part of the person is missing. What can I do?",
      answer:
        "Choose Bring back and paint over the place. The original photo returns under the brush. Zoom helps with small parts.",
    },
    {
      question: "Can I use the result for a passport photo?",
      answer:
        "Better not. Several authorities don't accept photos changed by software. Take a new photo in front of a plain wall.",
    },
  ],
});
