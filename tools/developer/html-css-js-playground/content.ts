import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type HTML and CSS in the first two boxes. The preview follows as you type.",
    "Write JavaScript in the third box and press Run, or Ctrl + Enter (⌘ + Enter on a Mac).",
    "Look at the console for your own messages, and for errors with their line number.",
    "Press Download page to save everything as one HTML file.",
  ],
  sections: [
    {
      heading: "What it is good for",
      paragraphs: [
        "Some questions are faster to try than to look up. Does this grid wrap the way I think? What does this date function return? Paste a few lines, look at the result and close the tab. There is nothing to set up first.",
        "It is also a quick way to look at HTML that somebody sent you, such as an email template or an embed code. When the markup arrives on one line, tidy it with the [HTML Formatter](/tools/html-formatter) first.",
      ],
    },
    {
      heading: "Why JavaScript waits for Run",
      paragraphs: [
        "HTML and CSS can't do harm while they are half written, so they update by themselves. A script can: a loop without its end condition would hang the page while you are still typing it. That is why changes in the JavaScript box wait for Run. A script tag or an event handler that you write in the HTML box starts by itself, so keep scripts out of there.",
        "If a script does get stuck, the whole tab may stop responding. Close it and open the page again.",
      ],
    },
    {
      heading: "What the preview can and can't do",
      paragraphs: [
        "Your code runs in a sandboxed frame, cut off from this website and from everything else in your browser. That makes it safe to try a snippet you found somewhere. It also sets a few limits.",
      ],
      table: {
        caption: "Limits of the preview",
        head: ["Works", "Doesn't work"],
        rows: [
          [
            "Inline scripts and styles",
            "Libraries, fonts and images from other websites",
          ],
          ["Events, forms and animations", "Sending requests with `fetch`"],
          ["Images written as a data URI", "Cookies and `localStorage`"],
          [
            "`console.log` and error messages",
            "Pop-ups; the text of `alert` goes to the console",
          ],
        ],
      },
    },
    {
      heading: "Using images and libraries anyway",
      paragraphs: [
        "A small image can be written into the HTML itself. Turn it into a data URI with the [Base64 Encoder](/tools/base64-encoder) and use it as the `src`. For a library from a CDN, add its script tag here, download the page and open the file: outside the sandbox it loads normally.",
        "The downloaded file contains only your code, with a short standard frame around it. You can open it in any browser, send it to someone or put it on a web server as it is.",
      ],
    },
  ],
  useCases: [
    "Trying a layout or animation before adding it to a project.",
    "Looking at HTML from an email or a tutorial.",
    "Learning HTML, CSS and JavaScript step by step.",
    "Making a small example that shows a bug.",
  ],
  faq: [
    {
      question: "How do I run HTML code online?",
      answer:
        "Paste it into the HTML box. The preview shows the page straight away. Styles and scripts inside the HTML work too.",
    },
    {
      question: "Is my code saved?",
      answer:
        "No. It isn't sent or stored anywhere, so it is gone when you close or reload the page. Press Download page to keep it.",
    },
    {
      question: "Can I use Bootstrap, Tailwind or jQuery?",
      answer:
        "Not in the preview, because it can't load files from other websites. The console tells you when something was blocked. The downloaded page can load them.",
    },
    {
      question: "Is it safe to run code I don't trust?",
      answer:
        "The frame keeps code away from this site, your cookies and your files, and it can't contact other websites. It can still use up your processor or hang the tab. Close the tab if that happens.",
    },
    {
      question: "Why does localStorage give an error?",
      answer:
        "The sandbox has no storage of its own, so browsers refuse access. Download the page and open it from a web server to test storage.",
    },
  ],
});
