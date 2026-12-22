import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether to count the days or to find an end date.",
    "Enter the first day, and either the last day or the number of working days.",
    "Pick your weekly days off, such as Sunday only, or Sunday with the 2nd and 4th Saturdays.",
    "Add your holidays. Any that fall on a day off are not taken away twice.",
    "Read the working days, and what was left out.",
  ],
  sections: [
    {
      heading: "How the days are counted",
      paragraphs: [
        "Count every calendar day with both dates included, then take away the weekly days off and the holidays that fall on working days. January to March 2027 has 90 days. With Saturdays and Sundays off and one holiday on Tuesday, 26 January, that leaves 63 working days.",
        "The weekly pattern makes a big difference. The same three months have 76 working days if only Sunday is off, and 70 if the 2nd and 4th Saturdays are off too.",
      ],
      formula: [
        "Working days = Calendar days − Weekly days off − Holidays on working days",
      ],
      table: {
        caption: "Working days in each month of 2027, before holidays",
        head: [
          "Month",
          "Sat and Sun off",
          "Sun, 2nd and 4th Sat off",
          "Sunday off",
        ],
        rows: [
          ["January", "21", "24", "26"],
          ["February", "20", "22", "24"],
          ["March", "23", "25", "27"],
          ["April", "22", "24", "26"],
          ["May", "21", "24", "26"],
          ["June", "22", "24", "26"],
          ["July", "22", "25", "27"],
          ["August", "22", "24", "26"],
          ["September", "22", "24", "26"],
          ["October", "21", "24", "26"],
          ["November", "22", "24", "26"],
          ["December", "23", "25", "27"],
        ],
      },
    },
    {
      heading: "Alternate Saturdays",
      paragraphs: [
        "Banks in India close on the second and fourth Saturday of each month and work on the others. A change to a five-day week has been under discussion, and at the time of writing in December 2026 it had not been put into force. Many private firms follow the bank pattern, and some take the first and third Saturday off instead.",
        "The second Saturday is the second one in the month, whichever week it falls in. If the month begins on a Sunday, that is the 14th.",
      ],
    },
    {
      heading: "Adding your holidays",
      paragraphs: [
        "We don't fill in public holidays, because they differ by state, by office and by year. Use your employer's list. A holiday on a Sunday changes nothing, so you can enter the full list without checking.",
      ],
    },
    {
      heading: "Finding an end date",
      paragraphs: [
        "Choose Find the end date for work that takes a set number of days. Thirty working days from Friday, 1 January 2027, with that day as day 1, weekends off and 26 January as a holiday, end on Friday, 12 February. If the count should begin on the day after an event, enter the next day as the first day.",
      ],
    },
  ],
  useCases: [
    "Working out salary for part of a month.",
    "Estimating when a project or an order will be ready.",
    "Counting the leave you need for a trip.",
    "Checking a bank or government processing time.",
  ],
  faq: [
    {
      question: "How many working days are there in a month?",
      answer:
        "Usually 20 to 23 with Saturdays and Sundays off, and 24 to 27 with only Sundays off, before holidays.",
    },
    {
      question: "Is the start date included?",
      answer:
        "Yes, both the first and the last date count if they are working days.",
    },
    {
      question: "How do I handle a half day?",
      answer:
        "Count it as a full day here, then take half a day off the answer.",
    },
    {
      question: "Can I do this in Excel?",
      answer:
        "`=NETWORKDAYS(A1,B1,C1:C20)` counts Monday to Friday without the holidays in column C. Excel has no simple setting for 2nd and 4th Saturdays.",
    },
    {
      question: "Is my holiday list kept?",
      answer:
        "No. It is gone when you close the page, so keep a copy if you use it often.",
    },
  ],
});
