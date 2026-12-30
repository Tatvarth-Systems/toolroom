import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste coordinates in any form, or a full Google Maps link.",
    "For a list, put each point on its own line.",
    "If your numbers come from KML or GeoJSON, choose longitude first.",
    "Copy the form that you need.",
    "Save a list as CSV, Excel, KML or GPX.",
  ],
  sections: [
    {
      heading: "When the report and the phone speak different languages",
      paragraphs: [
        "The survey report says 28°36'50\"N 77°12'32\"E, or 43R 715980 3167205, and you want to stand on that spot. Map apps want decimal degrees. Paste the text as it is, and the page recognises the form line by line. A list may mix them.",
        "It also works the other way. A form that asks for degrees, minutes and seconds can be filled from a pin on your phone.",
      ],
      formula: ["Decimal degrees = Degrees + Minutes ÷ 60 + Seconds ÷ 3600"],
    },
    {
      heading: "How many decimals do you need?",
      paragraphs: [
        "Extra digits don't make a position more exact. A phone is right to about 5 m, so five decimals are plenty. Rounding to two or three moves the point by a street or a village.",
      ],
      table: {
        caption: "What one step in the last digit means on the ground",
        head: ["Written as", "Example", "Step north to south"],
        rows: [
          ["3 decimals", "28.614", "111 m"],
          ["4 decimals", "28.6139", "11 m"],
          ["5 decimals", "28.61390", "1.1 m"],
          ["6 decimals", "28.613900", "0.11 m"],
          ["Whole seconds", "28°36'50\"", "31 m"],
          ["Seconds with 2 decimals", "28°36'50.04\"", "0.3 m"],
        ],
      },
    },
    {
      heading: "UTM zones in India and elsewhere",
      paragraphs: [
        "UTM cuts the world into 60 zones, each 6 degrees wide, and gives metres east and north inside a zone. The same pair of metres exists in all of them, so a UTM position without its zone is useless. If a report leaves it out, look up the place here.",
      ],
      table: {
        caption: "Zones by longitude",
        head: ["Zone", "Longitude", "Places"],
        rows: [
          ["42", "66° to 72° E", "Western Gujarat"],
          ["43", "72° to 78° E", "Mumbai, Delhi, Bengaluru"],
          ["44", "78° to 84° E", "Nagpur, Hyderabad, Chennai"],
          ["45", "84° to 90° E", "Patna, Bhubaneswar, Kolkata"],
          ["46", "90° to 96° E", "Guwahati, Digboi"],
          ["40", "54° to 60° E", "Dubai, Abu Dhabi"],
          ["30", "6° to 0° W", "Aberdeen, London"],
          ["15", "96° to 90° W", "Houston"],
        ],
      },
    },
    {
      heading: "Mistakes that send people to the wrong place",
      paragraphs: [
        "Latitude and longitude are swapped more often than anything else. Most of India lies between 8 and 37 north and 68 and 97 east, so the smaller number is the latitude. The page warns when a pair looks swapped. In KML and GeoJSON files longitude comes first, on purpose.",
        "The next one is the letter after the zone. In 43S the S is a band that covers Kashmir, not the south. Some reports do mean south with it. The page says which way it read the letter.",
        "The third is the datum. This converter uses WGS 84, as phones and Google Earth do. Old Indian maps use Everest, and the same numbers can then lie some hundred metres away. Ask the surveyor which datum was used. To find a point along a line, use the [chainage calculator](/tools/chainage-calculator).",
      ],
    },
  ],
  useCases: [
    "Officers who get a survey report and need the spot on a phone.",
    "Surveyors who turn a list of UTM points into KML.",
    "Site staff who fill in forms that ask for degrees, minutes and seconds.",
    "Students of surveying and geography who check their sums.",
  ],
  faq: [
    {
      question: "How do I convert degrees, minutes and seconds to decimal?",
      answer:
        "Divide the minutes by 60 and the seconds by 3600, and add both to the degrees. 28°36'50\" is 28 + 0.6 + 0.01389 = 28.61389. South and west get a minus sign.",
    },
    {
      question: "Can I paste a Google Maps link?",
      answer:
        "Yes, if it is the long link from the address bar. Short links such as maps.app.goo.gl hold no coordinates. Open them first and copy the long link or the numbers.",
    },
    {
      question: "Are my points sent to a map service?",
      answer:
        "No. The page works them out on your device. Only the link Open in Google Maps sends that one point to Google, and only when you press it.",
    },
    {
      question: "How exact is the UTM conversion?",
      answer:
        "It agrees with the PROJ library, which survey software uses, to about a millimetre inside a zone. The position you start from is nearly always less exact than that.",
    },
    {
      question: "Does it read MGRS or what3words?",
      answer:
        "No. MGRS splits the zone into lettered squares, and what3words needs its owner's service. Ask the sender for latitude and longitude instead.",
    },
  ],
});
