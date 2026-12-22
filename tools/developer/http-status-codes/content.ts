import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a number such as 404, or a class such as 5xx.",
    "You can also search for words, such as timeout, redirect or cookie.",
    "Read what the code means, what usually causes it and what to do.",
    "Narrow the list with Show to see only one class.",
  ],
  sections: [
    {
      heading: "What the first digit says",
      paragraphs: [
        "Every answer from a web server has a three-digit number. The first digit is the most useful part, because it tells you who has to act.",
      ],
      table: {
        caption: "Classes of HTTP status codes",
        head: ["Class", "Meaning", "Who has to act"],
        rows: [
          ["1xx", "Still working", "Nobody"],
          ["2xx", "It worked", "Nobody"],
          ["3xx", "Look somewhere else", "The browser, by itself"],
          [
            "4xx",
            "The request has a problem",
            "Usually whoever sent the request",
          ],
          ["5xx", "The server has a problem", "Whoever runs the server"],
        ],
      },
    },
    {
      heading: "Codes that are easily confused",
      paragraphs: [
        "401 and 403 both keep you out. With 401 the server doesn't know who you are, so signing in helps. With 403 it understood the request and still says no.",
        "502, 503 and 504 usually come from a server in front of the real one. 502 means the answer from behind was unusable, often because the app crashed. 503 means there is no capacity right now. 504 means the app was too slow.",
      ],
    },
    {
      heading: "Choosing the right redirect",
      paragraphs: [
        "Use 301 or 308 when a page has moved for good, and 302 or 307 when it is only for a while. The newer pair, 307 and 308, guarantees that a POST stays a POST. With 301 and 302, browsers turn it into a GET.",
        "Be careful with the permanent ones. Browsers remember them, so a wrong 301 can keep sending visitors to the wrong place after you have corrected it. Test with a temporary redirect first.",
      ],
    },
    {
      heading: "Codes you won't find in the standard",
      paragraphs: [
        "Some numbers were invented by a product. nginx writes 499 in its log when the visitor left before the answer was ready. Cloudflare uses 520 to 526 when it can't get a proper answer from the website behind it. They are marked with the name of the product here.",
        "To see which code a server really sends, use `curl -I` with the address. The [cURL Builder](/tools/curl-builder) writes the command for you, and the [HAR Viewer](/tools/har-viewer) lists the codes of a whole page.",
      ],
    },
  ],
  useCases: [
    "Finding out why an API call fails.",
    "Choosing the right code while building an API.",
    "Explaining an error page to a customer.",
    "Deciding between a 301 and a 302 when moving a page.",
  ],
  faq: [
    {
      question: "What does error 404 mean?",
      answer:
        "The server works, but there is nothing at this address. It was mistyped, or the page was moved or deleted.",
    },
    {
      question: "How do I fix a 502 Bad Gateway?",
      answer:
        "As a visitor, wait and reload. If it is your website, check that the app behind the web server is running and listens on the expected port, then look in its log.",
    },
    {
      question: "What is the difference between 401 and 403?",
      answer:
        "401 means you need to sign in, or sign in again. 403 means the server refuses the request, and signing in again usually won't change that.",
    },
    {
      question: "What does 429 Too Many Requests mean?",
      answer:
        "You sent more requests than the service allows. Wait for the time given in the Retry-After header, if there is one, and slow down.",
    },
    {
      question: "Is 418 a real status code?",
      answer:
        "It comes from an April Fools' document of 1998. The official registry lists the number as unused, but some websites send it as a joke or to turn away bots.",
    },
  ],
});
