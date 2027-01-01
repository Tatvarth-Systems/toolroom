import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste or open your first .env file, such as the one on your computer.",
    "Add the second one, such as the one from the server.",
    "Look at the top of the table, where missing and different variables stand first.",
    "Choose what to write, for example an .env.example without private values, and copy it.",
  ],
  sections: [
    {
      heading: "The usual reason an app fails after a release",
      paragraphs: [
        "Somebody adds a variable to their own `.env` file, everything works, and the change is released. On the server the variable doesn't exist, and the app stops or behaves in a strange way. The file isn't in Git, so nobody sees the difference.",
        "This page compares both files by name. The order of the lines makes no difference, and neither do comments, quotes or the word export. Make a habit of it: compare the files whenever a change adds a setting, before the release and not after it.",
      ],
    },
    {
      heading: "Values stay hidden",
      paragraphs: [
        "The table shows whether two values are the same without showing them. This way you can compare files while sharing your screen. Tick Show values when you need to see them.",
        "A value that is the same everywhere deserves a second look too. A password that is used for testing and in production at once is a risk.",
      ],
    },
    {
      heading: "What belongs in .env.example",
      paragraphs: [
        "An `.env.example` file lists every variable an app needs, without the private values. It belongs in Git, so that a new colleague knows what to fill in. Browsers remove the dot in front when they save a file, so add it again after a download. The page keeps your comments and their order, and empties the values. Settings that were switched off with a # are emptied as well, because old passwords like to hide there.",
        "The real file must stay out of Git. The [.gitignore Generator](/tools/gitignore-generator) has the rules for it.",
      ],
    },
    {
      heading: "Small differences that cause trouble",
      paragraphs: [
        "Programs read these files in slightly different ways. The page points out lines that some of them misunderstand.",
      ],
      table: {
        caption: "What to avoid in an .env file",
        head: ["Written like this", "Why it is a problem", "Better"],
        rows: [
          [
            "`PORT = 3000`",
            "Shells and `docker run` don't accept the spaces, though Compose does",
            "`PORT=3000`",
          ],
          ["`PASS=a#b`", "Some programs cut it off at the #", "`PASS='a#b'`"],
          ["`NAME` twice", "Some take the first, some the last", "Keep one"],
          [
            "`KEY: value`",
            "Docker Compose reads it, most other programs don't",
            "`KEY=value`",
          ],
        ],
      },
    },
  ],
  useCases: [
    "Checking the settings before a release.",
    "Setting up a project on a new computer.",
    "Writing an .env.example for a repository.",
    "Finding out why staging behaves differently from production.",
  ],
  faq: [
    {
      question: "How do I compare two .env files?",
      answer:
        "Paste one on each side. Variables that are missing in one of them come first, then those with different values.",
    },
    {
      question: "Is it safe to paste my .env file here?",
      answer:
        "The comparison runs in your browser and nothing is sent or stored. Still follow the rules of your team for production passwords.",
    },
    {
      question: "Should .env be in Git?",
      answer:
        "No. Anybody with access to the repository could read the passwords, even after you delete the file, because Git keeps the history. Commit an .env.example instead.",
    },
    {
      question: "What should I do if I committed a .env file?",
      answer:
        "Change every password and key in it first. Then remove it from Git with git rm --cached .env and add it to .gitignore.",
    },
    {
      question: "Can values run over several lines?",
      answer: "Yes, if they are in quotes, as certificates and keys often are.",
    },
  ],
});
