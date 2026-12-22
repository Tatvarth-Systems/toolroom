import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the link without opening it: hold it on a phone, right-click it on a computer.",
    "Paste it here, or paste the whole message.",
    "Look at the large name. That is the site the link really opens.",
    "Read the warning signs. If in doubt, don't use the link.",
  ],
  sections: [
    {
      heading: "The one part of a link that counts",
      paragraphs: [
        "A link can contain any name its maker likes. What decides where you end up is the domain: the last two or three words before the first single slash. In `sbi.co.in.kyc-update.top/login` that is `kyc-update.top`, and SBI has nothing to do with it. Phones show only the start of a long address, which is exactly why scams put the familiar name first.",
        "This page finds the domain for you and shows it in large letters. Then it looks for the usual tricks.",
      ],
      table: {
        caption: "Tricks and what they look like",
        head: ["Trick", "Example"],
        rows: [
          ["Known name in front", "amazon.in.offers.example"],
          [
            "Similar letters",
            "paypa1.com with the digit 1, arnazon.in with r and n",
          ],
          ["An @ sign", "www.sbi.co.in@evil.example opens evil.example"],
          ["A number instead of a name", "http://203.0.113.24/update"],
          ["A program behind the link", "files.example/Invitation.apk"],
          ["A short link", "bit.ly/3abc, where the target can't be seen"],
        ],
      },
    },
    {
      heading: "Banks and government sites in India",
      paragraphs: [
        "The Reserve Bank told all banks to move their websites to addresses that end in .bank.in by 31 October 2025. Only licensed banks can get such an address, so it is a much better sign than a familiar name. Government sites end in .gov.in or .nic.in. A challan, a KYC update or a PM Kisan form on any other ending deserves suspicion.",
        "The check knows the real domains of many Indian banks, shops and services and tells you when a link borrows one of their names. The list isn't complete, so a missing warning means little.",
      ],
    },
    {
      heading: "Links that ask for money",
      paragraphs: [
        "A link that starts with upi:// opens your payment app with everything filled in. The page shows whom it would pay and how much. Remember the rule of NPCI, which runs UPI: you enter your UPI PIN only to pay. Nobody needs it to send you a refund, a prize or a cashback.",
      ],
    },
    {
      heading: "What this check can't know",
      paragraphs: [
        "It reads the address, not the page. A new scam site with an ordinary name shows no warning sign at all, and a hacked website of an honest shop doesn't either. It also asks no list of reported sites, since that would mean sending your link to somebody.",
        "So the best protection stays the same: don't follow the link. Open the company's app or type the address yourself. If the message was right, you will find the same notice there.",
      ],
    },
  ],
  useCases: [
    "Checking an SMS about a blocked account, a parcel or an unpaid bill.",
    "Looking into a job offer or prize that came over WhatsApp.",
    "Showing parents or staff how to read an address.",
    "Finding out where a long redirect link ends up.",
  ],
  faq: [
    {
      question: "Is it dangerous to paste the link here?",
      answer:
        "No. The page treats the link as text and doesn't contact the site, so its owner doesn't learn that you looked at it. Just take care to copy the link instead of tapping it.",
    },
    {
      question: "No warning signs were found. Can I open the link?",
      answer:
        "Not for that reason alone. It only means that the address itself shows none of the known tricks. Ask yourself whether you expected the message and whether it puts you under pressure.",
    },
    {
      question: "Doesn't the lock symbol show that a site is genuine?",
      answer:
        "No. The lock and https only mean that others can't read along. Scammers get them free of charge, like everybody else.",
    },
    {
      question: "I already opened the link. What now?",
      answer:
        "Opening alone usually does little. If you typed a password, change it now on the real site. If you gave card or UPI details or lost money, tell your bank at once and call 1930.",
    },
    {
      question: "Where can I report a scam message in India?",
      answer:
        "Report suspicious calls, SMS and WhatsApp messages through Chakshu on sancharsaathi.gov.in. If money was lost, call 1930 or use cybercrime.gov.in.",
    },
  ],
});
