import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a log, a config file or an error message.",
    "Choose what should be hidden.",
    "Add words of your own, such as the name of a customer or a project.",
    "Read through the result, then copy or download it.",
  ],
  sections: [
    {
      heading: "Why logs are full of private data",
      paragraphs: [
        "Logs are written to find mistakes, so they record what the program was doing at that moment: who signed in, from where, and with which token. As soon as you post them in a ticket, a forum or a chat with an AI assistant, you no longer control who reads them.",
        "Removing everything by hand takes long, and one line is easily missed. This page does the dull part, so that you can concentrate on reading through the result. Everything around the hidden values stays exactly as it was, including line breaks and spaces.",
      ],
    },
    {
      heading: "What is found",
      paragraphs: [
        'Some secrets have a form of their own, such as the keys of AWS, GitHub or Stripe. Others are recognised by the name in front of them, such as `password=` or `"api_key":`.',
      ],
      table: {
        caption: "What the redactor hides",
        head: ["Kind", "Example", "Becomes"],
        rows: [
          [
            "Password in an address",
            "`postgres://app:s3cret@db`",
            "`postgres://app:[SECRET_1]@db`",
          ],
          [
            "Login header",
            "`Authorization: Bearer eyJ…`",
            "`Authorization: Bearer [SECRET_1]`",
          ],
          ["Email", "`asha@shop.example`", "`[EMAIL_1]`"],
          ["IP address", "`203.0.113.24`", "`[IP_1]`"],
          ["Card number", "`4111 1111 1111 1111`", "`[CARD_1]`"],
          ["User name in a path", "`/home/asha/app`", "`/home/[USER_1]/app`"],
        ],
      },
    },
    {
      heading: "The log still makes sense",
      paragraphs: [
        "The same value always gets the same number. If `[EMAIL_1]` appears in three lines, it was the same person each time, and whoever helps you can still follow what happened.",
        "Ordinary numbers stay, such as status codes, times and `max_tokens=512`. Addresses like 127.0.0.1 stay as well, since every computer has them. Card numbers are hidden only when their check digit is right, so most order numbers survive.",
      ],
    },
    {
      heading: "What it can't do",
      paragraphs: [
        "No program knows that Project Bluebird is confidential, or that an unusual text is a password when nothing around it says so. Add such words yourself, and always read the result before you send it.",
        "Placeholders hide a value, but they don't make a leaked one safe again. If a password was already shared, change it. For recordings from the browser, use the [HAR Viewer](/tools/har-viewer), which knows the format.",
      ],
    },
  ],
  useCases: [
    "Posting an error in a public forum or an issue.",
    "Giving a log to an AI assistant.",
    "Sending diagnostic files to a supplier.",
    "Preparing examples for documentation.",
  ],
  faq: [
    {
      question: "How do I remove sensitive data from a log file?",
      answer:
        "Open the file here, choose what to hide and download the copy. Read through it before you pass it on, because unusual values can be missed.",
    },
    {
      question: "Is the log uploaded?",
      answer:
        "No. The work is done in your browser, which is the point: a log shouldn't be sent to one more service just to be cleaned.",
    },
    {
      question: "Can I undo the placeholders?",
      answer:
        "No. The page doesn't keep a list of the original values. Keep your own copy of the log.",
    },
    {
      question: "Does this make a log anonymous under the GDPR?",
      answer:
        "Don't rely on it. Names, customer numbers and unusual combinations of details can still point to a person. It reduces the risk but is no legal guarantee.",
    },
    {
      question: "Why was something hidden that isn't private?",
      answer:
        "The rules prefer to hide too much. Switch off the kind that gets in the way, such as phone numbers.",
    },
  ],
});
