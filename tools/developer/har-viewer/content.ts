import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a HAR file on the page, or try the sample.",
    "Sort by Slowest first or tick Only failed to find the problem.",
    "Click a request to see its headers, timing, sent data and answer.",
    "Press Download clean copy before you send the file to anybody, and look through the copy.",
  ],
  sections: [
    {
      heading: "How to record a HAR file",
      paragraphs: [
        "A HAR file is a recording of the requests a page makes. Support teams ask for one when they can't repeat a problem themselves.",
        "In Chrome or Edge, open the developer tools with F12 and go to the Network tab. Reload the page, repeat the problem, then use the download button to export a HAR file. In Firefox, right-click the list and choose Save All As HAR. In Safari, the Network tab has an Export button.",
      ],
    },
    {
      heading: "Why you shouldn't send the original",
      paragraphs: [
        "The recording can contain the cookies and tokens your browser sent. With them, somebody may be able to use your account without knowing your password. Attackers have used HAR files stolen from a support system in exactly this way.",
        "Newer versions of Chrome leave out some of these values by default, but tokens can also hide in addresses, in data and in answers. The clean copy removes cookies, logins, parameters with telling names and known kinds of keys, and on request all contents too. No program can recognise every secret, so look through the copy. If you have already sent an original, sign out of that account everywhere.",
      ],
    },
    {
      heading: "Finding out why a page is slow",
      paragraphs: [
        "Sort by the slowest request and open it. The timing shows where the time went, and that tells you where to look.",
      ],
      table: {
        caption: "What the timing of a request means",
        head: ["Long part", "Usual reason"],
        rows: [
          ["Waiting to start", "Too many requests at once"],
          ["Finding the server", "Slow DNS, or many different domains"],
          ["Connecting", "A distant server"],
          [
            "Waiting for the answer",
            "Slow work on the server, such as a database query",
          ],
          ["Downloading", "A large file; compress it or make images smaller"],
        ],
      },
    },
    {
      heading: "Finding out why something fails",
      paragraphs: [
        "Requests with a status of 400 or more are shown in red. A cross instead of a number means that there was no answer, for example because an ad blocker or a security rule stopped the request. Look up the number under [HTTP Status Codes](/tools/http-status-codes).",
        "Copy as cURL gives you a command that repeats the request in a terminal. With the [cURL Converter](/tools/curl-converter) you can turn it into code. The command may contain your login, so keep it to yourself.",
      ],
    },
  ],
  useCases: [
    "Finding the slow request that holds up a page.",
    "Checking what a customer's recording shows.",
    "Removing logins from a HAR file before attaching it to a ticket.",
    "Repeating a failed request from a recording.",
  ],
  faq: [
    {
      question: "How do I open a HAR file?",
      answer:
        "Drop it on this page. It is a text file in JSON format, so a text editor opens it as well, but the list here is much easier to read.",
    },
    {
      question: "Is it safe to open a HAR file here?",
      answer:
        "Your browser reads it on your own device and nothing is uploaded. That matters, because these files often contain logins.",
    },
    {
      question: "Can I remove passwords and cookies from a HAR file?",
      answer:
        "Yes. Download clean copy removes cookies, along with passwords and tokens it can recognise in headers, addresses and data. Check the result before you share it, because unusual secrets can be missed.",
    },
    {
      question: "How large can the file be?",
      answer:
        "There is no fixed limit. It depends on the memory of your device, because the whole file has to be opened at once.",
    },
    {
      question: "Why is the answer of a request missing?",
      answer:
        "Browsers don't always save it, for example for pages you had already left. Tick Preserve log before recording to keep requests from earlier pages.",
    },
  ],
});
