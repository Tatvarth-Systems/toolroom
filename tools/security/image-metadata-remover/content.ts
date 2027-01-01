import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or many photos on the page. They are cleaned straight away.",
    "See for each photo what was removed.",
    "Tick neutral names if the file names give away a date.",
    "Save the photos one by one, or all together as a ZIP.",
    "Share the clean copies. Your originals stay as they are.",
  ],
  sections: [
    {
      heading: "What is removed",
      paragraphs: [
        "Everything in the file that isn't the picture: the GPS position, date and time, phone or camera model, serial numbers, author and software, captions, comments, AI prompts, Content Credentials and the small preview that may still show a cropped part. Data attached behind the picture goes too, such as the short video of a motion photo.",
      ],
      table: {
        caption: "Removed and kept",
        head: ["Removed", "Kept, and why"],
        rows: [
          [
            "EXIF, with position and serial numbers",
            "Which way is up, so the photo doesn't lie on its side",
          ],
          [
            "XMP and IPTC, with names and captions",
            "The colour profile, so colours don't change",
          ],
          ["Comments, prompts and C2PA records", "Transparency and animation"],
          [
            "Previews in the EXIF data and attached videos",
            "The picture itself, bit for bit",
          ],
        ],
      },
    },
    {
      heading: "No loss of quality",
      paragraphs: [
        "Many online tools open the photo and save it again, which compresses it a second time. You lose a little sharpness and often the colour profile. This tool doesn't touch the picture. It copies the compressed image data unchanged and leaves out the parts around it. So the result looks exactly the same and is slightly smaller.",
        "HEIC photos from iPhones are handled in a special way. Their data is overwritten with blanks in place, as the format doesn't allow parts to be moved easily. The photo stays HEIC and keeps its size.",
      ],
    },
    {
      heading: "What it can't remove",
      paragraphs: [
        "It cleans the file, not the scene. A street sign, a number plate or your reflection in a window still tells where you were. Cover such things with [Blur Image](/tools/blur-image). Invisible watermarks that some AI generators weave into the pixels stay as well.",
        "Copies you have already shared aren't changed either. If a photo with your address is online, delete it there and upload the clean one.",
      ],
    },
    {
      heading: "When you may want to keep the data",
      paragraphs: [
        "Keep your originals. Date and place are what lets your gallery sort photos and find those from a trip. For photographers, the author and copyright entries are a claim to the picture, and some competitions and newspapers ask for complete files. Also, a photo that may serve as evidence should never be changed.",
        "Phones with HDR photos store a second layer of brightness, in JPG files often behind the picture. It is removed there, so such a photo may look a little less brilliant on an HDR screen.",
      ],
    },
  ],
  useCases: [
    "Selling something online without giving away your home address.",
    "Sharing pictures of children with a school, a club or relatives.",
    "Preparing product photos for a shop or a client.",
    "Sending photos to a journalist or an authority without revealing the phone.",
  ],
  faq: [
    {
      question: "Are my photos uploaded to be cleaned?",
      answer:
        "No. The work is done by your browser on your device. It also works without a connection once the page has loaded.",
    },
    {
      question: "How can I check that the data is gone?",
      answer:
        "Open the saved photo in the image metadata viewer on this site, or look at its properties on your computer. Only the turn of the picture may still be listed.",
    },
    {
      question: "Does WhatsApp remove the location anyway?",
      answer:
        "Chat apps usually compress photos, which drops such data. If you send a photo as a document, or in some apps in full quality, it can arrive untouched. A photo that was cleaned first is safe either way.",
    },
    {
      question: "Can I remove metadata from many photos at once?",
      answer:
        "Yes. Drop them together and save them as one ZIP file. The limit is the memory of your device, so on a phone clean a few dozen at a time.",
    },
    {
      question: "Will removing the AI label make a picture pass as real?",
      answer:
        "Don't count on it, and don't use it to deceive. Networks also look at the pixels and at hidden watermarks. Several platforms and laws ask you to label AI pictures yourself.",
    },
  ],
});
