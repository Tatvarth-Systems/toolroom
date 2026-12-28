import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open the page you want to check and press Ctrl+U, or Cmd+Option+U on a Mac.",
    "Copy the whole source and paste it here, or open a saved HTML file.",
    "Add the phrase people should find the page with, and the address of the page.",
    "Work through the red marks first, then decide which advice fits your page.",
  ],
  sections: [
    {
      heading: "What gets checked",
      paragraphs: [
        "The checker reads the source the way a search engine first receives it, and looks at the parts you control yourself. There is no score. A number out of 100 looks precise, but nobody outside a search engine knows the weights, and a page with a perfect score can still be useless.",
      ],
      table: {
        caption: "Checks and why they matter",
        head: ["Part", "What can go wrong"],
        rows: [
          ["Robots tag", "A forgotten noindex keeps the page out of search"],
          ["Title and description", "Missing, or present twice"],
          ["Canonical link", "Missing, several, or not a full address"],
          ["Headings", "No main heading, or levels that are skipped"],
          ["Pictures", "No alt text for people who can't see them"],
          ["Links", 'No words, or only "click here"'],
          ["Structured data", "Broken JSON that search engines ignore"],
        ],
      },
    },
    {
      heading: "Start with what can hide a page",
      paragraphs: [
        "One line can undo all other work: `noindex` in the robots tag. It is useful on a test site and often survives the move to the live one. The checker puts it at the top. Next comes the canonical link. If it points to another page, you are asking Google to show that one instead.",
        "A page can also be blocked before it is read at all. That happens in the robots.txt file, which you can try out with the [Robots.txt Generator and Tester](/tools/robots-txt-generator).",
      ],
    },
    {
      heading: "Using a search phrase sensibly",
      paragraphs: [
        "Type a phrase and you see whether it appears in the title, the main heading, the description, the first 100 words and the address. These are the places where a reader decides whether the page is the right one.",
        "There is no ideal keyword density. Search engines understand variations and related words, and repeating a phrase makes a text worse. If yours is missing from the title, that is worth a thought. If it stands in the text thirty times, take some out.",
      ],
    },
    {
      heading: "When the source looks almost empty",
      paragraphs: [
        "Some sites send a bare page and let scripts fill it in. Ctrl+U shows that first version, so the checker finds few words and says so. Google can run scripts, though it may take longer to do it. Many other crawlers can't, and neither can most apps that show link previews.",
        "To check the finished page, open the developer tools, right-click the `html` line in the Elements panel, copy the outer HTML and paste that. Comparing both versions shows what depends on scripts.",
      ],
    },
  ],
  useCases: [
    "Writers checking a draft before it goes live.",
    "Site owners who wonder why a page isn't on Google.",
    "Developers looking for a noindex left over from testing.",
    "Agencies preparing a first look at a client's page.",
    "Anyone checking alt texts and headings for accessibility.",
  ],
  faq: [
    {
      question: "Why can't I just enter the address?",
      answer:
        "Your browser doesn't let one site read another. Pasting the source gets around that without a server, and it works for drafts, intranets and pages behind a login.",
    },
    {
      question: "What is a good SEO score?",
      answer:
        "No search engine publishes one, so this page doesn't invent it. Fix what is broken, answer the visitor's question well and compare your page with those that already rank.",
    },
    {
      question: "Do I need exactly one h1?",
      answer:
        "Google copes with none or several. One clear main heading still helps readers, and people who use a screen reader find their way by headings.",
    },
    {
      question: "Should every picture have alt text?",
      answer:
        "Every picture that carries information should. For decoration, write an empty alt attribute, so that screen readers skip it. The checker only reports pictures without the attribute.",
    },
    {
      question: "Is the source I paste uploaded?",
      answer:
        "No. It is read in your browser. Scripts in it don't run and pictures aren't loaded, so you can check unpublished pages safely.",
    },
  ],
});
