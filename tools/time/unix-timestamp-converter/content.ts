import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a timestamp, or press Use now for the current one. Its unit is worked out from the number of digits.",
    "Choose a time zone. Yours is selected to begin with.",
    "Copy the date, the ISO 8601 form or the timestamp in another unit.",
    "To go the other way, enter a date and time under Date to timestamp.",
  ],
  sections: [
    {
      heading: "What Unix time is",
      paragraphs: [
        "Unix time, also called epoch time, counts the seconds since midnight UTC on 1 January 1970. Computers like it because it is a single number with no time zone, no month names and no question about which part is the day. The timestamp is the same everywhere in the world at a given moment; only the way it is displayed depends on where you are.",
        "Dates before 1970 are negative numbers. Leap seconds aren't counted, so every day has exactly 86,400 seconds.",
      ],
    },
    {
      heading: "Seconds, milliseconds or longer?",
      paragraphs: [
        "Different systems count in different units, and mixing them up is the most common mistake. If a date comes out in January 1970, milliseconds were expected and seconds were given. If it lands tens of thousands of years from now, it was the other way round. The number of digits tells them apart for present-day dates, and you can set the unit yourself for unusual values.",
      ],
      table: {
        caption: "The moment 14 November 2023, 22:13:20 UTC in each unit",
        head: ["Unit", "Digits", "Example", "Used by"],
        rows: [
          ["Seconds", "10", "`1700000000`", "Unix, PHP, Python, JWT"],
          ["Milliseconds", "13", "`1700000000000`", "JavaScript, Java"],
          ["Microseconds", "16", "`1700000000000000`", "PostgreSQL, BigQuery"],
          ["Nanoseconds", "19", "`1700000000000000000`", "Go, InfluxDB"],
        ],
      },
    },
    {
      heading: "Getting the current timestamp in code",
      paragraphs: [
        "Most languages have one short call for it. These all return whole seconds.",
      ],
      table: {
        caption: "Current Unix time in seconds",
        head: ["Language", "Code"],
        rows: [
          ["JavaScript", "`Math.floor(Date.now() / 1000)`"],
          ["Python", "`int(time.time())`"],
          ["PHP", "`time()`"],
          ["Java", "`Instant.now().getEpochSecond()`"],
          ["C#", "`DateTimeOffset.UtcNow.ToUnixTimeSeconds()`"],
          ["Go", "`time.Now().Unix()`"],
          ["Bash", "`date +%s`"],
          ["MySQL", "`UNIX_TIMESTAMP()`"],
          ["PostgreSQL", "`floor(extract(epoch from now()))`"],
          ["Excel, value in A1 to date", "`=A1/86400+DATE(1970,1,1)`"],
        ],
      },
    },
    {
      heading: "Time zones and clock changes",
      paragraphs: [
        "Going from a date to a timestamp needs a time zone, because 9:00 in Mumbai and 9:00 in London are different moments. Where clocks change for summer, one hour a year doesn't exist and another happens twice. If you enter such a time, the tool says so and tells you which moment it chose.",
        "When you store dates, keep the timestamp or an ISO 8601 string with its offset, such as `2026-01-31T16:00:00+05:30`. For future events such as meetings, also store the zone name, since governments change their clock rules from time to time.",
      ],
    },
    {
      heading: "The year 2038 problem",
      paragraphs: [
        "Older systems keep the time in a signed 32-bit number, whose largest value is 2147483647. That second is reached on 19 January 2038 at 03:14:07 UTC, after which the number wraps round to 1901. Current operating systems use 64 bits, but old devices, file formats and database columns can still be affected. MySQL's `TIMESTAMP` type, for example, ends there, while `DATETIME` doesn't.",
      ],
    },
  ],
  useCases: [
    "Developers reading dates in API responses, logs and database rows.",
    "Checking when a token expires from its `exp` value.",
    "Analysts turning an export with epoch times into readable dates.",
    "Support teams comparing a customer's local time with a server log in UTC.",
  ],
  faq: [
    {
      question: "How do I convert a Unix timestamp to a date?",
      answer:
        "Paste the number into the first box. The date appears in your own time zone and in UTC. Choose another zone in the menu if you need it.",
    },
    {
      question: "How do I know if a timestamp is in seconds or milliseconds?",
      answer:
        "Count the digits. For dates around now, 10 digits means seconds and 13 means milliseconds. The converter does this for you and says which unit it used.",
    },
    {
      question: "Is Unix time always UTC?",
      answer:
        "Yes. It counts from a fixed moment in UTC, so it has no time zone of its own. A zone only comes in when you turn it into a date for people to read.",
    },
    {
      question: "What does the timestamp 0 mean?",
      answer:
        "Midnight UTC on 1 January 1970. When an app shows that date, or the evening of 31 December 1969 in the Americas, it usually means the real date was missing.",
    },
  ],
});
