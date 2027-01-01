import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a cron expression, or press one of the examples.",
    "Read the sentence under it. Each field is also explained on its own.",
    "Choose the time zone your server uses to see the next ten runs.",
    "To start from scratch, choose how often the job should run under Build a schedule and press Use this schedule.",
  ],
  sections: [
    {
      heading: "How to read a cron expression",
      paragraphs: [
        "A cron line has five fields, separated by spaces. The job runs whenever the clock matches all of them, with one exception for the two day fields that is explained below. `30 9 * * 1-5` means 09:30, on any day of the month, in any month, from Monday to Friday.",
      ],
      table: {
        caption: "The five fields of cron",
        head: ["Position", "Field", "Values"],
        rows: [
          ["1", "Minute", "0 to 59"],
          ["2", "Hour", "0 to 23"],
          ["3", "Day of the month", "1 to 31"],
          ["4", "Month", "1 to 12 or JAN to DEC"],
          ["5", "Day of the week", "0 to 7 or SUN to SAT; 0 and 7 are Sunday"],
        ],
      },
    },
    {
      heading: "Schedules people look for",
      paragraphs: [
        "Four signs cover nearly everything: `*` for every value, a comma for a list, a hyphen for a range and a slash for a step.",
      ],
      table: {
        caption: "Common cron schedules",
        head: ["Expression", "When it runs"],
        rows: [
          ["`*/5 * * * *`", "Every 5 minutes"],
          ["`0 * * * *`", "Every hour, on the hour"],
          ["`0 */6 * * *`", "At 00:00, 06:00, 12:00 and 18:00"],
          ["`0 0 * * *`", "Every day at midnight"],
          ["`0 9 * * 1-5`", "Monday to Friday at 09:00"],
          ["`0 0 1 * *`", "The 1st of every month"],
          ["`0 0 1 1 *`", "Every year on 1 January"],
        ],
      },
    },
    {
      heading: "The trap with two day fields",
      paragraphs: [
        "`0 0 13 * 5` looks like Friday the 13th. It isn't. When both the day of the month and the day of the week are set, cron runs when either of them matches, so this job runs on every 13th and also on every Friday.",
        "It changes again when one of the fields starts with a star. In `0 0 */2 * 1`, standard Linux cron needs both to match. This page warns you about both cases. To run a job only on Friday the 13th, schedule it for the 13th and check the weekday in the script.",
      ],
    },
    {
      heading: "Steps start again every hour",
      paragraphs: [
        "`*/7` in the minute field doesn't mean every seven minutes without end. It matches 0, 7, 14 and so on up to 56, then starts again at 0, only four minutes later. Steps that divide 60 evenly, such as 5, 10, 15, 20 and 30, have equal gaps. For the same reason `*/90` doesn't run every 90 minutes: it runs once an hour.",
      ],
    },
    {
      heading: "Time zones and clock changes",
      paragraphs: [
        "Cron uses the clock of the machine or service it runs on, and that is often UTC. A job set for 9 runs at 14:30 in India if the server is on UTC. Pick the server's zone above, and compare with the UTC time shown on the right of each run.",
        "In countries that change their clocks, a time at night, often between 1 and 4, may not exist on one day of the year and may come twice on another. Runs that fall in the missing hour are marked, because schedulers treat them differently. Keep important jobs out of those hours, or run them in UTC. To convert a single moment, use the [Unix Timestamp Converter](/tools/unix-timestamp-converter).",
      ],
    },
  ],
  useCases: [
    "Checking a crontab line before saving it on a server.",
    "Writing a schedule for GitHub Actions or a Kubernetes CronJob.",
    "Finding out why a backup ran on the wrong day.",
    "Explaining to a colleague when a report goes out.",
  ],
  faq: [
    {
      question: "What does */5 * * * * mean?",
      answer:
        "The job runs every five minutes, all day, every day: at 0, 5, 10 minutes past each hour and so on.",
    },
    {
      question: "How do I run a cron job every day at midnight?",
      answer:
        "Use 0 0 * * *. Midnight is in the server's time zone, so check whether that is UTC.",
    },
    {
      question: "Can cron run every 30 seconds?",
      answer:
        "Ordinary cron can't, because its smallest unit is a minute. Some schedulers accept a sixth field at the front for seconds. This page reads six fields that way.",
    },
    {
      question: "How do I run a job on the last day of the month?",
      answer:
        "Some schedulers accept L in the day field, and this page understands it. Linux cron doesn't. There, run the job on days 28 to 31 and let the script stop unless tomorrow is the 1st.",
    },
    {
      question: "Is 0 or 7 Sunday in cron?",
      answer:
        "Both, in most versions. Quartz is different and counts Sunday as 1. Names such as SUN and MON avoid the question.",
    },
    {
      question: "Does this page run my job?",
      answer:
        "No. It only explains the schedule and works out the dates. The command itself isn't needed, so leave it out.",
    },
  ],
});
