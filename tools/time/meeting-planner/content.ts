import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Add the places people will join from. The first one sets the date.",
    "Choose the date, the length of the meeting and the usual working day.",
    "Read the suggested time at the top.",
    "Pick another row in the table if you prefer a different hour.",
    "Copy the times for the invite.",
  ],
  sections: [
    {
      heading: "How the suggestion is made",
      paragraphs: [
        "Every hour of the day is checked in each place. A meeting that fits fully in the working day costs nothing. One that starts up to two hours early or ends up to three hours late counts as awkward. Nights and weekends count four times as much. The hour with the lowest total wins, and when several are equal, the one in the middle is taken.",
        "India and London, both working 9 to 6, share the hours from 2:30 pm to 6:00 pm in India during winter. For a one-hour meeting the page suggests 4:00 pm in India, which is 10:30 am in London.",
      ],
    },
    {
      heading: "Three continents",
      paragraphs: [
        "Add New York and nobody can have all they want. On a Wednesday in January, the best compromise is 8:00 pm in India, 2:30 pm in London and 9:30 am in New York. Only one side stays late. An hour earlier, both India and New York would be outside their working day.",
      ],
      table: {
        caption: "One-hour meeting on 13 January 2027",
        head: ["India", "London", "New York", "Outside working hours"],
        rows: [
          ["4:00 pm", "10:30 am", "5:30 am", "New York, before dawn"],
          ["6:00 pm", "12:30 pm", "7:30 am", "India and New York"],
          ["8:00 pm", "2:30 pm", "9:30 am", "India"],
          ["10:00 pm", "4:30 pm", "11:30 am", "India, at night"],
        ],
      },
    },
    {
      heading: "Share the awkward hours",
      paragraphs: [
        "If one team always gets the late call, resentment grows. For a regular meeting, move the time every month or two so each side takes a turn. Another way is to hold two shorter meetings, each good for half the group, and share notes. Ask first if the meeting is needed at all, since a written update has no time zone.",
      ],
    },
    {
      heading: "Watch the clock changes",
      paragraphs: [
        "India doesn't change its clocks, but Europe and most of North America do, and not on the same day. A weekly call fixed at 8:00 pm in India will move by an hour in New York in March and again in November. Check the date of the next call here in those weeks.",
        "Also look at the weekday. Friday evening in California is already Saturday in India. The table marks any place that is on another day, and treats Saturday and Sunday as days off. In some countries the weekend is Friday and Saturday, so check those yourself.",
      ],
    },
  ],
  useCases: [
    "Setting up a call with clients in the US.",
    "Planning a weekly meeting for a remote team.",
    "Arranging an interview with someone abroad.",
    "Finding a time for a family video call.",
  ],
  faq: [
    {
      question:
        "What is the best time for a call between India and the US East Coast?",
      answer:
        "Usually 6:30 pm to 8:30 pm in India, which is 8:00 am to 10:00 am in New York in winter and an hour later there in summer.",
    },
    {
      question: "What about India and California?",
      answer:
        "There is no shared working hour. Around 8:30 am to 9:30 am in India is the evening before in California, and 9:30 pm in India is 8:00 am there in winter.",
    },
    {
      question: "Can each place have different working hours?",
      answer:
        "Not here. One working day is used for all. If a team works other hours, pick a row by hand.",
    },
    {
      question: "Why are only full hours listed?",
      answer:
        "They keep the table short. For a half-hour start, use the [time zone converter](/tools/time-zone-converter).",
    },
    {
      question: "Does it send invitations?",
      answer:
        "No. Copy the times and paste them into your calendar or a message.",
    },
  ],
});
