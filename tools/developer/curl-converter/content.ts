import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a command that starts with curl. It may run over several lines.",
    "Choose a language or library.",
    "Read the notes, which name private values and options that couldn't be carried over.",
    "Copy the code or download it as a file.",
  ],
  sections: [
    {
      heading: "Copying a request from your browser",
      paragraphs: [
        "The quickest way to repeat what a website does is to let the browser write the command. Open the developer tools, go to the Network tab, right-click a request and choose Copy as cURL. Paste it here and pick your language.",
        "Commands copied on Windows for the Command Prompt look different, with `^` signs everywhere. They are understood too, as are commands that continue over several lines with a PowerShell backtick.",
      ],
    },
    {
      heading: "What is carried over",
      paragraphs: [
        "The method, address, headers, data, forms, files, cookies and logins are converted, and so are the time limit, proxy and certificate options where the language has them. JSON becomes a proper object that you can edit, unless that would change it. A very large number, for instance, would lose its last digits, so such data stays as text.",
      ],
      table: {
        caption: "How common cURL options are read",
        head: ["Option", "Meaning"],
        rows: [
          ["`-X`", "The method, such as PUT"],
          ["`-H`", "A header"],
          ["`-d`, `--data-raw`", "Data to send; turns the request into a POST"],
          ["`--json`", "JSON data with the right headers"],
          ["`-F`", "A form field or file"],
          ["`-u`", "User name and password"],
          ["`-b`", "Cookies"],
          ["`-G`", "Puts the data into the address"],
          ["`-k`", "Skips the certificate check"],
        ],
      },
    },
    {
      heading: "Differences you should know",
      paragraphs: [
        "curl stops at a redirect unless you add `-L`, while fetch, Axios and Requests normally follow it by themselves. On the other hand, curl doesn't treat a 404 as an error. The code for fetch and Python stops with an error in that case, and Axios does so on its own.",
        "In a web page, fetch has more limits. Browsers don't let a script set headers such as Cookie, Origin or Referer, and the other website must allow your page to read its answer. If you see a CORS error, run the request on a server instead.",
      ],
    },
    {
      heading: "Keep your keys out of the code",
      paragraphs: [
        "A command copied from a browser often contains your login, as a cookie or an Authorization header. Anybody who has it may be able to act as you. The page lists such values so that you can move them to environment variables before you commit the code.",
        "To write a command from scratch, use the [cURL Builder](/tools/curl-builder). To describe the answer in TypeScript, paste it into [JSON to TypeScript](/tools/json-to-typescript).",
      ],
    },
  ],
  useCases: [
    "Turning an example from API documentation into your own language.",
    "Repeating a request from the browser in a script.",
    "Moving a shell script to Python or Go.",
    "Comparing how two libraries send the same request.",
  ],
  faq: [
    {
      question: "How do I convert cURL to Python?",
      answer:
        "Paste the command and choose Python Requests. The code uses the requests library, which you install with pip install requests.",
    },
    {
      question: "How do I convert cURL to JavaScript?",
      answer:
        "Choose JavaScript fetch for a web page, or Node.js fetch or Axios for a server. Node.js has fetch built in, so nothing needs to be installed for it.",
    },
    {
      question: "Is it safe to paste a command with a token?",
      answer:
        "The command is converted in your browser and isn't sent anywhere. The token is still in the code you copy, so remove it before sharing.",
    },
    {
      question: "Why do I get a CORS error in the browser?",
      answer:
        "The other website doesn't allow pages from elsewhere to read its answers. This rule exists only in browsers, so the same request can work from a server.",
    },
    {
      question: "What happens to options that can't be converted?",
      answer:
        "Options that would change the request are listed above the code. Ones that only affect what curl prints or saves are left out.",
    },
  ],
});
