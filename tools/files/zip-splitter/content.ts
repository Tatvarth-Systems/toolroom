import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop files, a folder or a large ZIP on the page.",
    "Choose how large a part may be, for example for email.",
    "Press Split into ZIPs.",
    "Download the parts and send each in its own message.",
  ],
  sections: [
    {
      heading: "Every part is a complete ZIP",
      paragraphs: [
        "Many programs split an archive into pieces named `.z01` or `.001`. The receiver then needs all of the pieces and the right software, and if one is missing, nothing opens. This tool sorts your files into several ordinary ZIPs instead. Each opens on its own with a double click, also on a phone. If a part gets lost, only its files are missing.",
        "The parts are named so that everyone can see whether all have arrived, such as `photos-1-of-3.zip`.",
      ],
    },
    {
      heading: "Why 18 MB when the limit is 25?",
      paragraphs: [
        "Gmail lets you attach up to 25 MB, and many other services allow 20 to 25 MB. But email was made for text. Attachments are rewritten as letters on their way, which makes them about a third larger, and some mail servers count that size. An attachment of 18 MB becomes about 24.6 MB, so it stays below 25 either way.",
        "Company mailboxes often allow less. If a message comes back, choose 10 MB or type your own limit.",
      ],
      table: {
        caption: "Size of an attachment on its way",
        head: ["File", "In the email, about"],
        rows: [
          ["5 MB", "6.8 MB"],
          ["10 MB", "13.7 MB"],
          ["18 MB", "24.6 MB"],
          ["25 MB", "34 MB"],
        ],
      },
    },
    {
      heading: "One file that is too large",
      paragraphs: [
        "A single video of 80 MB can't become a ZIP of 18 MB, because videos hardly shrink. Such files are left out and listed, so nothing disappears without a word. Send them by a link from Google Drive, OneDrive or a similar service, or make them smaller first: the [Image Compressor](/tools/image-compressor) and [Compress PDF](/tools/compress-pdf) often save enough.",
      ],
    },
    {
      heading: "Fewest parts, or files in order",
      paragraphs: [
        "Normally the tool looks for combinations that fill the parts well, so there are few of them. Files from one folder can then end up in different parts, but each keeps its folder, and unpacking all parts into the same place restores everything. Tick Keep files in order if the sequence matters, as with numbered photos.",
        "A ZIP with a password can be split without entering it. The parts keep the same password.",
      ],
    },
  ],
  useCases: [
    "Emailing a folder of photos or scans that is too large for one message.",
    "Uploading documents to a portal that limits the size of each file.",
    "Dividing a large ZIP for people who open it on their phones.",
    "Sending drawings or samples to a client who can't use cloud links.",
  ],
  faq: [
    {
      question: "Does the receiver have to join the parts?",
      answer:
        "No. Every part is a normal ZIP. They unpack each one, into the same folder if they want the original structure back.",
    },
    {
      question: "Are my files uploaded to be split?",
      answer:
        "No. Everything happens in your browser, on your device. Files leave it only when you send the parts yourself.",
    },
    {
      question: "Can it split one large file into pieces?",
      answer:
        "No. It divides many files among several ZIPs and keeps every file whole. A file that is larger than a part on its own is left out and named.",
    },
    {
      question: "What does MB mean here?",
      answer:
        "One million bytes. Some programs count 1,048,576 bytes as a megabyte, so the parts stay below the limit in both cases.",
    },
    {
      question: "Do pictures lose quality?",
      answer:
        "No. Files are packed and copied as they are. Unpacked, they are identical to the originals.",
    },
  ],
});
