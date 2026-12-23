import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the photos from your iPhone or iPad to this device.",
    "Drop the HEIC files onto the box, all at once if you like.",
    "Wait a few seconds for each photo to be unpacked.",
    "Keep JPG, or switch to PNG.",
    "Press Download. Several photos arrive as one ZIP.",
  ],
  sections: [
    {
      heading: "Why iPhone photos won't open",
      paragraphs: [
        "Since 2017, iPhones save photos as HEIC. It needs about half the space of a JPG at the same look. The drawback shows as soon as a photo leaves Apple's world: many Windows programs, web forms and browsers other than Safari can't read it.",
        "This page brings its own reader, so it works in Chrome, Edge and Firefox too. You don't have to install a codec or an app. The reader has about 2 MB, is loaded once when you add the first HEIC photo, and unpacks everything on your device.",
      ],
    },
    {
      heading: "What the JPG looks like",
      paragraphs: [
        "All pixels stay, and photos taken upright stay upright. iPhones record stronger reds and greens than older screens can show. Many converters ignore that, and skin and sunsets come out pale. Here the colors are translated properly.",
        "A few extras don't fit into a JPG: the movement of a Live Photo, the depth of a portrait, and the extra brightness that new iPhone screens show in highlights. You get the still picture. The JPG is usually larger than the HEIC, since it is the older and less thrifty format.",
      ],
    },
    {
      heading: "Make the iPhone take JPG from now on",
      paragraphs: [
        "In the Settings app, open Camera, then Formats, and choose Most Compatible. New photos are then saved as JPG and take up more room. Photos you have already taken don't change.",
        "Often you don't need to convert at all. When you share a photo by email or choose it in a web form on the iPhone itself, iOS usually passes on a JPG. The trouble starts mostly when files are copied by cable, AirDrop or cloud storage.",
      ],
    },
    {
      heading: "Your location stays with you",
      paragraphs: [
        "Phone photos carry the place where they were taken, often accurate to a few meters. The new files don't contain it. If you want to look at those details first, open the original in the [Image Metadata Viewer](/tools/image-metadata-viewer), which reads HEIC as well.",
        "The unpacking is done by libheif, an open-source library under the LGPL license. It is used unchanged.",
      ],
    },
  ],
  useCases: [
    "Uploading an iPhone photo to a job portal that takes only JPG.",
    "Opening holiday photos from a friend's iPhone on a Windows computer.",
    "Putting photos into Word, PowerPoint or a shop system.",
    "Sending pictures to a print shop that refuses HEIC.",
  ],
  faq: [
    {
      question: "Does converting HEIC to JPG reduce the quality?",
      answer:
        "Very slightly, as JPG always leaves something out. At the quality of 90 set here, you won't see it. Choose PNG if you want to edit the picture further and accept a much larger file.",
    },
    {
      question: "How long does it take?",
      answer:
        "Usually a second or a few for each photo, depending on your device and the size of the photo. They are converted one after another, and you can leave the tab open in the background.",
    },
    {
      question: "Is there a difference between HEIC and HEIF?",
      answer:
        "HEIF is the container, and HEIC is a HEIF file whose picture is compressed with HEVC. For you they are the same, and both endings work here.",
    },
    {
      question:
        "I chose a photo on my iPhone and it says it is a JPG already. Why?",
      answer:
        "iOS often converts photos by itself when you pick them for a website. The tool then copies the picture as it is and only removes the hidden details.",
    },
    {
      question: "Can I turn several HEIC photos into one PDF?",
      answer:
        "Yes, and without converting them first. Images to PDF opens HEIC directly and puts all photos into one file.",
    },
  ],
});
