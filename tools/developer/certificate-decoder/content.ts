import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the certificate, or open a .pem, .crt, .cer or .csr file.",
    "Check the expiry date and the names it is valid for.",
    "Enter your website to see whether the certificate covers it.",
    "If you pasted several, read the line about their order.",
  ],
  sections: [
    {
      heading: "What to look at first",
      paragraphs: [
        "When a browser shows a warning, the reason is nearly always one of a few.",
      ],
      table: {
        caption: "Why browsers reject a certificate",
        head: ["What you see here", "What to do"],
        rows: [
          ["Expired", "Renew it, and reload the web server"],
          [
            "Your website isn't among the names",
            "Order a new one that includes every name",
          ],
          [
            "The order is wrong, or the issuer is missing",
            "Install the full chain",
          ],
          [
            "Self-signed",
            "Fine for tests; use a public authority for visitors",
          ],
          [
            "The key is shorter than 2,048 bits",
            "Create a new key and a new certificate",
          ],
        ],
      },
    },
    {
      heading: "Which websites are covered",
      paragraphs: [
        "Browsers look only at the list of names, shown here as Valid for. The older common name no longer counts.",
        "A star stands for exactly one part. `*.shop.example` covers www.shop.example, but neither shop.example itself nor a.b.shop.example. That is why most certificates list both the plain name and the one with a star.",
      ],
    },
    {
      heading: "The chain, and why it works on your computer only",
      paragraphs: [
        "Your certificate is signed by an intermediate, and that one by a root your device already trusts. The server has to send its own certificate and the intermediate, in this order.",
        "If the intermediate is missing, desktop browsers often find it by themselves, while phones, apps and scripts fail. Most providers offer a file called fullchain, which has everything in the right order. This page compares the names and key numbers in the certificates. It doesn't check the signatures, whether your device trusts the root, or whether a certificate was withdrawn.",
      ],
    },
    {
      heading: "Certificates last for less and less time",
      paragraphs: [
        "Public certificates issued since March 2026 are valid for at most 200 days. The limit falls to 100 days in March 2027 and to 47 days in March 2029, so renewing by hand no longer makes sense. Let a program such as Certbot do it, and check that the web server loads the new file.",
        "A certificate is public, so there is no harm in showing it. The private key is another matter. It isn't needed here, and nobody who helps you with a certificate needs it. To create a new one, use the [Key Pair Generator](/tools/key-pair-generator).",
      ],
    },
  ],
  useCases: [
    "Finding out when a certificate expires.",
    "Checking a new certificate before installing it.",
    "Reading a CSR before sending it to the authority.",
    "Finding a missing or misplaced intermediate certificate.",
  ],
  faq: [
    {
      question: "How do I see when an SSL certificate expires?",
      answer:
        "Paste it here. The date and the number of days left stand at the top. This is the date in the file, so make sure your server really uses that file.",
    },
    {
      question: "Can I decode a CSR?",
      answer:
        "Yes. Paste the text that starts with BEGIN CERTIFICATE REQUEST and check the names and the key before you order.",
    },
    {
      question: "Can I check a website by its address?",
      answer:
        "No. The page has no connection to other servers. In the browser, click the icon beside the address to export the certificate, or use openssl s_client.",
    },
    {
      question: "What is the difference between PEM, CRT, CER and DER?",
      answer:
        "PEM is text and DER is binary. The endings .crt and .cer are used for both. You can open either kind here.",
    },
    {
      question: "Is it safe to paste a certificate?",
      answer:
        "Yes. Every visitor of your website receives it anyway. Don't paste the private key anywhere.",
    },
  ],
});
