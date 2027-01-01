import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the setup key that the website showed you, or its otpauth:// link.",
    "If you only have the QR code, drop a screenshot of it on the page or paste it.",
    "Copy the code and enter it before the time runs out. The next one is shown below it.",
    "To put the account on a phone, open Add it to a phone and scan the code with your authenticator app.",
  ],
  sections: [
    {
      heading: "What you need to get a code",
      paragraphs: [
        "When you switch on two-step login, the website shows a QR code and usually a key under a link such as Can't scan it? The key is 16 to 32 letters and digits, like `JBSW Y3DP EHPK 3PXP`. Everything follows from it: your phone and the website both hold the key, and both work out the same code from it and the time.",
        "So this page needs that key, not your password and not an old code. If you never saved the key and have lost the phone, no tool can work it out. Use the backup codes you got at the start, or the website's account recovery.",
      ],
    },
    {
      heading: "Moving accounts out of Google Authenticator",
      paragraphs: [
        "Google Authenticator doesn't show keys, but it can export them. In the app, open the menu, choose Transfer codes, then Export codes, and pick the accounts. It shows a QR code that holds their keys, or several codes one after another if you have many accounts. Give this page a picture of each code and it lists each account with its key and its own setup QR code, which any other authenticator app can scan.",
        "Some phones block screenshots in the app, so you may need to photograph the screen with a second device. Treat that picture like a bunch of keys and delete it afterwards, from the cloud as well.",
      ],
    },
    {
      heading: "Why a code gets rejected",
      paragraphs: [
        "The usual cause is the clock. A code lasts 30 seconds, and most websites accept the one before or after, so a device that is a minute wrong produces codes that never work. The page shows what time your device believes it is. Turn on automatic time in its settings and try again.",
        "The other cause is an unusual key. A few services use 8 digits, 60 seconds or a different hash. A QR code or link carries these settings and they are applied for you. With a bare key, set them under Settings for unusual keys.",
      ],
      table: {
        caption: "Settings in a setup link",
        head: ["Setting", "Usual value", "Meaning"],
        rows: [
          ["`secret`", "16 to 32 characters", "The key, in Base32"],
          ["`issuer`", "Company name", "Shown in the app"],
          ["`digits`", "6", "Length of the code"],
          ["`period`", "30", "Seconds each code lasts"],
          ["`algorithm`", "SHA1", "Hash function used"],
        ],
      },
    },
    {
      heading: "Keep the second step a second step",
      paragraphs: [
        "Two-step login protects you because the code lives somewhere other than your password. If you keep the key in a text file next to your passwords, one theft gives away both. An authenticator app on your phone is the right home for everyday use. This page is for the times when you can't get to it, for setting up a new phone, and for testing.",
        "Never give a code or a key to somebody who calls or writes to you. Your bank and support teams don't need it, and anybody who asks is trying to log in as you.",
      ],
    },
  ],
  useCases: [
    "Logging in on a computer when your phone is flat, lost or in another room.",
    "Moving accounts from Google Authenticator to a different app.",
    "Developers testing the two-step login they are building, with a new random key.",
    "Making a fresh setup QR code from a key you wrote down.",
  ],
  faq: [
    {
      question: "Is it safe to enter my 2FA key on a website?",
      answer:
        "Be careful, because whoever has the key can make your codes. This page works them out in your browser and sends nothing, and it keeps working offline, so you can disconnect before you paste the key. Don't use it on a shared computer.",
    },
    {
      question: "Can I get my codes back without the key?",
      answer:
        "No. The key can't be worked out from old codes, your password or your phone number. Look for backup codes, check whether your authenticator app synced to an account, or ask the website to reset two-step login.",
    },
    {
      question: "Are these the same codes as in Google Authenticator?",
      answer:
        "Yes. Google Authenticator, Microsoft Authenticator, Authy and others follow the same public standard, RFC 6238. With the same key and the right time, they all show the same code.",
    },
    {
      question: "Will the website know I used this instead of the app?",
      answer:
        "No. It only sees a correct code. You can use the key in several places at once, and your phone will keep working as before.",
    },
    {
      question: "Does the page remember my accounts?",
      answer:
        "No. The key is gone when you close or reload the page. That is on purpose: saved keys would be there for anyone who opens your browser.",
    },
  ],
});
