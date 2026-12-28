import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open Search Console, choose Performance and then Search results.",
    "Set the time span. Turn on all four figures, including the average position.",
    "Click Export, choose CSV and open the ZIP file here as it is.",
    "Start with Close to the top, then look at Seen, not clicked.",
    "Save a list as CSV and work through it from the top.",
  ],
  sections: [
    {
      heading: "What the four lists tell you",
      paragraphs: [
        "Search Console shows a thousand rows and leaves the thinking to you. This page sorts them by what you can do about them.",
      ],
      table: {
        caption: "Lists and what to do with them",
        head: ["List", "What is in it", "First step"],
        rows: [
          [
            "Close to the top",
            "Position 4 to 20, seen often",
            "Improve the page, link to it from others",
          ],
          [
            "Seen, not clicked",
            "On the first page, but rarely chosen",
            "Rewrite title and description",
          ],
          [
            "Questions",
            "How, what, why, kaise, kya",
            "Answer in a short paragraph",
          ],
          [
            "Changes",
            "Clicks against an earlier period",
            "See whether position or demand fell",
          ],
        ],
      },
    },
    {
      heading: "Why your own figures are the yardstick",
      paragraphs: [
        "Many guides give a table with the click rate that each position should have. Such tables are averages over unrelated sites. A search with a map, ads or a quick answer above the results gets fewer clicks whatever you do.",
        "This page compares each row with your other rows at a similar position, and takes the middle value. A row is listed when it gets less than half of that. It needs at least five neighbours for a fair comparison, so small files may show nothing.",
      ],
    },
    {
      heading: "Reading the figures correctly",
      paragraphs: [
        "The average position is the place of your topmost result, averaged over all searches where you appeared. A page can stand at 3 in Pune and at 30 in Delhi, and the report says 16. The country and device filters in Search Console help to see behind such an average.",
        "Google exports at most 1,000 rows and leaves out very rare searches to protect the people who typed them. The rows therefore never add up to the total of the site. If your export contains the daily figures, this page shows the real total and how much of it the list explains.",
      ],
    },
    {
      heading: "Brand and other searches",
      paragraphs: [
        "Someone who types your name already knows you. Enter your brand to see how many clicks come from such searches and how many from people who were looking for a solution. The second number shows whether your content brings in new visitors.",
        "When you have chosen a search to work on, test a new title in the [Google Snippet Preview](/tools/google-snippet-preview), and give Google a few weeks before you compare again. Choose Compare in Search Console, export once more, and the Changes list appears.",
      ],
    },
  ],
  useCases: [
    "Shop owners who have Search Console but no time to study it.",
    "Bloggers deciding which old article to improve next.",
    "Agencies preparing a monthly report for a client.",
    "Writers looking for questions their readers really ask.",
  ],
  faq: [
    {
      question: "Do I have to connect my Google account?",
      answer:
        "No. You export the file yourself and open it here. It is read in your browser, so neither we nor anybody else sees your figures.",
    },
    {
      question: "Which file do I need?",
      answer:
        "The ZIP file from the CSV export is easiest, because it holds searches, pages and days together. The Excel export and single CSV files work too.",
    },
    {
      question: "Does it work with an export in another language?",
      answer:
        "Yes, as long as clicks, impressions, click rate and position are all switched on. The columns are then recognised by their order. Questions are found in English and Hindi only.",
    },
    {
      question: "Why can't I see which page belongs to a search?",
      answer:
        "Google exports searches and pages as separate tables without a link between them. In Search Console, click a search first and then open the Pages tab to see its pages.",
    },
    {
      question: "How many impressions are enough to act on?",
      answer:
        "It depends on the size of your site. With only a few impressions, one click changes everything. The page suggests a limit from your own file, and you can change it.",
    },
  ],
});
