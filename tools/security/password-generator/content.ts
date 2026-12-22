import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a preset for the job, or set the length yourself.",
    "Tick the kinds of character to use. If the website is picky, tick the short list of symbols or leave out the ones it rejects.",
    "Press Copy password, or New password if you want another one.",
    "Paste it into the website and save it in your password manager before you close this page. Nothing is kept here.",
  ],
  sections: [
    {
      heading: "How long should a password be?",
      paragraphs: [
        "Length does more for a password than symbols do. The current guidelines of NIST, the US standards body, ask websites for at least 15 characters where the password is the only protection, and tell them to stop demanding a mix of character types. 16 random characters is a good default for any account.",
        "The table shows how long an average search takes at 10 billion guesses a second. That is what an attacker can do at home after a website leaks badly protected passwords. Against a login page, which slows people down after a few tries, all of these would last far longer.",
      ],
      table: {
        caption: "Average time to find a random password",
        head: ["Length", "Letters and digits", "With symbols too"],
        rows: [
          ["8", "2 hours", "16 hours"],
          ["12", "4 thousand years", "239 thousand years"],
          ["16", "More than a billion years", "More than a billion years"],
        ],
      },
    },
    {
      heading: "When a website rejects your password",
      paragraphs: [
        "Many sites still have rules of their own: a capital, a digit, a symbol, at most 12 or 16 characters. Every password made here contains at least one character of each kind you ticked, so it never fails a rule by bad luck.",
        "Symbols cause most of the remaining trouble, because some forms refuse `<`, `&` or quotes. The Fussy website preset keeps to `!@#$%*-_`, which nearly every form accepts. If the site names a character it won't take, type it under Leave out these characters. When symbols aren't allowed at all, untick them and add two or three characters to the length. You lose nothing.",
      ],
    },
    {
      heading: "Passwords you have to type",
      paragraphs: [
        "A password manager types for you, but a TV, a printer or a guest's phone doesn't. The Wi-Fi preset uses only small letters and digits and leaves out look-alikes, so nobody has to ask whether that was a zero or an O. To save guests the typing, turn the network name and password into a [Wi-Fi QR code](/tools/qr-code-generator).",
        "For the few passwords you must know by heart, such as the one for your computer or your password manager, random words work better. The [passphrase generator](/tools/passphrase-generator) makes those.",
      ],
    },
    {
      heading: "Where the randomness comes from",
      paragraphs: [
        "Your browser has a cryptographic random generator that is fed by the operating system, and this page draws every character from it. The whole password is drawn again whenever a kind of character is missing, rather than squeezing one in at a fixed place, so there is no pattern to exploit. The strength shown already allows for that rule.",
        "The password exists only in this tab. You can load the page, switch off the internet and generate it offline.",
      ],
    },
  ],
  useCases: [
    "Opening a new account and wanting a password that isn't used anywhere else.",
    "Replacing a password after a website tells you about a data leak.",
    "Setting up a router or guest Wi-Fi with something people can type.",
    "Preparing first-time passwords for a class or a team, up to 100 at once.",
  ],
  faq: [
    {
      question: "Is it safe to use an online password generator?",
      answer:
        "It depends on where the password is made. Some sites create it on their server, where it could be recorded. This one creates it in your browser and sends it nowhere, which you can confirm by going offline first. Browser extensions that can read pages remain a risk on any website.",
    },
    {
      question: "How do I remember a password like this?",
      answer:
        "You don't. Let a password manager remember it. The one built into your phone or browser is fine. Memorise only the password that opens the manager, and use a passphrase for that.",
    },
    {
      question: "Is a 12-character password strong enough?",
      answer:
        "If it is random, yes, for most accounts. With symbols it would take thousands of years to guess even after a bad leak. For email, banking and your password manager, use 16 or more, since those open the way to everything else.",
    },
    {
      question: "How often should I change my passwords?",
      answer:
        "Only when there is a reason, such as a leak, a shared device or a suspicious login. NIST tells organisations not to force regular changes, because people respond by picking weaker passwords with a number that goes up.",
    },
    {
      question: "Could two people get the same password?",
      answer:
        "With 16 characters, the chance is so small that it will never happen in practice. Nothing here is taken from a list, so no password is waiting to be handed out twice.",
    },
  ],
});
