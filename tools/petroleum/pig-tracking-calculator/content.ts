import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose liquid or gas, and enter the pipe, the flow and the launch time.",
    "List the chainage of the launcher, of each point where someone listens, and of the receiver.",
    "Read when the pig passes, and when the crew should be there.",
    "As soon as the pig has passed a point, add the time behind its chainage.",
    "Copy the corrected timetable and send it to the crews.",
  ],
  sections: [
    {
      heading: "Being at the valve before the pig is",
      paragraphs: [
        "The pig left at six in the morning. A crew has to stand at each valve station with a listening set, and the roads are bad. Too late, and nobody knows whether the pig got through. Four hours too early, and the crew is missing somewhere else. The timetable tells each crew when to be in place.",
        "A pig moves with the product that pushes it. Its speed is the flow divided by the area inside the pipe, less what slips past the cups. For liquids the speed is the same everywhere. An 18 inch line with a wall of 7.1 mm holds 154 m³ for each km, so 550 m³/h move a pig at about 1 m/s, or 3.6 km in an hour.",
      ],
      formula: [
        "Speed = Flow × (1 − Slip) ÷ Area inside",
        "Time = Volume between two points ÷ (Flow × (1 − Slip))",
      ],
    },
    {
      heading: "Correct it with every sighting",
      paragraphs: [
        "No flow meter and no pig is perfect. After two or three stations you know better. Add the real time behind the chainage, such as 18.500, 11:15, and everything ahead is worked out again with the pace so far. Points that nobody watched are filled in between those that were.",
        "If the pig is 10% slower than the flow suggests, the page tells you. Usual reasons are worn cups, a flow figure that includes a branch line, or a wrong wall thickness. A pig that is much too late may be stuck. Then compare the pressure on both sides and follow your procedure.",
      ],
    },
    {
      heading: "Why pigs in gas lines speed up",
      paragraphs: [
        "Gas expands as the pressure falls towards the far end. The same gas takes more space, so it flows faster, and so does the pig. In a line that goes from 80 to 40 bar, the pig is nearly twice as fast at the end as at the start. The page follows this fall along the way, with the compressibility of the gas.",
        "The steady picture has limits. In gas at low pressure, pigs stop at a weld or a bend, pressure builds up behind them, and they shoot forward. Treat a gas timetable as less certain and be there earlier.",
      ],
    },
    {
      heading: "Which speed is right?",
      paragraphs: [
        "This depends on the pig. Cleaning pigs take a wide range. Inspection pigs with magnets or ultrasound lose data above the limit in their data sheet, and may stop when it is too slow. Check the speed column against that sheet before the launch, and at the last station too, where a gas line is fastest.",
        "To find where a station lies on the map, use the [chainage calculator](/tools/chainage-calculator). For the volume between two stations, use the [pipeline volume calculator](/tools/pipeline-volume-calculator).",
      ],
      table: {
        caption: "Flow that moves a tight pig at 1 m/s",
        head: ["Pipe", "Wall", "Volume per km", "Flow for 1 m/s"],
        rows: [
          ["12 inch", "7.1 mm", "75 m³", "271 m³/h"],
          ["18 inch", "7.1 mm", "154 m³", "554 m³/h"],
          ["24 inch", "9.5 mm", "274 m³", "988 m³/h"],
          ["30 inch", "11.9 mm", "428 m³", "1,541 m³/h"],
        ],
      },
    },
  ],
  useCases: [
    "Pigging crews who divide the stations among a few vehicles.",
    "Control rooms that tell the field when to listen.",
    "Contractors who plan an inspection run at the right speed.",
    "Engineers who check afterwards how much slipped past the pig.",
  ],
  faq: [
    {
      question: "How do I calculate the speed of a pig?",
      answer:
        "Divide the flow by the area inside the pipe. With 988 m³/h in a 24 inch pipe of 9.5 mm wall, that is 1 m/s. Take off a few percent for product that slips past the cups.",
    },
    {
      question: "How do I enter times after midnight?",
      answer:
        "Just write the time on the clock. The points are in the order of passing, so 00:45 after 23:30 is read as the next day, and the table shows +1 d.",
    },
    {
      question: "What slip should I enter?",
      answer:
        "For new cup or disc pigs in liquid, 0 to 3% is a fair start. Pigs with a bypass can have far more; ask the supplier. After the first sightings, the correction takes care of it.",
    },
    {
      question: "Can it find a stuck pig?",
      answer:
        "No. It tells you when the pig is overdue, which is the first sign. To find it, you need the pressures, a transmitter on the pig or a receiver on the ground.",
    },
    {
      question: "Do I have to name the pipeline?",
      answer:
        "No. Chainages alone are enough. Nothing you type is uploaded, and the timetable leaves your device only if you copy it somewhere.",
    },
  ],
});
