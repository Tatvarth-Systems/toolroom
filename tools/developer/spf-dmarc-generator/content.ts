import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Tick every service that sends mail with your address, also newsletters and the shop.",
    "Copy the SPF record into the DNS settings of your domain as a TXT record.",
    "Turn on DKIM in each of these services. It needs a key that only the service can give you.",
    "Add the DMARC record with the policy none and your address for reports.",
    "Wait an hour or two, then paste your records under Check records.",
  ],
  sections: [
    {
      heading: "What the three names mean",
      paragraphs: [
        "Anybody can write any address on an envelope, and email is no different. Three DNS entries let the receiver check it. Gmail asks all senders for SPF or DKIM. Whoever sends more than 5,000 mails a day to Gmail needs both, and DMARC as well.",
      ],
      table: {
        caption: "SPF, DKIM and DMARC",
        head: ["Entry", "Question it answers", "Where it comes from"],
        rows: [
          ["SPF", "May this server send for the domain?", "This page"],
          ["DKIM", "Is the mail signed and unchanged?", "Your mail service"],
          ["DMARC", "What happens when both fail?", "This page"],
        ],
      },
    },
    {
      heading: "The two SPF mistakes behind most trouble",
      paragraphs: [
        'The first is a second record. When a new service says "add this SPF record", people add it next to the old one. A domain may have only one, and receivers treat two as an error, so neither works. Paste both under Check records and copy the joined one.',
        "The second is the limit of 10 DNS lookups. Every `include`, `a`, `mx`, `exists` and `redirect` costs one, and included records can contain more of them. This page counts what it can see. It can't look inside an included record, because it sends no requests. If you are close to the limit, remove services you no longer use, or send newsletters from a subdomain with its own record.",
      ],
    },
    {
      heading: "Raising DMARC step by step",
      paragraphs: [
        "Start with `p=none`. Nothing changes for your mail, but large providers send you a daily report of who used your domain. Read them for a few weeks. If all your own services pass, go to `quarantine`, and later to `reject`.",
        "Going straight to reject is risky. A forgotten service, such as the one that sends your invoices, would then be refused, and nobody would tell you.",
      ],
    },
    {
      heading: "What changed in 2026",
      paragraphs: [
        "In May 2026 DMARC became an official internet standard, RFC 9989. The tags `pct`, `rf` and `ri` were retired. `t=y` now marks a test, which lowers the policy by one step: reject acts like quarantine, and quarantine like none. `np` now sets a policy for subdomains that don't exist. Old records keep working, because receivers skip what they don't know. Many guides still recommend pct=50, which newer receivers ignore, so mail may be treated more strictly than you expect.",
        "To see whether a real mail passed, open its source and put the header into the [Email Header Analyzer](/tools/email-header-analyzer).",
      ],
    },
  ],
  useCases: [
    "Small companies whose invoices land in spam.",
    "Shops that switched from their host's mail to Google Workspace or Zoho.",
    "Developers setting up a domain for a client.",
    "Owners who found out that somebody sends mail in their name.",
  ],
  faq: [
    {
      question: "Should I use ~all or -all?",
      answer:
        "~all marks other senders as suspicious, -all asks to refuse them. Google shows ~all in its guide, Microsoft recommends -all. With ~all a forgotten service has a better chance to get through, so it is the safer start.",
    },
    {
      question: "Can this page look up my domain?",
      answer:
        "No. It sends nothing out, so paste the records. The help under Check records shows the command that prints them on Windows, Mac and Linux.",
    },
    {
      question: "My domain doesn't send any mail. What do I need?",
      answer:
        "Say so, and strangers can't misuse it easily: the SPF record v=spf1 -all and the DMARC record v=DMARC1; p=reject;. Untick all senders and choose refuse to get the first one.",
    },
    {
      question: "How long until a new record works?",
      answer:
        "Usually minutes to a few hours. It depends on how long others may keep the old answer, which is the TTL value next to the record.",
    },
    {
      question: "Will these records keep my mail out of spam?",
      answer:
        "They remove one common reason. Content, complaints and the reputation of the sender count as well. Gmail asks senders to stay below 0.3 percent spam complaints.",
    },
  ],
});
