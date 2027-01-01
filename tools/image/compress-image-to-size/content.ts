import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the photo, signature or scan that the form refuses.",
    "Press a common limit such as 50 KB, or type your own.",
    "If the form also names a smallest size, type it into the second box.",
    "Read the line under the picture: it shows the new size and quality.",
    "Download the file and upload it to the form.",
  ],
  sections: [
    {
      heading: "From 4 MB to 50 KB without trial and error",
      paragraphs: [
        "Exam, job and government portals tend to accept only tiny files: 50 KB for a photo, 20 KB for a signature. A normal compressor makes you guess a quality, save, look at the size and start again. This page turns that around. You name the limit, and it tries different versions until one lands just below it.",
        "Two things make a file smaller: fewer pixels and lower quality. A small sharp photo looks better than a large blotchy one, so the tool first looks for dimensions that fit at good quality. Then it raises the quality for as long as there is room.",
      ],
    },
    {
      heading: "If the form wants an exact width and height too",
      paragraphs: [
        "Bring the photo to the right dimensions first, with the [Image Resizer](/tools/image-resizer) or the [Image Cropper](/tools/image-cropper). Then come here and tick Keep width and height. From then on only the quality changes.",
        "This can fail: a photo of 3000 × 4000 pixels doesn't fit into 20 KB in any quality. In that case the tool says so instead of handing you a file that is too large.",
      ],
      table: {
        caption: "What usually fits at good quality",
        head: ["Limit", "Portrait photo as JPG"],
        rows: [
          ["20 KB", "about 300 × 400 pixels"],
          ["50 KB", "about 500 × 650 pixels"],
          ["100 KB", "about 750 × 1000 pixels"],
          ["200 KB", "about 1050 × 1400 pixels"],
        ],
      },
    },
    {
      heading: "Files that are too small",
      paragraphs: [
        "Some portals also reject files below a smallest size, for example under 20 KB. If your picture is too light even at the best quality, a JPG is filled up with empty data that every program skips. The picture itself doesn't change. This works for JPG only, which is what nearly all of these forms ask for.",
      ],
    },
    {
      heading: "Is a kilobyte 1000 or 1024 bytes?",
      paragraphs: [
        "Both are in use, and forms rarely say which one they mean. To be safe, the tool counts 1000 bytes for the largest size and 1024 for the smallest. Your file then passes either way, even if your computer shows a slightly different number.",
      ],
    },
  ],
  useCases: [
    "Uploading a photo and signature to an exam or recruitment portal.",
    "Attaching a scanned certificate where the form allows 200 KB.",
    "Fitting a profile picture into the limit of an old intranet.",
    "Raising a file above the smallest size that a portal accepts.",
  ],
  faq: [
    {
      question: "How do I compress a photo to 50 KB?",
      answer:
        "Add the photo and press 50 KB. After a moment the list shows the new size, which is always below the limit. Then press Download.",
    },
    {
      question: "Why did the width and height change?",
      answer:
        "Because a very small file can't hold many pixels in good quality. If the dimensions have to stay, tick Keep width and height. The picture will then lose quality instead.",
    },
    {
      question: "The portal still rejects my file. Why?",
      answer:
        "Look for its other rules. Many ask for a certain width and height, for JPG rather than PNG, for a plain background, or for a file name without spaces.",
    },
    {
      question: "Can I make an image larger in KB?",
      answer:
        "Yes. Type the smallest size into the second box and save as JPG. The file is filled up with empty data, and the picture looks the same.",
    },
    {
      question: "Is it safe for ID photos and documents?",
      answer:
        "The picture stays on your device, because your browser does the work. You can disconnect from the internet once the page has loaded and it still works. Only HEIC photos need a reader that is loaded with the first one.",
    },
  ],
});
