import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter hours, minutes and seconds, or tap a quick length such as 5 min.",
    "Press Start. Space also starts and pauses.",
    "Add a minute at any time, even after the timer has ended.",
    "Use the corner button to fill the screen.",
    "Stop the alarm when it rings.",
  ],
  sections: [
    {
      heading: "On time in a background tab",
      paragraphs: [
        "Browsers slow down pages you aren't looking at, sometimes to one update a minute, and simple online timers ring late because of it. This one works from the moment it should end, not by counting seconds. The alarm is handed to the browser's sound system as soon as you start, so it rings on time while you work in another tab.",
        "The time left is also shown in the tab's title, so you can glance at it without switching.",
      ],
    },
    {
      heading: "What can stop the alarm",
      paragraphs: [
        "The page has to stay open. If the computer goes to sleep, or a phone locks its screen and pauses the browser, the sound can't play until the device wakes. While the timer runs, the page asks the device to keep the screen on, and most recent browsers agree as long as the tab is visible.",
        "Check the volume and silent mode before you rely on it. For medicine, or anything where a missed alarm could do harm, use the clock app on your phone.",
      ],
    },
    {
      heading: "For a class or a talk",
      paragraphs: [
        "The full-screen view can be read from the back of a room. Turn the sound off for exams, so that only the colour of the digits changes at the end. Speakers often set the timer two minutes short of the slot, to leave time for a question.",
      ],
      table: {
        caption: "Handy lengths",
        head: ["Use", "Time"],
        rows: [
          ["Tea", "3 to 5 minutes"],
          ["Soft-boiled egg", "6 minutes"],
          ["Hard-boiled egg", "10 to 12 minutes"],
          ["Short class task", "5 to 10 minutes"],
          ["Power nap", "20 minutes"],
          ["Focus session", "25 minutes"],
        ],
      },
    },
    {
      heading: "Longer waits",
      paragraphs: [
        "You can set up to 99 hours, but a timer isn't the best tool for that, since the page must stay open the whole time. For a date such as an exam or a launch, the [event countdown](/tools/event-countdown) works from the calendar, and you can close it and come back. For work in rounds with breaks, try the [Pomodoro timer](/tools/pomodoro-timer).",
      ],
    },
  ],
  useCases: [
    "Timing a test or an activity in class.",
    "Cooking without touching your phone.",
    "Keeping a talk within its slot.",
    "Limiting a break or time on social media.",
  ],
  faq: [
    {
      question: "Will the alarm ring if I switch tabs?",
      answer:
        "Yes, as long as the browser stays open and the device stays awake.",
    },
    {
      question: "How long does the alarm ring?",
      answer: "About 30 seconds, or until you stop it.",
    },
    {
      question: "Why can't I see the full-screen button on my iPhone?",
      answer:
        "iPhones don't let web pages do this. Turning the phone sideways gives larger digits.",
    },
    {
      question: "Can I run two timers at once?",
      answer:
        "Yes, open the page in a second tab. Each tab's title shows its own time.",
    },
    {
      question: "Does it work offline?",
      answer: "Once the page has loaded, the timer needs no connection.",
    },
  ],
});
