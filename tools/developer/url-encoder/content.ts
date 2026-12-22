import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Encode or Decode.",
    "Paste your text or URL. Several lines are fine.",
    "When encoding, say whether it is one value, a whole URL or form data, because each needs different rules.",
    "When decoding a query string from a web form, turn on Read + as a space.",
    "Copy the result, or press Swap to send it back the other way.",
  ],
  sections: [
    {
      heading: "What URL encoding does",
      paragraphs: [
        "A web address can only contain a limited set of characters. Some of those have a job: `?` starts the query, `&` separates parameters and `#` starts the fragment. URL encoding, also called percent-encoding, writes everything else as a percent sign and two hex digits per byte. A space becomes `%20`, `&` becomes `%26` and ₹, which takes three bytes in UTF-8, becomes `%E2%82%B9`.",
        "Without it, a value can break the link that carries it. If a search for `tea & coffee` is put in a URL as it is, the server sees the search `tea ` and a second, meaningless parameter called ` coffee`.",
      ],
    },
    {
      heading: "encodeURIComponent or encodeURI?",
      paragraphs: [
        "This is the choice people get wrong most often. Use One value for anything you are inserting into a URL, such as a search term, a redirect address or a file name. It encodes `/`, `?`, `&` and `=` too, so the value can't be mistaken for part of the address. Use A whole URL when you have a complete address with a few stray spaces or accents in it and want to keep its structure.",
        "Form data follows the older rule used by HTML forms, where a space is written as `+`. JavaScript's `URLSearchParams` does the same.",
      ],
      table: {
        caption: "How each mode encodes the text tea & coffee/₹50",
        head: ["Mode", "Result"],
        rows: [
          ["One value", "`tea%20%26%20coffee%2F%E2%82%B950`"],
          ["A whole URL", "`tea%20&%20coffee/%E2%82%B950`"],
          ["Form data", "`tea+%26+coffee%2F%E2%82%B950`"],
        ],
      },
    },
    {
      heading: "Double encoding and broken codes",
      paragraphs: [
        "If a link shows `%2520` where you expected a space, it was encoded twice: the first pass wrote `%20`, and the second turned its percent sign into `%25`. When a decoded result still contains percent codes, the tool points it out and offers to decode again.",
        "Text with a stray percent sign, such as `100% cotton`, makes JavaScript's `decodeURIComponent` throw an error and return nothing. Here the valid parts are still decoded, and anything that isn't a proper code is left alone and listed, so you can see what is wrong with the link.",
      ],
    },
    {
      heading: "Spaces: %20 or +",
      paragraphs: [
        "Both can mean a space, but only in the right place. `%20` works anywhere in a URL. A `+` means a space only in the query string, and only when the server reads it as form data. In a path, a plus sign is just a plus sign. If you aren't sure what the server expects, `%20` is the safer choice.",
        "To send a real plus sign in a query, for instance in a phone number such as `+91`, encode it as `%2B`. Otherwise the server may turn it into a space.",
      ],
    },
  ],
  useCases: [
    "Developers putting a user's search text or a redirect address into a query parameter.",
    "Marketers reading what a long tracking link really contains.",
    "Testers preparing a list of encoded values, one per line, for API requests.",
    "Anyone sharing a link with Hindi, Marathi or other non-English words that turned into percent codes.",
  ],
  faq: [
    {
      question: "What does %20 mean in a URL?",
      answer:
        "It is an encoded space. Addresses can't contain a real space, so it is written as a percent sign and the character's code in hex, which is 20.",
    },
    {
      question: "How do I decode a URL?",
      answer:
        "Choose Decode and paste the link. Codes such as %2F and %E2%82%B9 turn back into the characters they stand for, in any language.",
    },
    {
      question: "Should I encode the whole URL or only the parameters?",
      answer:
        "Encode each value on its own before you add it to the URL. Encoding a finished URL as one value also encodes its slashes and question mark, and it stops working as a link.",
    },
    {
      question: "Which characters don't need encoding?",
      answer:
        "Letters, digits, hyphen, full stop, underscore and tilde are always safe. JavaScript's encodeURIComponent also leaves ! ' ( ) and * alone; tick the option to encode those as well if an API is strict about them.",
    },
    {
      question: "Are the links I paste stored or visited?",
      answer:
        "No. The text is converted in your browser. The links are never opened, sent anywhere or saved.",
    },
  ],
});
