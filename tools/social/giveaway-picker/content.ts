import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the comments, or open a CSV file with a column for names.",
    "Set the rules: a word that must appear, friends to mention, accounts that can't win.",
    "Open the two lists and check who takes part and what was left out.",
    "Choose the number of winners and backups.",
    "Press Draw winners, and copy the result with its draw code.",
  ],
  sections: [
    {
      heading: "Getting the comments in here",
      paragraphs: [
        "This page never connects to an account, so you bring the list yourself. The simplest form is one line for each comment, starting with the name. Many programs that export comments give you a CSV file, which works as it is when its columns have headings.",
        "You can also mark comments on a page and paste them. The picker looks for a name with a time below it, such as 3 days ago, or for a name, a comment and then the time, and drops buttons like Reply. Websites change, so look through the lists before you draw. Pages load comments bit by bit: scroll to the end first, or late entries will be missing.",
      ],
      table: {
        caption: "Forms that are understood",
        head: ["Form", "Example"],
        rows: [
          ["Name with @", "@asha.rao Count me in"],
          ["Name with a colon", "Asha Rao: Count me in"],
          ["Table with headings", "username,comment"],
          ["Only names", "One per line"],
        ],
      },
    },
    {
      heading: "A draw that can be checked",
      paragraphs: [
        "Most pickers show a name and ask everybody to trust them. Here, the winners follow from a draw code and the list. Whoever enters the same code, list and rules gets the same names, on any device. The list check is a short fingerprint that shows whether two lists are equal.",
        "A random code proves that the result wasn't typed by hand, but not that you drew only once. If that matters, announce in advance which public number will be the code, one that nobody can know yet, such as the closing value of a stock index on the last day. Publish the list check before that day too.",
      ],
    },
    {
      heading: "Rules of the platforms",
      paragraphs: [
        "[YouTube](https://support.google.com/youtube/answer/1620498) wants contests to be free to enter and to have official rules with a privacy notice. [Meta's rules](https://www.facebook.com/policies_center/pages_groups_events/) for Facebook Pages, groups and events forbid making people share or tag others to take part. Instagram has [its own page](https://help.instagram.com/179379842258600).",
        "Laws come on top, and in many places a draw that costs money to enter is a lottery. State the closing date, the prize and who may take part. This page isn't connected to any platform and can't give legal advice.",
      ],
    },
  ],
  useCases: [
    "Drawing the winner of a giveaway under a post.",
    "Picking among people who used a certain hashtag.",
    "Raffling a prize among newsletter readers or customers from a list.",
    "Checking a draw that somebody else has published.",
  ],
  faq: [
    {
      question: "Does it load comments from Instagram or YouTube?",
      answer:
        "No. That would need access to an account and a server. You paste the comments or open a file, and everything stays in your browser.",
    },
    {
      question: "Is the draw fair?",
      answer:
        "Every person has the same chance, or every comment if you choose that. The code comes from your browser's secure random numbers unless you enter one.",
    },
    {
      question: "What if somebody commented many times?",
      answer:
        "They count once. If your rules allow it, turn on a chance for every comment. The same words posted again still don't count.",
    },
    {
      question: "Can it check likes or whether somebody follows me?",
      answer:
        "No, comments don't show that. Draw some backups, and check the winner's account before you announce the name.",
    },
    {
      question: "How is this different from the Random Picker?",
      answer:
        "The Random Picker draws from any list and makes teams. This page reads comments, applies the rules of a giveaway and gives you a code for checking.",
    },
  ],
});
