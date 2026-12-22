import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a number such as 755, letters such as rwxr-xr-x, or a whole line from ls -l.",
    "Or tick what the owner, the group and everybody else may do.",
    "Choose File or Folder, because the same number means different things for each.",
    "Read the warnings, then copy the chmod command.",
  ],
  sections: [
    {
      heading: "How the three digits work",
      paragraphs: [
        "Every file has an owner, a group, and everybody else. The three digits stand for them in this order. Each digit is a sum: 4 for reading, 2 for writing and 1 for executing. So 7 allows everything, 6 allows reading and writing, and 5 allows reading and executing.",
      ],
      table: {
        caption: "Permissions you will meet most",
        head: ["Number", "Letters", "Good for"],
        rows: [
          ["`644`", "`rw-r--r--`", "Ordinary files on a website"],
          ["`755`", "`rwxr-xr-x`", "Folders and scripts"],
          ["`600`", "`rw-------`", "SSH keys and files with passwords"],
          ["`700`", "`rwx------`", "Private folders such as .ssh"],
          ["`640`", "`rw-r-----`", "Settings that a group may read"],
          ["`777`", "`rwxrwxrwx`", "Nothing; avoid it"],
        ],
      },
    },
    {
      heading: "Folders are different",
      paragraphs: [
        "For a folder, reading means seeing the names in it, and executing means going into it. A folder with 644 is therefore of no use: people see the names but can't open anything. Folders nearly always need 755 or 700.",
        "Deleting a file depends on the folder, not on the file. Whoever may write to the folder can delete a file in it, even one they can't read.",
      ],
    },
    {
      heading: "Why 777 is the wrong answer",
      paragraphs: [
        "When a web server can't write to a folder, `chmod 777` makes the message go away. It also lets every account and every hacked plug-in on the server change your files.",
        "The real reason is usually the owner. Find out which user the server runs as, make it the owner of that one folder with `chown`, and use 755. Avoid `chmod -R` with a single number for a whole project, as it makes every file executable. `chmod -R u=rwX,go=rX` adds the execute right only to folders and to files that had it before.",
      ],
    },
    {
      heading: "The fourth digit and umask",
      paragraphs: [
        "A fourth digit in front switches on special rights. 1 is the sticky bit, which keeps people from deleting each other's files in a shared folder such as /tmp. 2 lets new files in a folder keep its group. 4 runs a program as its owner, which is risky and rarely needed.",
        "The umask decides what new files get. It names the rights that are taken away, so 022 leads to 644 for files and 755 for folders. For the timers that run your scripts, see [Crontab to systemd](/tools/crontab-to-systemd).",
      ],
    },
  ],
  useCases: [
    "Fixing a permission error on a website.",
    "Repairing an SSH key that is rejected as too open.",
    "Reading the output of ls -l.",
    "Setting up a folder that a team shares.",
  ],
  faq: [
    {
      question: "What does chmod 755 mean?",
      answer:
        "The owner can read, change and run the file. Everybody else can read and run it. It is the usual choice for folders and scripts.",
    },
    {
      question: "What is the difference between 644 and 755?",
      answer:
        "The execute right. Use 644 for files that are only read, such as pages and images, and 755 for folders and programs.",
    },
    {
      question: "Which permissions does an SSH key need?",
      answer:
        "600 for the private key and 700 for the .ssh folder. SSH refuses a private key that other people can read.",
    },
    {
      question: "Is chmod 777 dangerous?",
      answer:
        "Yes. Every account on the computer can change the file, including a hacked website. There is nearly always a better solution with the right owner.",
    },
    {
      question: "What does +x do?",
      answer:
        "It adds the execute right and leaves the rest as it is. Type +x here and press Enter to see the result.",
    },
  ],
});
