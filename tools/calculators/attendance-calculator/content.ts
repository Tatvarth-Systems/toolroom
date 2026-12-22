import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the classes you attended and the classes held so far.",
    "Set the attendance your college requires. 75% is filled in.",
    "Add the classes left this term to plan the rest of it.",
    "Read how many classes you can miss, or how many you must attend.",
  ],
  sections: [
    {
      heading: "If you are below the limit",
      paragraphs: [
        "Say you attended 42 of 60 classes, which is 70%, and need 75%. It is tempting to say you are short by 3 classes, since 45 of 60 is 75%. But each class you now attend is also a class held, so both numbers go up. You must attend the next 12 without a miss, to reach 54 of 72.",
      ],
      formula: [
        "Classes to attend = (Required % × Held − 100 × Attended) ÷ (100 − Required %)",
      ],
      table: {
        caption: "Classes to attend in a row to reach 75%, after 60 held",
        head: ["Attended", "Attendance now", "Attend next"],
        rows: [
          ["44", "73.33%", "4"],
          ["42", "70%", "12"],
          ["39", "65%", "24"],
          ["36", "60%", "36"],
        ],
      },
    },
    {
      heading: "If you are above the limit",
      paragraphs: [
        "With 50 of 60 attended you are at 83.33%. You can miss the next 6 classes, which gives 50 of 66, or 75.76%. A seventh would take you to 74.63%. This is the most you can miss from today if you attend nothing in between, so treat it as a limit and not as a plan. Illness and family needs have a way of using up spare classes late in the term.",
      ],
      formula: ["Classes you can miss = 100 × Attended ÷ Required % − Held"],
    },
    {
      heading: "Planning the rest of the term",
      paragraphs: [
        "Knowing how many classes are left gives a more useful answer. After 42 of 60, with 30 classes to go, the term will have 90 classes. 75% of 90 is 67.5, so you need 68 in all. That means attending 26 of the last 30, and leaves room to miss 4.",
      ],
    },
    {
      heading: "Check how your college counts",
      paragraphs: [
        "75% is a common requirement in India, but colleges and courses set their own rules. Some want it in every subject and some only overall. Practicals may count as two or three classes. If it is counted by subject, work out each one separately, because a good overall figure can hide one weak subject.",
        "Many universities allow a shortfall of a few per cent for medical or other genuine reasons, on application and at their discretion. Keep your certificates and apply early. Leave for sports or college events may be credited too, so ask that it is recorded.",
      ],
    },
  ],
  useCases: [
    "Checking if you can take a day off without risk.",
    "Working out how to recover after an illness.",
    "Tracking each subject before the exam list comes out.",
    "Advising students who are close to the limit.",
  ],
  faq: [
    {
      question: "How do I calculate attendance percentage?",
      answer:
        "Divide the classes attended by the classes held and multiply by 100. 42 of 60 is 70%.",
    },
    {
      question: "How many classes can I miss with 75% attendance?",
      answer:
        "A quarter of all classes held. In a term of 90 that is 22, since missing 23 leaves 74.44%.",
    },
    {
      question: "Can I enter days instead of classes?",
      answer:
        "Yes. The sum is the same, as long as both figures use the same unit.",
    },
    {
      question: "Is 74.9% rounded up to 75%?",
      answer:
        "Don't count on it. Most colleges read the limit strictly, so this calculator does too.",
    },
    {
      question: "Why must I attend so many classes to go up by 5%?",
      answer:
        "Because the total grows with every class. At 75%, each class you are short takes four classes to make up.",
    },
  ],
});
