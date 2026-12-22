import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what to find: pace, time or distance.",
    "Pick a race, or enter another distance in kilometres or miles.",
    "Enter your time or your pace.",
    "Read the answer, with speed for a treadmill, and the split for every kilometre or mile below it.",
  ],
  sections: [
    {
      heading: "Pace, time and distance",
      paragraphs: [
        "Pace is the time you take for one kilometre or mile. If you run 10 km in 55 minutes, your pace is 5:30 per km, which is 8:51 per mile. Know any two of pace, time and distance, and the third follows.",
        "Take care with the seconds. 55 ÷ 10 is 5.5 minutes, and half a minute is 30 seconds, so it is 5:30 and not 5:50.",
      ],
      formula: ["Pace = Time ÷ Distance", "Time = Pace × Distance"],
    },
    {
      heading: "Finish times for each pace",
      paragraphs: [
        "Use this to choose a target. Two paces that look close together are far apart over a marathon: 5:30 and 6:00 per km end 21 minutes apart.",
      ],
      table: {
        caption: "Finish times at an even pace",
        head: ["Pace per km", "5 km", "10 km", "Half marathon", "Marathon"],
        rows: [
          ["4:30", "22:30", "45:00", "1:34:56", "3:09:53"],
          ["5:00", "25:00", "50:00", "1:45:29", "3:30:59"],
          ["5:30", "27:30", "55:00", "1:56:02", "3:52:04"],
          ["6:00", "30:00", "1:00:00", "2:06:35", "4:13:10"],
          ["6:30", "32:30", "1:05:00", "2:17:08", "4:34:16"],
          ["7:00", "35:00", "1:10:00", "2:27:41", "4:55:22"],
          ["7:30", "37:30", "1:15:00", "2:38:14", "5:16:28"],
        ],
      },
    },
    {
      heading: "Using the splits",
      paragraphs: [
        "The splits show what your watch should read at each marker if you run evenly. Most people start too fast, feel fine for a while and pay for it later. For a first race, run the opening kilometres a few seconds slower than the target and speed up near the end.",
        "In a race you will cover a little more than the official distance, since nobody takes every corner perfectly. Aim for a pace 2 or 3 seconds per km faster than the sum says.",
      ],
    },
    {
      heading: "Predicting other races",
      paragraphs: [
        "Nobody can hold their 5 km pace for a marathon. The predictions use a formula by Peter Riegel, in which the pace slows by a steady amount each time the distance doubles. A 55-minute 10 km points to a half marathon of about 2:01.",
        "It assumes you have trained for the longer race. A study of recreational runners found it good up to the half marathon but too hopeful for the marathon, where half of them were at least 10 minutes slower. In Indian heat and humidity, add more.",
      ],
      formula: ["Predicted time = Time × (New distance ÷ Distance)^1.06"],
    },
    {
      heading: "On a treadmill",
      paragraphs: [
        "Treadmills show speed instead of pace. 6:00 per km is 10 km/h, 5:00 is 12 km/h and 7:30 is 8 km/h. To convert, divide 60 by the pace in minutes.",
      ],
    },
  ],
  useCases: [
    "Setting a target pace for a 10 km race.",
    "Making a list of splits for a marathon.",
    "Matching a treadmill to your outdoor pace.",
    "Estimating a half marathon time from a 10 km run.",
  ],
  faq: [
    {
      question: "What pace is a 2-hour half marathon?",
      answer: "About 5:41 per km, or 9:09 per mile.",
    },
    {
      question: "What pace do I need for a sub-4 marathon?",
      answer:
        "5:41 per km gives 3:59:48, which leaves almost nothing to spare. Aim for 5:35 or so.",
    },
    {
      question: "Is 6 minutes per km a good pace?",
      answer:
        "It is a comfortable pace for many regular runners and finishes 5 km in 30 minutes. Your own past times are the best comparison.",
    },
    {
      question: "How do I change pace per km into pace per mile?",
      answer:
        "Multiply it by 1.609. 5:00 per km is 8:03 per mile. The calculator shows both.",
    },
    {
      question: "Can I use it for walking or cycling?",
      answer:
        "Yes for pace, time and distance. The race predictions are for running only.",
    },
  ],
});
