import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Encode text, Encode file or Decode.",
    "Type or paste your text or Base64, or drop a file. The result updates as you go.",
    "When encoding, turn on URL-safe for tokens and links, or As data URI to use a file directly in HTML or CSS.",
    "When decoding, read the text, or preview an image and press Save file for anything that isn't text.",
    "Copy the result or download it.",
  ],
  sections: [
    {
      heading: "What Base64 is for",
      paragraphs: [
        "Base64 writes any data, including images and other binary files, using 64 ordinary characters: A–Z, a–z, 0–9, `+` and `/`. That makes it safe to put inside things that only carry text, such as JSON, XML, email, environment variables and HTML. Every 3 bytes become 4 characters, so the result is about a third larger than the original.",
        "It is not encryption. Anyone can decode Base64 in a second, so a password or API key in Base64 is no safer than the same value in plain text. Kubernetes Secrets and HTTP Basic auth headers both use Base64, and both need protecting for this reason.",
      ],
    },
    {
      heading: "Why decoded Base64 shows garbled characters",
      paragraphs: [
        "JavaScript's built-in `btoa` only understands characters up to code 255. Give it ₹, नमस्ते or an emoji and it throws an error, and many quick workarounds produce text that decodes to symbols like `â‚¹`. The fix is to turn the text into UTF-8 bytes first and encode those, which is what this tool does in both directions.",
        "If the decoded data isn't text at all, the tool says so and looks at its first bytes to recognise common types such as PNG, JPEG, PDF, ZIP and WOFF2. You can then save it as a real file.",
      ],
      table: {
        caption: "The same text in standard and URL-safe Base64",
        head: ["Text", "Standard", "URL-safe"],
        rows: [
          ["`Hello`", "`SGVsbG8=`", "`SGVsbG8=`"],
          ["`₹500`", "`4oK5NTAw`", "`4oK5NTAw`"],
          ["`a?>`", "`YT8+`", "`YT8-`"],
        ],
      },
    },
    {
      heading: "URL-safe Base64, padding and line breaks",
      paragraphs: [
        "The `+` and `/` of standard Base64 mean something else in a web address. The URL-safe version, often called base64url, uses `-` and `_` instead. JSON Web Tokens use it and also drop the `=` padding at the end; to look inside one, use the [JWT Decoder](/tools/jwt-decoder).",
        "Padding only makes the length a multiple of four, so it can be left out when the other side allows it. Email and some older systems want lines of at most 76 characters, which is what Wrap at 76 does. The decoder accepts all of these, with or without padding, spaces and line breaks.",
      ],
    },
    {
      heading: "Images as data URIs",
      paragraphs: [
        "A data URI puts a whole file inside a link, for example `data:image/png;base64,…`. You can use it as the `src` of an image or in a CSS `url()`, which saves a request for small icons. Because Base64 adds about 33% and the file can't be cached separately, it suits images of a few kilobytes. For photos, a normal file is faster.",
        "To check a data URI from someone else's code, paste it into Decode. Images are shown as a preview before you save them.",
      ],
    },
  ],
  useCases: [
    "Developers reading Base64 values in API responses, Kubernetes Secrets and Basic auth headers.",
    "Designers turning a small icon into a data URI for CSS or an HTML email.",
    "Backend engineers checking that text in Indian languages or emoji survives a round trip.",
    "Support teams turning an attachment stored as Base64 back into a PDF or image.",
  ],
  faq: [
    {
      question: "How do I decode Base64 to text?",
      answer:
        "Choose Decode and paste the Base64. The text appears straight away. If the data is a file rather than text, you get a button to save it, and a preview if it is an image.",
    },
    {
      question: "Is Base64 encryption?",
      answer:
        "No. It only changes how data is written, and anyone can reverse it without a key. Never use it to protect passwords or personal data.",
    },
    {
      question: "Why does Base64 end with one or two equals signs?",
      answer:
        "They are padding. Base64 works in groups of 3 bytes, and = fills the last group when the data doesn't divide evenly. Many decoders, including this one, work without it.",
    },
    {
      question: "What is the difference between Base64 and Base64URL?",
      answer:
        "Base64URL replaces + with - and / with _ so the value can go in a web address or file name. Padding is usually left off too. The data itself is the same.",
    },
    {
      question: "How large a file can I convert?",
      answer:
        "There is no fixed limit, because the file is read by your browser and not uploaded. It depends on your device's memory. Files of a few megabytes are comfortable, and the preview of a long result is cut short while Copy and Download keep all of it.",
    },
  ],
});
