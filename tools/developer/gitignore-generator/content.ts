import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your language, editor and operating system.",
    "Add rules of your own, or paste the file you already have.",
    "Copy the result into a file named .gitignore at the top of your project.",
    "Enter paths at the bottom to see whether Git would ignore them, and why.",
  ],
  sections: [
    {
      heading: "What should stay out of Git",
      paragraphs: [
        "Leave out everything that can be made again, such as installed packages and finished builds. Leave out files that belong only to your computer, such as `.DS_Store`. Above all, leave out passwords and keys. The Secrets template covers the usual names, and it is switched on from the start.",
        "Lock files such as `package-lock.json` are different. They belong in Git, so that everybody installs the same versions. If you are unsure about a file, ask whether a colleague would need it to run the project.",
      ],
    },
    {
      heading: "How the rules are read",
      paragraphs: [
        "Git goes through the file from top to bottom, and the last rule that fits decides.",
      ],
      table: {
        caption: "Patterns in a .gitignore file",
        head: ["Rule", "Ignores"],
        rows: [
          ["`build`", "Every file and folder named build"],
          ["`build/`", "Only folders named build, with everything in them"],
          ["`/build`", "Only the one at the top of the project"],
          ["`*.log`", "Every file that ends in .log"],
          ["`docs/*.pdf`", "PDF files directly in docs, but not deeper"],
          ["`docs/**/*.pdf`", "PDF files anywhere in docs"],
          ["`!keep.log`", "Brings a file back"],
        ],
      },
    },
    {
      heading: "When a rule doesn't seem to work",
      paragraphs: [
        "The most common reason is that Git already knows the file. Rules apply only to new files. Run `git rm --cached` with the name of the file to make Git forget it, while the file itself stays on your computer, and commit that change.",
        "The second reason is a folder. Once a folder is ignored, Git doesn't look inside, so `!logs/keep.txt` has no effect after `logs/`. Write `logs/*` instead. The test at the bottom of this page follows the same logic and names the folder that is to blame.",
      ],
    },
    {
      heading: "If a password was committed",
      paragraphs: [
        "Adding the file to .gitignore afterwards doesn't help, because the old version stays in the history. Change the password first. Everything else can wait.",
        "For files that are private to you, such as the settings of your editor, Git also has a list for the whole computer. Set it with `git config --global core.excludesFile ~/.gitignore`. To give colleagues the names of your settings without the values, create an [.env.example](/tools/env-file-compare).",
      ],
    },
  ],
  useCases: [
    "Starting a new project.",
    "Finding out why a file still shows up in Git.",
    "Cleaning up a long .gitignore.",
    "Making sure that keys are never committed.",
  ],
  faq: [
    {
      question: "Why is my .gitignore not working?",
      answer:
        "Usually because the file was already committed. Run git rm --cached with its name and commit. If that isn't it, test the path here to see which rule decides.",
    },
    {
      question: "How do I ignore a folder?",
      answer:
        "Write its name with a slash at the end, such as build/. Put a slash in front as well if you mean only the one at the top of the project.",
    },
    {
      question: "How do I ignore everything except one file?",
      answer:
        "Write folder/* and below it !folder/file.txt. It doesn't work with folder/ because Git never looks inside an ignored folder.",
    },
    {
      question: "Where does the .gitignore file go?",
      answer:
        "At the top of the project. Browsers remove the dot when they save a file, so rename it to .gitignore after a download. You can place more of them in other folders, where they apply to that folder. This page tests one file at the top.",
    },
    {
      question: "Should .gitignore itself be committed?",
      answer:
        "Yes, so that everybody who works on the project has the same rules.",
    },
  ],
});
