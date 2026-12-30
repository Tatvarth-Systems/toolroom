import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the results that you got for the same sample.",
    "If your method states a repeatability limit or a standard deviation, enter it too.",
    "Add the highest RSD that your procedure allows, if it has one.",
    "Read the checks: whether the results agree, and whether one stands out.",
  ],
  sections: [
    {
      heading: "Do my duplicates agree?",
      paragraphs: [
        "Two results are never quite the same. The question is whether the gap is normal for this method. Many standards answer it with the repeatability limit r. When one analyst tests the same sample twice in a short time on the same instrument, the two results differ by more than r in only about 1 case out of 20.",
        "The limit is 2.8 times the repeatability standard deviation. With more results the allowed range gets wider, because more results reach further out by chance. The factors come from ISO 5725-6, which India has adopted as IS 15393 (Part 6).",
      ],
      formula: ["Allowed range = Factor × Repeatability standard deviation"],
      table: {
        caption: "Factor for the allowed range",
        head: ["Results", "Factor"],
        rows: [
          ["2", "2.8"],
          ["3", "3.3"],
          ["4", "3.6"],
          ["5", "3.9"],
          ["6", "4.0"],
          ["8", "4.3"],
          ["10", "4.5"],
        ],
      },
    },
    {
      heading: "What to do when they don't",
      paragraphs: [
        "Don't pick the result you like. Run another test and check the range of all three. If they are still too far apart, run a fourth. If that doesn't settle it either, the standard reports the median, the middle of the sorted results, because one bad result can't pull it far.",
        "The example on the page is the one from the standard: four gold assays between 10.5 and 11.0 g/t, with a standard deviation of 0.12. The range of 0.5 is above the 0.43 allowed, so the median of 10.9 is reported instead of the mean.",
      ],
    },
    {
      heading: "Grubbs and Dixon",
      paragraphs: [
        "Both tests ask whether the result furthest out could still be chance. Grubbs' test measures its distance from the mean in standard deviations. Dixon's Q test divides the gap to its neighbour by the whole range, and is meant for small sets, here 3 to 10 results. Both are used two-sided at 95%.",
        "A test result is not a reason to delete a figure. Look for a cause first: a spill, a bubble, a wrong dilution. Without a cause, keep the result and mention it. And don't run the test again and again until only results that match are left.",
      ],
    },
    {
      heading: "Which measure of spread?",
      paragraphs: [
        "RSD, also called CV, is the standard deviation as a percentage of the mean. It lets you compare high and low levels. For exactly two results many labs use the relative percent difference, RPD, which is the gap divided by the mean. For duplicates it is always 1.41 times the RSD, so check which of the two your limit refers to.",
      ],
    },
  ],
  useCases: [
    "Analysts who have to decide on a second test before they report.",
    "Reviewers who check raw data against the limit of a method.",
    "Environmental labs that report RPD for field duplicates.",
    "Students who need a Q test for a lab report.",
  ],
  faq: [
    {
      question: "Where do I find the repeatability limit?",
      answer:
        "In the precision section of the test method, often as “r” or “repeatability”. It may depend on the level, so take the one that fits your result.",
    },
    {
      question: "Grubbs and Dixon disagree. Which one counts?",
      answer:
        "Use the one that your procedure names. Decide that before you see the results. When none is named, Grubbs is the usual choice for one suspect value.",
    },
    {
      question: "Is there an outlier test for two results?",
      answer:
        "No. With two results nobody can tell which one is off. Compare their difference with the repeatability limit and run a third if it's too large.",
    },
    {
      question: "What RSD is acceptable?",
      answer:
        "It depends on the method and the level. A titration often stays well below 1%, while traces in the ppb range may spread by 20%. Your method or validation report sets the limit.",
    },
  ],
});
