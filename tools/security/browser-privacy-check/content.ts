import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open the page. Your browser is read straight away, on your device.",
    "Go through the list to see what every website gets without asking you.",
    "Note the fingerprint code at the top.",
    "Open the page in a private window or another browser and compare the codes.",
  ],
  sections: [
    {
      heading: "Known without a name",
      paragraphs: [
        "A website doesn't need your name or a cookie to know you again. Your browser tells it the size of your screen, your languages, your time zone, the graphics chip and much more, all without asking. Each value alone fits millions of people. Together they can fit only a few, or only you. This is called a fingerprint.",
        "Advertising networks use it to follow people who delete their cookies. Banks and shops use the same technique to notice when a stranger logs in to your account, so it isn't only bad.",
      ],
    },
    {
      heading: "Try it with a private window",
      paragraphs: [
        "The code at the top is made from the values that stay the same between visits. Many people expect a private or incognito window to hide them. Compare the codes and see for yourself. Such a window forgets your history and cookies when you close it, but in many browsers the fingerprint stays the same.",
        "Some browsers defend themselves: they give rounded or slightly wrong answers, and different ones in each session. Then the code changes, and that is a good sign.",
      ],
    },
    {
      heading: "What helps and what doesn't",
      paragraphs: [
        "Changing single settings can even make you easier to spot, because you become the one with the odd settings. It works better to use a browser that makes its users look alike.",
      ],
      table: {
        caption: "Protection against fingerprints",
        head: ["Measure", "Effect"],
        rows: [
          [
            "Private window",
            "Removes cookies afterwards, hardly changes the fingerprint",
          ],
          [
            "VPN",
            "Hides your internet address, but not your browser or time zone",
          ],
          [
            "Deleting cookies",
            "Good against simple tracking, not against a fingerprint",
          ],
          [
            "Browser with fingerprint protection",
            "Gives false or uniform answers",
          ],
          ["Few extensions and fonts", "Fewer details that only you have"],
        ],
      },
    },
    {
      heading: "What isn't in the list",
      paragraphs: [
        "Every site also sees your internet address (IP). It shows your provider and roughly your region. It isn't listed here because a page can't read it by itself: a server would have to send it back.",
        "Your exact location, camera, microphone and contacts are protected better. A site can use them only after the browser has asked you and you have agreed. Check in the browser settings now and then which sites you once allowed.",
      ],
    },
  ],
  useCases: [
    "Checking whether a private window really hides you.",
    "Comparing how much different browsers give away.",
    "Seeing whether a privacy extension or setting has any effect.",
    "Explaining online tracking in class with a real example.",
  ],
  faq: [
    {
      question: "Does this page store my fingerprint?",
      answer:
        "No. The values are read and turned into a code in your browser, and then only shown to you. Nothing is sent, and nothing is left when you close the page.",
    },
    {
      question: "How rare is my fingerprint?",
      answer:
        "This page can't tell you. For that it would have to collect the fingerprints of all its visitors and compare them, which is exactly what it doesn't want to do.",
    },
    {
      question: "Why did my code change?",
      answer:
        "Updates of the browser, a second screen, a new font or another zoom level change it. If it changes with every visit, your browser is protecting you.",
    },
    {
      question: "Can a website see my name, files or history?",
      answer:
        "No. A site can't read your files, your other tabs or your history. It learns your name only if you type it in or log in.",
    },
    {
      question: "Why does it show the wrong system version?",
      answer:
        "Several browsers report a fixed, older number for the system, so that this detail is less useful for tracking. The page shows what websites get to see.",
    },
  ],
});
