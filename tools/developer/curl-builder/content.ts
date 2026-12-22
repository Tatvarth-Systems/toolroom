import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the method and enter the address.",
    "Add headers and a login if the API needs them.",
    "Choose the kind of body and enter the data.",
    "Pick your shell under Write for, because each one needs other quotes.",
    "Copy the command and paste it into your terminal.",
  ],
  sections: [
    {
      heading: "Why the same command fails on Windows",
      paragraphs: [
        "Most examples on the web are written for Bash on macOS or Linux. They put JSON in single quotes, which the Windows Command Prompt doesn't understand. There, double quotes are needed around the data and every quote inside has to be escaped.",
        "PowerShell accepts single quotes, but the version that comes with Windows removes the double quotes inside them on the way. In that version, plain `curl` is also a different command altogether, so the page writes `curl.exe`. Choose your shell and the quoting is taken care of.",
      ],
    },
    {
      heading: "Commands you will need most",
      paragraphs: [
        "The form writes all of these. They are useful to recognise when you read somebody else's command.",
      ],
      table: {
        caption: "Typical cURL requests",
        head: ["Task", "Options"],
        rows: [
          [
            "Send JSON",
            "`-H 'Content-Type: application/json' --data-raw '{…}'`",
          ],
          ["Send a form", "`--data-raw 'name=value'`"],
          ["Upload a file", "`-F file=@photo.jpg`"],
          ["Bearer token", "`-H 'Authorization: Bearer …'`"],
          ["User and password", "`-u user:password`"],
          ["Only the headers", "`-I`"],
          ["Follow redirects", "`-L`"],
        ],
      },
    },
    {
      heading: "When it doesn't work",
      paragraphs: [
        "Tick Show response headers to see the status line, or Show everything to follow the whole conversation with the server. The status code tells you a lot: look it up under [HTTP Status Codes](/tools/http-status-codes).",
        "With JSON, common reasons for a 400 or 415 are data that isn't valid and a missing Content-Type header. The form adds the header and tells you when the JSON has a mistake. The [JSON Formatter](/tools/json-formatter) shows the exact place.",
      ],
    },
    {
      heading: "Logins and your shell history",
      paragraphs: [
        "Terminals usually remember every command, including the token in it. For a one-time test that is acceptable with a test key. For anything else, put the secret into an environment variable and, in Bash, write `$TOKEN` in double quotes in its place.",
        "The option that skips the certificate check has its place on a development machine. Don't use it with real logins, since you can no longer tell who is on the other end.",
      ],
    },
  ],
  useCases: [
    "Testing an API before writing any code.",
    "Sending a colleague or support team a request they can repeat.",
    "Trying a webhook with sample data.",
    "Writing a command for the Windows Command Prompt.",
  ],
  faq: [
    {
      question: "How do I send JSON with cURL?",
      answer:
        "Choose POST and the body type JSON, then enter your data. The command includes the Content-Type header that most APIs expect.",
    },
    {
      question: "How do I add a bearer token?",
      answer:
        "Choose Bearer token under Login and paste it. It becomes an Authorization header.",
    },
    {
      question: "How do I upload a file with cURL?",
      answer:
        "Choose Form with files, enter the field name and write @ followed by the path as its value. The server's documentation tells you the field name.",
    },
    {
      question: "Is cURL already installed?",
      answer:
        "Yes on macOS, on current versions of Windows 10 and 11, and on most Linux systems.",
    },
    {
      question: "Does this page send the request?",
      answer:
        "No. It only writes the command. You run it on your own computer, so nothing you enter leaves the page.",
    },
  ],
});
