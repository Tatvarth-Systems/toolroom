import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo on the page, choose one or paste it.",
    "Read what it gives away at the top: place, time, device, names and more.",
    "Scroll down for every detail that was found.",
    "Press Save a clean copy if you want to share the photo without all this.",
  ],
  sections: [
    {
      heading: "What a photo can tell about you",
      paragraphs: [
        "Each time you take a photo, your phone writes notes into the file. The best known are the EXIF data: date and time to the second, make and model, lens and exposure, and often the exact position, good to a few metres. A photo of your new sofa may contain your home address, in effect.",
        "Other programs add more. Editors store the author's name, the software and sometimes a history of changes. Photo managers can save the names of the people marked in the picture. This page looks in all these places and starts with what matters to you, not with a wall of numbers.",
      ],
      table: {
        caption: "Where hidden data sits",
        head: ["Name", "Written by", "Typical content"],
        rows: [
          [
            "EXIF",
            "Cameras and phones",
            "Position, time, device, serial number",
          ],
          [
            "XMP",
            "Editors and photo managers",
            "Author, software, people, AI marks",
          ],
          ["IPTC", "Press and picture agencies", "Caption, credit, city"],
          [
            "C2PA",
            "Newer cameras, editors and AI tools",
            "Signed record of origin",
          ],
          ["PNG text", "Many programs", "Comments, prompts of AI generators"],
        ],
      },
    },
    {
      heading: "Two things most viewers don't mention",
      paragraphs: [
        "The first is the small preview that cameras store inside the photo. If a simple editor crops the picture but doesn't renew the preview, it still shows the original, with whatever you cut away. If your file has one, you see it here.",
        "The second is data behind the picture. Motion photos from Android phones are an ordinary image with a short video attached to the end, sound included. The gallery shows a still photo, and whoever receives the file may get a second or two of your conversation with it.",
      ],
    },
    {
      heading: "Can it tell whether a picture was made with AI?",
      paragraphs: [
        "Only when the file says so. Many AI services mark their pictures with a standard label or with Content Credentials (C2PA), and programs such as Stable Diffusion often leave the whole prompt in the PNG file. If any of this is there, the page tells you.",
        "If nothing is there, you have learned nothing. Labels disappear with a screenshot or when an app compresses the picture, and they can be forged as well. The page reads Content Credentials but doesn't check their signature.",
      ],
    },
    {
      heading: "If the location is missing",
      paragraphs: [
        "Then the camera app had no permission to use the location, the phone had no signal, or the photo was cleaned on the way to you. Pictures from social networks and chats have usually been compressed again and lost their data. Ask for the original, sent as a file.",
        "To stop your own phone from noting the place, take away the camera's access to the location in the settings. On an iPhone you can also leave it out for a single photo: tap Share, then Options, and turn off Location. For photos you already have, use the [Image Metadata Remover](/tools/image-metadata-remover).",
      ],
    },
  ],
  useCases: [
    "Checking a photo before you post it or put something up for sale.",
    "Finding out when and where an old family photo was taken.",
    "Looking up the exposure settings of a picture you like.",
    "Checking whether a picture carries an AI label or a copyright note.",
  ],
  faq: [
    {
      question: "Is my photo uploaded?",
      answer:
        "No. Your browser reads the file on your device. Only if you press the map link does the position go to OpenStreetMap, which has to know it to show the map.",
    },
    {
      question: "Can I find out where any photo was taken?",
      answer:
        "Only if the position is stored in the file. The page doesn't guess from what the picture shows.",
    },
    {
      question: "Does it work with iPhone photos in HEIC format?",
      answer:
        "Yes, in every browser. The details are read straight from the file, so the browser doesn't need to be able to show the picture.",
    },
    {
      question: "Can the data be wrong?",
      answer:
        "Yes. A camera with the wrong clock writes wrong times, and anybody can change these entries with free software. Take them as hints, not as proof.",
    },
    {
      question: "Which files can I open?",
      answer:
        "JPG, PNG, WebP, HEIC and AVIF. RAW files of cameras, videos and PDFs aren't supported.",
    },
  ],
});
