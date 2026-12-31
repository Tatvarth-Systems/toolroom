import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether to count the days or to find an end date.",
    "Enter the first day, and either the last day or the number of working days.",
    "Pick your weekly days off, such as Sunday only, or Sunday with the 2nd and 4th Saturdays.",
    "Choose the public holidays of your country, and add days of your own. Any that fall on a day off are not taken away twice.",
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
      heading: "Public holidays by country",
      paragraphs: [
        "Pick a list and the holidays are taken away for you: US federal holidays, bank holidays for each part of the UK, the statutory holidays of Canada's federal sector and four provinces, and the holidays of every Australian state and territory. In 2027, from January to December, a Monday to Friday week leaves 249 working days in the US, 253 in England and Wales, and 252 in New South Wales.",
        "When a holiday falls on a weekend, countries differ. US federal offices close on the Friday before a Saturday and on the Monday after a Sunday, so 4 July 2027 is taken on Monday the 5th. In the UK the next weekday becomes a substitute day, which makes both 27 and 28 December 2027 free. In Canada, Canada Day moves to Monday, 2 July when the 1st is a Sunday. For its other holidays the rules differ between the federal sector and the provinces, so add that day yourself.",
        "These are the official lists, and your employer's can differ. Many US companies work on Columbus Day and Veterans Day, for example. The lists for the US, the UK and Canada run from 2022 to 2040, while Australia and India are known for 2027 only. In Victoria, add the Friday before the AFL Grand Final, usually in late September, once its date is announced. In India, holidays differ by state and office, so it is usually best to enter your own list. A holiday on a Sunday changes nothing, so you can enter everything without checking.",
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
        "No. Days you add yourself are gone when you close the page, so keep a copy if you use them often.",
    },
  ],
});
