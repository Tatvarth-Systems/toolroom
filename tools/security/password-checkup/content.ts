import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Export your passwords as a CSV file from your browser or password manager.",
    "Drop the file on this page. It is read on your device, and passwords stay hidden unless you choose to show them.",
    "Save the to-do list. It has websites, usernames and reasons, but no passwords.",
    "Delete the exported file and empty the bin.",
    "Work through the list, starting with email and banking.",
  ],
  sections: [
    {
      heading: "What it looks for",
      paragraphs: [
        "The first list matters most: passwords used on more than one website. When a shop or forum is hacked, the stolen emails and passwords are tried on hundreds of other sites within days. A strong password doesn't help against that. Only a different one does.",
        "The second list shows variations. If one site has `Bruno@123` and another `bruno2024`, whoever sees the first will soon find the second. Browsers rarely warn about these, since the passwords aren't equal. The third list has weak passwords, judged in the same way as in the [password strength checker](/tools/password-strength-checker). A fourth appears if you have logins saved with an unencrypted `http://` address.",
      ],
    },
    {
      heading: "Getting the file",
      paragraphs: [
        "In Chrome on a computer, open the menu, choose Passwords and autofill, then Google Password Manager. Under Settings you will find Export passwords with a Download file button. Other browsers and password managers have a similar export in their password settings. Choose CSV if you are asked for a format.",
        "The columns are recognised by their names. Files from Chrome and other browsers built on it, Safari, Firefox and Bitwarden work, and so do most others that have a password column. Notes, cards and passkeys are skipped.",
      ],
    },
    {
      heading: "Handle the exported file with care",
      paragraphs: [
        "An export holds every password as plain text. Do this on your own computer, not on a shared one. Save the file somewhere that isn't copied to the cloud, so not on a desktop or in a documents folder that syncs. Don't open it in an online spreadsheet, and don't mail it to yourself.",
        "This page reads the file into memory and forgets it when you press Clear or close the tab. It can't delete the file for you, because websites aren't allowed to do that.",
      ],
    },
    {
      heading: "Working through a long list",
      paragraphs: [
        "Most people find dozens of repeats, and nobody fixes them in one evening. Begin with your email account, because it can reset all the others. Then do banks, payment apps and shops that store your card, and after those your social accounts. Change the rest whenever you next log in.",
        "Give each one a new password from the [password generator](/tools/password-generator) and let your browser save it. Old accounts you don't need are better closed than repaired.",
      ],
    },
  ],
  useCases: [
    "Finding out which accounts are at risk after one website was hacked.",
    "Cleaning up before you move to a new password manager.",
    "Helping parents to sort out years of saved logins on their computer.",
    "Checking the shared logins of a small office, without giving them to a service.",
  ],
  faq: [
    {
      question: "Is it safe to open my password file here?",
      answer:
        "The file is read by your browser and nothing in it is sent anywhere. To be certain, load this page, disconnect from the internet and then open the file. It works the same. The larger risk is the exported file itself, so delete it afterwards.",
    },
    {
      question: "Doesn't my browser already do this?",
      answer:
        "Partly. Chrome, Safari and others flag passwords that are reused or known from leaks, and that is worth using. They work only on what is saved in that browser, though, and rarely point out variations of the same password.",
    },
    {
      question: "Does it check whether my passwords have leaked?",
      answer:
        "No. That needs a lookup on another server, and this page never sends anything. Use the leak check in your browser or password manager for that, and this tool for repeats and variations.",
    },
    {
      question: "Why are two addresses of one company counted as one?",
      answer:
        "Addresses such as mail.example.com and shop.example.com usually share one login, so a shared password there isn't a repeat. Different domains count separately, even when one company owns them both.",
    },
    {
      question: "Which file formats can I use?",
      answer:
        "CSV files with a heading row and a password column. Encrypted exports and files such as JSON or 1PUX can't be read, so choose CSV when you export.",
    },
  ],
});
