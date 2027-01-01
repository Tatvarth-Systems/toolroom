import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the type of ID. If you aren't sure, UUID v4 works everywhere.",
    "Set how many you need, up to 10,000.",
    "Choose hyphens and capitals for UUIDs, or a length for Nano IDs.",
    "Pick one per line, a JSON array or a quoted list for SQL, then copy or download.",
    "To look inside an ID you already have, paste it into the box at the bottom.",
  ],
  sections: [
    {
      heading: "Which type of ID should you use?",
      paragraphs: [
        "A UUID, which Microsoft calls a GUID, is a 128-bit number that anyone can create without asking a central server, with practically no chance of making the same one twice. That lets an app create a record's ID before it is saved, and lets two databases be merged without clashes.",
        "For a new database table, version 7 is usually the better choice. It starts with the time, so new rows are added at the end of the index instead of at random places, which keeps inserts fast as the table grows. Version 4 is entirely random and gives nothing away, so prefer it when an ID is public and the creation time should stay private.",
      ],
      table: {
        caption: "The four types compared",
        head: ["Type", "Length", "Sorts by time", "Random bits"],
        rows: [
          ["UUID v4", "36 characters", "No", "122"],
          ["UUID v7", "36 characters", "Yes", "74"],
          ["ULID", "26 characters", "Yes", "80"],
          ["Nano ID", "21 characters by default", "No", "126"],
        ],
      },
    },
    {
      heading: "ULID and Nano ID",
      paragraphs: [
        "A ULID holds the same amount of data as a UUID and also begins with the time, but it is written in 26 letters and digits with no hyphens. It leaves out I, L, O and U, so it is easier to read aloud. Many teams used it before UUID v7 became a standard in 2024.",
        "A Nano ID is a short random string that is safe in a web address, which makes it a good fit for share links and file names. The shorter you make it, the more likely a repeat becomes. At the default 21 characters it is about as safe as a UUID; at 8 characters, expect repeats once you have millions of them.",
      ],
    },
    {
      heading: "Finding out when an ID was created",
      paragraphs: [
        "Several kinds of ID contain a timestamp. Paste one into the inspector and it names the type and shows the creation time for UUID versions 1, 6 and 7, for ULIDs and for MongoDB ObjectIds. This helps when a record has no created date, or when you want to know whether two events happened close together.",
        "Version 4 has no time inside it, so there is nothing to recover. Versions 3 and 5 are made from a name, and the name can't be read back from them.",
      ],
    },
    {
      heading: "Storing UUIDs well",
      paragraphs: [
        "Use your database's own UUID type where there is one, such as `uuid` in PostgreSQL or `uniqueidentifier` in SQL Server. It takes 16 bytes instead of the 36 that text needs. In MySQL, `BINARY(16)` does the same job.",
        "An ID is not a password. A random UUID is hard to guess, but it ends up in links, logs and screenshots, so check permissions as well. For values that must stay secret, use the [Random String and Key Generator](/tools/random-string-generator).",
      ],
    },
  ],
  useCases: [
    "Backend developers filling a seed file or migration with IDs.",
    "Testers who need a valid but unused ID for a request.",
    "Database engineers comparing v4 and v7 as a primary key.",
    "Support engineers working out when a record was created from its ID alone.",
  ],
  faq: [
    {
      question: "What is the difference between a UUID and a GUID?",
      answer:
        "None that matters. GUID is Microsoft's name for the same 128-bit ID. Some Windows tools show it in capitals or inside curly brackets; the inspector here accepts both.",
    },
    {
      question: "Can two UUIDs ever be the same?",
      answer:
        "In theory, but with version 4 you would need to create about 2.7 quintillion of them before a repeat became as likely as not. In practice, duplicates come from bugs such as copied data, not from chance.",
    },
    {
      question: "Should I use UUID v4 or v7?",
      answer:
        "Use v7 for database keys, because it keeps the index in time order. SQL Server is the exception: it sorts `uniqueidentifier` by the last bytes first, which are random in v7. Use v4 when the ID is visible to others and shouldn't reveal when it was made.",
    },
    {
      question: "Are these IDs unique to me?",
      answer:
        "Yes. They are made on your device with your browser's secure random generator. Nobody else is given them, and none are stored.",
    },
    {
      question: "Can I get the date from a UUID?",
      answer:
        "From versions 1, 6 and 7, yes. Paste the ID into the inspector to see it. Version 4 is random and has no date in it.",
    },
  ],
});
