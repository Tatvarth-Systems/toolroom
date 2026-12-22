import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a pattern without slashes around it, or choose a ready-made one from the Start from list.",
    "Paste the text to search. Matches are highlighted as you type.",
    "Set the flags you need, such as Ignore case or All matches.",
    "Switch to Replace or Split to see what the pattern would do to the text.",
    "Read the explanation at the bottom to check that each part means what you think.",
  ],
  sections: [
    {
      heading: "Why doesn't my regex match?",
      paragraphs: [
        "The usual cause is a sign that has a special meaning. A dot matches any character, so `3.5` also matches `3x5`; write `3\\.5` for a real dot. The same goes for `+ * ? ( ) [ ] { } ^ $ |` and the backslash itself.",
        "The next suspects are the flags. Without `i`, `error` doesn't match `Error`. Without `m`, `^` and `$` mean the start and end of the whole text, not of each line. If only the first match is found, `g` is missing.",
        "If the pattern works here but not in your code, look at how it is written there. Inside a quoted string every backslash has to be doubled, so `\\d` becomes `\\\\d`. The [String Escaper](/tools/string-escaper) does that for you.",
      ],
    },
    {
      heading: "Signs you will use most",
      paragraphs: [
        "Most patterns are built from a handful of pieces. By default a repeat takes as much text as it can. Put `?` after it to take as little as possible, which is what you want between two quotes or tags.",
      ],
      table: {
        caption: "Common parts of a regular expression",
        head: ["Pattern", "Matches"],
        rows: [
          ["`\\d`", "A digit, 0 to 9"],
          ["`\\w`", "A letter A to Z, a digit or `_`"],
          ["`\\s`", "A space, tab or line break"],
          ["`\\b`", "The edge of a word"],
          ["`[abc]`", "One of these characters"],
          ["`[^abc]`", "Any character except these"],
          ["`a+`", "One or more"],
          ["`a*`", "Any number, or none"],
          ["`a{2,4}`", "Two to four"],
          ["`a|b`", "Either one"],
          ["`(…)`", "A group you can reuse as `$1`"],
          ["`(?<name>…)`", "A group with a name"],
          ["`(?=…)`", "Only if this follows"],
        ],
      },
    },
    {
      heading: "Replacing with groups",
      paragraphs: [
        "Groups let you move text around. To turn `2026-01-31` into `31/01/2026`, search for `(\\d{4})-(\\d{2})-(\\d{2})` and replace with `$3/$2/$1`. A named group is written `$<year>`, and `$&` stands for the whole match.",
        "An empty replacement deletes the matches. `\\n` and `\\t` in the replacement box become a line break and a tab.",
      ],
    },
    {
      heading: "Patterns that never finish",
      paragraphs: [
        "Some patterns look harmless and still freeze a program. `^(a+)+$` on a row of 40 letters followed by `!` has to try more than a trillion combinations before it gives up. On a server, one visitor can use that to block everyone else, which is known as ReDoS.",
        "Here a pattern runs in the background and is stopped after 1.5 seconds, so the page keeps working. You also see a warning when a repeated group already repeats inside. The fix is usually to remove one of the two repeats.",
      ],
    },
    {
      heading: "Which kind of regex is this?",
      paragraphs: [
        "Patterns run in your browser's own JavaScript engine, so the results are the same as in JavaScript, TypeScript and Node.js. Simple patterns work the same almost everywhere. Python writes named groups as `(?P<name>…)`, and Go's standard library has no lookarounds or backreferences, so test again in those languages before you rely on it.",
      ],
    },
  ],
  useCases: [
    "Checking a validation pattern before it goes into a form.",
    "Pulling order numbers or dates out of a log.",
    "Trying a search and replace before running it on a whole project.",
    "Understanding a pattern somebody else wrote.",
  ],
  faq: [
    {
      question: "How do I test a regular expression online?",
      answer:
        "Enter the pattern and some text on this page. Every match is highlighted immediately, and a table lists its position and groups.",
    },
    {
      question: "Can I use this for Python, Java or PHP patterns?",
      answer:
        "For simple patterns, yes, because the basics are the same. The engine here is JavaScript, so features that differ between languages, such as named groups in Python, need a test in that language too.",
    },
    {
      question: "What does the g flag do?",
      answer:
        "It finds every match instead of stopping at the first. In a replacement, it decides whether all matches or only the first one is changed.",
    },
    {
      question: "How do I match a line break?",
      answer:
        "Use \\n. The dot skips line breaks unless you tick the option that lets it match them. Files from Windows end lines with \\r\\n, so \\r?\\n matches both kinds.",
    },
    {
      question: "Is there a perfect regex for email addresses?",
      answer:
        "No. The real rules are too loose for a useful pattern. Check that there is an @ and a dot after it, then send a confirmation message.",
    },
    {
      question: "Is my text sent to a server?",
      answer:
        "No. The pattern runs on your own device, so you can test it on real logs.",
    },
  ],
});
