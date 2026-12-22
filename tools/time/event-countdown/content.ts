import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Name the event and set its date and time.",
    "If it happens somewhere else, choose the time zone of that place.",
    "Watch the days, hours, minutes and seconds run down.",
    "Copy the link to keep the countdown or to share it.",
  ],
  sections: [
    {
      heading: "The link is the countdown",
      paragraphs: [
        "There is no account and no list of events on a server. The name, date, time and zone are written into the link itself, after a # sign. Browsers don't send that part when they ask a website for a page. Whoever has the link can read the event, though, so leave out anything private.",
        "To keep a countdown, bookmark the link. To change it, edit the event and copy a new one.",
      ],
    },
    {
      heading: "One moment, many clocks",
      paragraphs: [
        "A launch at 9:00 am in New York is one moment for the whole world. Set the zone to New York, and each person who opens the link sees the same time left and the start on their own clock. In India that is 7:30 pm in winter.",
        "Some events work the other way. Midnight on New Year's Eve comes to each country in turn. The page opens with New Year in your own time zone, so for that kind of event everyone should set their own.",
      ],
    },
    {
      heading: "Days, or sleeps?",
      paragraphs: [
        "The countdown measures full days of 24 hours. At 6:00 pm on Monday, an exam at 9:00 am on Thursday is 2 days and 15 hours away. On a calendar you would say three days, and a child would say three sleeps. For whole calendar days, or to count weeks and months, use the [date difference calculator](/tools/date-difference-calculator).",
      ],
      table: {
        caption: "From 6:00 pm on Monday",
        head: ["Event", "Countdown", "Calendar days"],
        rows: [
          ["Tuesday, 9:00 am", "0 days 15 hours", "1"],
          ["Thursday, 9:00 am", "2 days 15 hours", "3"],
          ["Next Monday, 6:00 pm", "7 days 0 hours", "7"],
        ],
      },
    },
    {
      heading: "Making a countdown useful",
      paragraphs: [
        "For an exam, count down to a date a week earlier, when the last chapter should be finished. For a wedding or a trip, use a second countdown for the first thing that must be paid. The big day itself can look far away until it suddenly isn't.",
        "The page has no alarm. If you need a sound at the end of a short wait, use the [countdown timer](/tools/countdown-timer).",
      ],
    },
    {
      heading: "After the day",
      paragraphs: [
        "When the moment has passed, the page counts up and shows how long ago it was. That suits anniversaries, or a habit you want to keep: set the day you gave something up and watch the days add up.",
      ],
    },
  ],
  useCases: [
    "Counting the days to an exam or results.",
    "Sharing a wedding or a birthday countdown with family.",
    "Putting a launch or a sale countdown in a team chat.",
    "Tracking the days since you began a habit.",
  ],
  faq: [
    {
      question: "How many days until New Year?",
      answer: "The page opens with exactly that, for your own time zone.",
    },
    {
      question: "Will the countdown stop if I close the page?",
      answer:
        "It works from the date, so it is always right when you open the link again.",
    },
    {
      question: "Is my event stored anywhere?",
      answer:
        "No. It is only in the link you copy. Without the link it is gone when you close the page.",
    },
    {
      question: "Can I put it on my website?",
      answer: "Not as a widget. Link to it instead.",
    },
    {
      question: "Does it allow for daylight saving?",
      answer:
        "Yes. The time is read on the clock of the zone you choose, on that date.",
    },
  ],
});
