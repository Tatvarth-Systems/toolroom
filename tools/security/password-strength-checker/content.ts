import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste a password. The verdict changes as you type.",
    "Add names, places or dates that people connect with you, so the check counts them as easy.",
    "Read the times and the parts that make it easier to guess. The bottom line matters most.",
    "Follow the advice. Usually that means a new random password, not one more symbol.",
  ],
  sections: [
    {
      heading: "What the check looks at",
      paragraphs: [
        "Most strength meters count capitals, digits and symbols, so they praise `P@ssw0rd1`. Guessing programs don't work like that. They start with leaked passwords, then try names, words, dates and keyboard rows, with the usual endings and swapped letters.",
        "This checker does the same. It uses zxcvbn, an open-source estimator first built at Dropbox, with its lists of common passwords, English words and names. We added a list of names, cities and phrases that are common in Indian passwords, because `Rahul@123` or `JaiHind@1947` looks fine to a checker that knows only English.",
      ],
      table: {
        caption: "What it says about some passwords",
        head: ["Password", "Verdict", "After a poorly protected leak"],
        rows: [
          ["`P@ssw0rd1`", "Very weak", "Less than a second"],
          ["`Rahul@123`", "Weak", "Less than a second"],
          ["`Mumbai@2024`", "Weak", "Less than a second"],
          ["`x7Kp2mQz`", "Weak", "3 hours"],
          ["`Tr0ub4dour&3`", "Fair", "21 seconds"],
          ["`kX9#mQ2$vL7!`", "Strong", "856 thousand years"],
        ],
      },
    },
    {
      heading: "Why there are four times",
      paragraphs: [
        "How long a password lasts depends on where it is attacked. A website that locks people out allows perhaps 100 tries an hour. A site without a limit might allow 10 a second. If a website's database is stolen, the attacker can guess on their own machines: about 10,000 a second when the site stored passwords with a slow method such as bcrypt, and 10 billion a second when it used a fast one.",
        "You can't see how a website stores passwords, so judge by the last line. A password that survives a poorly protected leak is safe everywhere else.",
      ],
    },
    {
      heading: "What the verdict can't know",
      paragraphs: [
        "A strong verdict means nobody will guess the password. It doesn't tell you whether the password has already leaked, whether you typed it on a fake website, or whether you use it elsewhere. To find repeats among the passwords you have saved, use the [saved password checkup](/tools/password-checkup).",
        "It also can't tell where your idea came from. The first letters of a song line look random to any checker, and guessing programs know many of them. Times are estimates, so read them as an order of size. Between two hours and three there is no real difference. Between two hours and a thousand years there is.",
      ],
    },
    {
      heading: "How to fix a weak password",
      paragraphs: [
        "Start again rather than patch it. Changing `Mumbai@2024` to `Mumbai@2025!` follows a habit that attackers know well. Let the [password generator](/tools/password-generator) make 16 random characters and save them in your password manager. If it must live in your head, take six words from the [passphrase generator](/tools/passphrase-generator).",
        "Then turn on two-step login for your email and bank. It protects you even when a password gets out.",
      ],
    },
  ],
  useCases: [
    "Checking a password idea before using it for an email or bank account.",
    "Showing pupils or colleagues why a capital and a 1 at the end don't help.",
    "Finding out how long an old password would hold after a data leak.",
    "Comparing a short complicated password with a long simple one.",
  ],
  faq: [
    {
      question: "Is it safe to enter my real password?",
      answer:
        "The check runs on your device, and the password isn't sent or stored. You can load the page, go offline and then type. If you still feel uneasy, that is a good instinct: test a password with the same pattern instead.",
    },
    {
      question: "Does this tell me if my password was leaked?",
      answer:
        "Only if it is on the list of about 49,000 very common passwords that comes with the page. Looking through all known leaks needs an online service, and this tool never sends anything.",
    },
    {
      question: "Why is my password weak although it has symbols and capitals?",
      answer:
        "Probably because it is built on a word, a name or a date. A capital at the start and a symbol with digits at the end are what most people do, so programs try them for every word they know.",
    },
    {
      question: "How strong should a password be?",
      answer:
        "Aim for Strong or better. For your email, your bank and your password manager, aim for Very strong. For all of them it is just as important that you use each password only once.",
    },
    {
      question: "Why does another website show a different time?",
      answer:
        "Each one assumes its own number of guesses a second, and many treat every password as random letters. That gives huge figures for passwords such as Summer2024!, which would in fact fall at once.",
    },
  ],
});
