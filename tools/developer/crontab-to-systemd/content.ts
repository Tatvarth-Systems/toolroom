import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste one line from your crontab, or the whole file.",
    "Give the job a name. It becomes the name of the files.",
    "Choose whether it belongs to the whole computer or only to you.",
    "Save the two files and run the commands at the bottom.",
  ],
  sections: [
    {
      heading: "Why change from cron to a timer",
      paragraphs: [
        "Cron has worked for decades, and for a simple job there is no need to replace it. A systemd timer helps when something goes wrong. The output of every run is kept in the log, a failed run is easy to find, and a job never starts a second time while the first is still running.",
        "A timer can also catch up. If the computer was off at three in the morning, the job runs when it starts again. This is what `Persistent=true` does.",
      ],
    },
    {
      heading: "Two files instead of one line",
      paragraphs: [
        "The service file says what is run and the timer file says when. They share a name, and only the timer is enabled. You can start the service by hand at any time to test it, with `systemctl start backup.service`, and read its output with `journalctl -u backup.service`.",
      ],
      table: {
        caption: "Cron schedules as OnCalendar values",
        head: ["Cron", "OnCalendar", "Meaning"],
        rows: [
          ["`*/15 * * * *`", "`*-*-* *:00/15:00`", "Every 15 minutes"],
          ["`0 3 * * *`", "`*-*-* 03:00:00`", "Every day at 3:00"],
          ["`0 9 * * 1-5`", "`Mon..Fri *-*-* 09:00:00`", "Weekdays at 9:00"],
          ["`0 0 1 * *`", "`*-*-01 00:00:00`", "First day of the month"],
          [
            "`30 2 1 */3 *`",
            "`*-01/3-01 02:30:00`",
            "First day of each quarter",
          ],
        ],
      },
    },
    {
      heading: "Differences that are taken care of",
      paragraphs: [
        "When a cron line names both a day of the month and a weekday, cron runs on either one. A timer runs only when both fit. The page writes two lines in that case, so the result stays the same.",
        "Timers may start up to a minute late to save power. `AccuracySec=1s` switches that off. In commands, systemd gives `%` and `$` a meaning of their own, so they are doubled, and commands with pipes or `&&` are run by a shell.",
      ],
    },
    {
      heading: "What to check afterwards",
      paragraphs: [
        "Cron starts your job in your home folder and with very few settings. A script that relies on others, such as a longer PATH, needs them in the service file too. Use full paths in scripts and the question doesn't arise.",
        "Remove the old line from the crontab once the timer works, or the job runs twice. `systemctl list-timers` shows when each timer runs next, and `systemd-analyze calendar` explains any schedule. To see the next runs of the original line, use the [Cron Expression Parser](/tools/cron-expression-parser).",
      ],
    },
  ],
  useCases: [
    "Moving a backup to a timer that catches up.",
    "Setting up a server that has no cron installed.",
    "Finding out why a nightly job fails, with a proper log.",
    "Learning how OnCalendar values are written.",
  ],
  faq: [
    {
      question: "How do I convert a cron job to a systemd timer?",
      answer:
        "Paste the line here. Save both files in /etc/systemd/system and run the commands shown at the bottom.",
    },
    {
      question: "What is OnCalendar?",
      answer:
        "The line in a timer file that says when it runs. It reads like a date: weekday, year, month, day and time, with * for any value.",
    },
    {
      question: "Do I enable the service or the timer?",
      answer:
        "Only the timer. It starts the service when it is time. If you enable both, the job may also run at every start of the computer.",
    },
    {
      question: "Where do I see the output of the job?",
      answer:
        "With journalctl -u and the name of the service. For timers that belong only to you, add --user.",
    },
    {
      question: "What happens to @reboot?",
      answer:
        "It becomes a timer that runs one minute after the start. If your job needs the network or a database, a service that waits for it is the better choice.",
    },
  ],
});
