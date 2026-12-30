import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter at least two markers whose position you know, one on each line: chainage, latitude, longitude.",
    "Choose what to find: a position, a chainage, or marks at even steps.",
    "Enter one value or a list.",
    "Read the checks. They tell you if a marker looks wrong or the line bends.",
    "Copy the position, open it in a map, or save everything as KML, GPX, CSV or Excel.",
  ],
  sections: [
    {
      heading: "From km 142.350 to a place you can drive to",
      paragraphs: [
        "An inspection report, a leak alarm or a complaint names a chainage, and the crew asks where that is. Phones and maps don't know chainage. They want a latitude and a longitude. If you know the position of the nearest marker on each side, the place in between can be worked out.",
        "The calculator finds the two markers around your chainage and goes the right share of the way from one to the other. With markers at 142.000 and 143.000, the chainage 142.350 lies 35% of the way. It works the same for pipelines, roads, railways, canals and power lines, whether you call it chainage, KP, km post or stationing.",
      ],
      formula: [
        "Share = (Chainage − Marker before) ÷ (Marker after − Marker before)",
        "Largest bend = √(Chainage difference² − Straight distance²) ÷ 2",
      ],
    },
    {
      heading: "How far off can the result be?",
      paragraphs: [
        "The line between two markers is taken as straight. A real line has bends, so the true place may lie to one side. The page shows the most it can be, from the difference between the length by chainage and the straight distance on the ground. For markers 1 km apart by chainage:",
      ],
      table: {
        caption: "Largest possible bend between two markers",
        head: ["Straight distance", "Line may be off by up to"],
        rows: [
          ["999 m", "22 m"],
          ["995 m", "50 m"],
          ["990 m", "71 m"],
          ["980 m", "99 m"],
          ["950 m", "156 m"],
        ],
      },
    },
    {
      heading: "Getting good markers",
      paragraphs: [
        "Use the closest markers you have on both sides: km stones, turning point markers, test posts or valve stations with a surveyed position. Two markers 1 km apart give a far better answer than two that are 20 km apart. Add every bend you know as a marker of its own.",
        "If two markers are further apart on the ground than their chainage allows, one of them is wrong, because no line is shorter than the straight way. The page names that pair. Typical causes are a mistyped digit, a stone that was moved, or chainage that was measured again after a diversion.",
        "Chainage usually follows the slope of the ground, while a map measures flat. On a steady 10% slope, 1 km flat is 1,005 m along the ground. This is spread evenly between your markers, so it matters only where flat and steep ground meet.",
      ],
    },
    {
      heading: "From a position back to chainage",
      paragraphs: [
        "Someone sends you a pin of a digging machine or a photo with a location. Choose Position to chainage, and the page gives the nearest chainage and how far to the left or right of the line the point lies, looking towards higher chainage. If your list is in degrees and minutes or in UTM, you can paste it as it is.",
        "A phone knows its position to about 5 m in the open and worse under trees. So use the result to get to the right spot, and never to decide where it is safe to dig. For that, the line has to be located on site by the people who operate it.",
      ],
    },
  ],
  useCases: [
    "Maintenance staff who send a crew to a chainage from a report.",
    "Right-of-way officers who note at which km a new building or a dig was seen.",
    "Road and railway engineers who set out marks every 100 m.",
    "Contractors who need a KML of km points for a tender or a site visit.",
  ],
  faq: [
    {
      question: "Do I have to load the route of the pipeline?",
      answer:
        "No, and please don't look for a way to do it. Two markers near the point are enough. The page doesn't ask for the name of a line or an operator, and nothing you type leaves your device.",
    },
    {
      question: "What does 142+350 mean?",
      answer:
        "It is another way to write km 142.350: 142 kilometres and 350 metres. The calculator reads both, and also KP 142.350. In the United States, stations often count 100 feet instead, which this page doesn't read.",
    },
    {
      question: "Can it go beyond my last marker?",
      answer:
        "No. Without a marker on the other side, nobody can say in which direction the line goes on. Add the next marker, even if it is a few kilometres away, and look at the possible bend.",
    },
    {
      question: "Why does my GPS show a slightly different place?",
      answer:
        "Phones are exact to about 5 m, and the surveyed marker may have been moved. The line may also bend between the markers. The page shows how large that bend can be.",
    },
    {
      question: "Can I make km markers for Google Earth?",
      answer:
        "Yes. Choose Even marks, set the step to 1000 m or 100 m, and save as KML. The marks fall on round chainages between your first and last marker.",
    },
  ],
});
