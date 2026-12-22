import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start with the ready-made policy, or paste the one your website sends.",
    "Read the check. Red points should be repaired first.",
    "Allow the services you use, and change the sources of any rule.",
    "Choose where the policy goes, such as nginx or Next.js, and copy the result.",
    "Leave Only report, don't block yet ticked until nothing important is reported any more.",
  ],
  sections: [
    {
      heading: "What a policy protects against",
      paragraphs: [
        "If an attacker manages to put a script into one of your pages, through a comment or a hacked plug-in, it can read what your visitors type. A Content Security Policy is a header that tells the browser which sources you trust. The browser blocks the rest, which stops many such scripts.",
        "It is a second line of defence. It doesn't replace careful handling of user input, but it limits the damage when something slips through.",
      ],
    },
    {
      heading: "The rules that matter most",
      paragraphs: [
        "A policy is a list of rules, separated by semicolons. When a kind of content has no rule of its own, `default-src` applies. The last three below have no such fallback, so they are easy to forget.",
      ],
      table: {
        caption: "Important CSP directives",
        head: ["Directive", "Controls", "Good start"],
        rows: [
          ["`script-src`", "JavaScript", "`'self'`, better with a nonce"],
          [
            "`connect-src`",
            "Requests made by scripts",
            "`'self'` and your API",
          ],
          ["`object-src`", "Old plug-ins", "`'none'`"],
          ["`base-uri`", "The base tag", "`'self'`"],
          ["`form-action`", "Where forms are sent", "`'self'`"],
          ["`frame-ancestors`", "Who may embed your page", "`'self'`"],
        ],
      },
    },
    {
      heading: "Why 'unsafe-inline' is a problem",
      paragraphs: [
        "Many websites have small scripts directly in the HTML, and the easy way to keep them working is `'unsafe-inline'`. But the browser can't tell your inline script from an attacker's, so this one word gives away most of the protection.",
        "The better way is a nonce: a random value, new for every page view, that is written into the header and into each of your script tags. For a script that never changes, a hash works as well. For styles, `'unsafe-inline'` is a smaller risk, and many websites accept it.",
      ],
    },
    {
      heading: "Introducing a policy without breaking your site",
      paragraphs: [
        "Send the policy in report-only mode first. Nothing is blocked, but the console of your browser lists what would have been. Click through the important pages, including payment and login, and add what is missing. Then untick the option and send the real header.",
        "The buttons for services add the sources those services need for ordinary use. They change from time to time, so check the console and the service's own documentation as well. The [HTML, CSS and JS Playground](/tools/html-css-js-playground) shows a policy at work: it blocks everything from other websites.",
      ],
    },
  ],
  useCases: [
    "Adding a first policy to a website.",
    "Checking why a font, video or payment form is blocked.",
    "Preparing for a security audit.",
    "Moving a policy from nginx to a framework or to Cloudflare.",
  ],
  faq: [
    {
      question: "What is a good Content Security Policy to start with?",
      answer:
        "Allow only your own website, switch off plug-ins and set base-uri, form-action and frame-ancestors. The Start for a website button writes that, and also allows inline styles and data images, which most sites need.",
    },
    {
      question: "How do I add a CSP header in nginx?",
      answer:
        "Choose nginx and copy the add_header line into the server block. If a location block has its own add_header lines, repeat it there.",
    },
    {
      question: "Can I set a CSP with a meta tag?",
      answer:
        "Yes, for most rules. frame-ancestors, sandbox, reporting and the report-only mode work only as a header, and the page leaves them out for you.",
    },
    {
      question: "Why is my script blocked although I added its website?",
      answer:
        "Check that the source is in script-src and that its address matches exactly. The script may also load a second file from another address, which the browser console names.",
    },
    {
      question: "Does a page without problems here mean my site is secure?",
      answer:
        "No. The check finds known weak points in the policy itself. It can't see your website or test whether the policy fits it.",
    },
  ],
});
