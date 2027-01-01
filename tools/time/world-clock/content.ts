import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Your own time is at the top, taken from your device.",
    "Look at the cards for the time, date and difference in other places.",
    "Add places from the list, and remove those you don't need.",
    "Bookmark the page or copy the link to keep your list.",
  ],
  sections: [
    {
      heading: "Your list lives in the link",
      paragraphs: [
        "There is no account and nothing is saved. When you change the list, the places are written at the end of the page address. Bookmark that address and the same clocks open next time. Send it to your team and everyone sees the same places, each with their own local time at the top.",
      ],
    },
    {
      heading: "Reading the cards",
      paragraphs: [
        "Each card shows the time and the date, since it may already be tomorrow there. A sun means it is between 6 in the morning and 6 in the evening, and a moon means it isn't. Real sunrise differs with the season and the place, so take it as a hint about whether to call.",
        "“5 h 30 min behind” means that the clocks there show 5 hours 30 minutes less than yours.",
      ],
    },
    {
      heading: "Not every zone is a full hour apart",
      paragraphs: [
        "India is 5 hours 30 minutes ahead of UTC and Nepal 5 hours 45 minutes. Parts of Australia and Canada use half hours as well. China is as wide as the United States and still keeps one official time. That is why it is safer to look up a place than to count zones on a map.",
      ],
      table: {
        caption: "Offsets from UTC",
        head: ["Place", "Winter in the north", "Summer in the north"],
        rows: [
          ["Los Angeles", "UTC−8", "UTC−7"],
          ["New York", "UTC−5", "UTC−4"],
          ["London", "UTC+0", "UTC+1"],
          ["Dubai", "UTC+4", "UTC+4"],
          ["India", "UTC+5:30", "UTC+5:30"],
          ["Nepal", "UTC+5:45", "UTC+5:45"],
          ["Singapore", "UTC+8", "UTC+8"],
          ["Sydney", "UTC+11", "UTC+10"],
        ],
      },
    },
    {
      heading: "How exact is it?",
      paragraphs: [
        "The clocks follow your device. Phones and computers set themselves over the internet and are normally right to within a second or so. If your own time at the top is wrong, all the others will be wrong by the same amount, so correct your device first.",
        "Daylight saving is handled by the time zone data in your browser. For places that changed their rules in 2026, such as Vancouver, Winnipeg and Casablanca, this page makes the correction itself. To see a time on another date, use the [time zone converter](/tools/time-zone-converter).",
      ],
    },
    {
      heading: "If your city isn't listed",
      paragraphs: [
        "Zones are named after one large city each. Pick the one that shares its time. Mumbai, Delhi and Bengaluru are under India, Boston and Miami keep New York time, and Abu Dhabi keeps Dubai time. The full list below the common places has several hundred more.",
      ],
    },
  ],
  useCases: [
    "Checking the time before you call someone abroad.",
    "Showing office times on a shared screen.",
    "Following friends or family on their travels.",
    "Keeping an eye on market hours in other countries.",
  ],
  faq: [
    {
      question: "What time is it in the USA now?",
      answer:
        "The mainland has four main zones. The clocks for New York and Los Angeles are shown when the page opens, and you can add Chicago and Denver.",
    },
    {
      question: "Will my list be here tomorrow?",
      answer:
        "Only if you bookmark the page or keep the link. Nothing is stored on our side or on your device.",
    },
    {
      question: "Does the page keep updating?",
      answer: "Yes, every second while it is open.",
    },
    { question: "How many places can I add?", answer: "Up to 12." },
    {
      question: "Can I use a 24-hour clock?",
      answer: "Yes, with the switch next to your own time.",
    },
  ],
});
