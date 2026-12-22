import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your current version to see the next patch, minor, major and pre-release numbers.",
    "Add a second version to find out which one is newer and what kind of change lies between them.",
    "Under Test a range, enter a range from your package.json.",
    "List some versions to see which of them the range allows.",
  ],
  sections: [
    {
      heading: "What the three numbers mean",
      paragraphs: [
        "Semantic versioning writes a version as major.minor.patch. Raise the patch for a bug fix, the minor number for a new feature that breaks nothing, and the major number when people have to change their code. Everything to the right goes back to 0, so a new feature after `1.4.2` is `1.5.0`.",
        "The numbers are compared as numbers, not as text. That is why `1.10.0` is newer than `1.9.0`.",
      ],
    },
    {
      heading: "Caret or tilde?",
      paragraphs: [
        "npm writes a caret in front of a version when you install a package. It allows everything up to the next major version. The tilde is stricter and allows patches only.",
        "Below 1.0.0 the caret is stricter too, because early versions may break at any time: `^0.2.3` stays within 0.2.",
      ],
      table: {
        caption: "What common npm ranges allow",
        head: ["Range", "Allows"],
        rows: [
          ["`^1.2.3`", "1.2.3 or newer, but below 2.0.0"],
          ["`~1.2.3`", "1.2.3 or newer, but below 1.3.0"],
          ["`^0.2.3`", "0.2.3 or newer, but below 0.3.0"],
          ["`^0.0.3`", "Only 0.0.3"],
          ["`1.x`", "1.0.0 or newer, but below 2.0.0"],
          ["`1.2.3`", "Only 1.2.3"],
          ["`>=1.2.0 <1.8.0`", "1.2.0 or newer, but below 1.8.0"],
          ["`^1.0.0 || ^2.0.0`", "Any version 1 or 2"],
        ],
      },
    },
    {
      heading: "Why a beta isn't installed",
      paragraphs: [
        "A pre-release such as `2.0.0-beta.1` comes before `2.0.0`. Ranges leave pre-releases out, even when the number fits, unless the range itself names a pre-release of the same version. So `^1.2.0` never picks `1.3.0-beta.1`, while `^1.3.0-beta.0` does. The list on this page says so when that is the reason.",
        "Names are compared by letter, so alpha comes before beta and beta before rc. Numbers after the dot count properly: `rc.10` is newer than `rc.2`.",
      ],
    },
    {
      heading: "The range is not the version you have",
      paragraphs: [
        "A range in package.json only says what is acceptable. The version you really have is in the lock file, and it stays there until you update. That is why a colleague can have a different version from yours when the lock file isn't shared. Commit it, and use `npm ci` on servers. If package.json itself won't load, check it with the [JSON Formatter](/tools/json-formatter).",
      ],
    },
  ],
  useCases: [
    "Deciding on the version number of a release.",
    "Checking whether an update will be picked up automatically.",
    "Finding out why npm doesn't install a new version.",
    "Setting a safe range for a dependency.",
  ],
  faq: [
    {
      question: "What is the difference between ^ and ~ in package.json?",
      answer:
        "The caret allows new features and fixes, so ^1.2.3 goes up to but not including 2.0.0. The tilde allows fixes only, so ~1.2.3 stays below 1.3.0.",
    },
    {
      question: "Is 1.10.0 newer than 1.9.0?",
      answer: "Yes. Each part is a whole number, and 10 is more than 9.",
    },
    {
      question: "What comes after 1.9.9?",
      answer:
        "1.9.10 for a fix, 1.10.0 for a feature or 2.0.0 for a breaking change. The numbers don't roll over at 9.",
    },
    {
      question: "What does the part after + mean?",
      answer:
        "It is a label for the build, such as a date or commit. It is ignored when versions are compared.",
    },
    {
      question: "Does this work for Python, Rust or PHP packages?",
      answer:
        "Comparing and raising versions works for anything that follows semantic versioning. Ranges are read by npm's rules. Other package managers use similar signs with small differences, so check their documentation.",
    },
  ],
});
