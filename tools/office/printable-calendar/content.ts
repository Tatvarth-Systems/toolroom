import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a page for each month, or the whole year on one page.",
    "Set the first month and how many you need.",
    "Pick the holidays of your country, and add birthdays and other dates, one on each line.",
    "Choose the paper, the color and the day on which your week starts.",
    "Print it, save a PDF, or save a month as a picture.",
  ],
  sections: [
    {
      heading: "Holidays for the US, UK, Canada and Australia",
      paragraphs: [
        "Choose your country or region and its public holidays are printed on their days: US federal holidays, bank holidays for England and Wales, Scotland or Northern Ireland, the statutory holidays of Canada and its four largest provinces, and the holidays of each Australian state. Those for the US, the UK and Canada follow the rules in the law, so they are right for other years too. Australian dates are here for 2027, without Victoria's Friday before the AFL Grand Final, whose date wasn't yet known in December 2026.",
        "If a holiday falls on a weekend, the calendar shows both the day itself and the day off for the US, the UK and Australia. In Canada only Canada Day and Quebec's National Holiday move, from a Sunday to Monday. For the others the rules differ, so add such a day yourself. Christmas Day 2027 is a Saturday. American offices close on Friday the 24th, while people in the UK and Australia have Monday the 27th and Tuesday the 28th off.",
      ],
      table: {
        caption: "Weekends of three days or more in 2027",
        head: ["Free days", "United States", "England and Wales"],
        rows: [
          ["1 to 3 January", "New Year's Day", "New Year's Day"],
          ["16 to 18 January", "Martin Luther King Jr. Day", "–"],
          ["13 to 15 February", "Presidents' Day", "–"],
          ["26 to 29 March", "–", "Easter"],
          ["1 to 3 May", "–", "Early May bank holiday"],
          ["29 to 31 May", "Memorial Day", "Spring bank holiday"],
          ["18 to 20 June", "Juneteenth", "–"],
          ["3 to 5 July", "Independence Day", "–"],
          ["28 to 30 August", "–", "Summer bank holiday"],
          ["4 to 6 September", "Labor Day", "–"],
          ["9 to 11 October", "Columbus Day", "–"],
          ["24 to 26 December", "Christmas", "–"],
          ["25 to 28 December", "–", "Christmas"],
          ["31 December to 2 January", "New Year's Day 2028", "–"],
        ],
      },
    },
    {
      heading: "Long weekends in India in 2027",
      paragraphs: [
        "Of the 17 holidays that central government offices in Delhi keep in 2027, six fall on a Saturday or Sunday. The other eleven give these long weekends. Your state or company can have other days.",
      ],
      table: {
        caption: "Holidays next to a weekend",
        head: ["Holiday", "Day", "Free days"],
        rows: [
          ["Good Friday", "Friday, 26 March", "26 to 28 March"],
          ["Mahavir Jayanti", "Monday, 19 April", "17 to 19 April"],
          ["Id-ul-Zuha (Bakrid)", "Monday, 17 May", "15 to 17 May"],
          ["Diwali", "Friday, 29 October", "29 to 31 October"],
        ],
      },
    },
    {
      heading: "One day of leave, four or five free days",
      paragraphs: [
        "Four holidays fall on a Tuesday or Thursday, one working day away from the weekend. With leave on Friday, 16 April, Ram Navami on Thursday and Mahavir Jayanti on Monday join up: five free days from 15 to 19 April. Leave on 25 January gives four days around Republic Day. Leave on 22 March gives four days with Holi, and leave on 21 May four days after Buddha Purnima.",
      ],
    },
    {
      heading: "Where the Indian holidays come from",
      paragraphs: [
        "The dates are from the list for 2027 that the Department of Personnel and Training issued on 16 July 2026. Government holidays are the 17 that offices in Delhi keep. Optional holidays are the 32 from which each employee may choose two, among them Makar Sankranti, Maha Shivratri, Raksha Bandhan and Onam. Some long names are shortened here.",
        "Id-ul-Fitr, Id-ul-Zuha, Muharram and Id-e-Milad depend on the moon and can move by a day. Banks and states have lists of their own, so check yours before you close the shop. For other years the calendar shows only Republic Day, Independence Day and Gandhi Jayanti, because the dates of festivals change every year.",
      ],
    },
    {
      heading: "Your own dates",
      paragraphs: [
        "Write 14/02 Asha's birthday, or 14 Feb Asha's birthday. A date without a year comes back every year. With a year it shows up once, for example 05/06/2027 School reopens. Lists from Excel can be pasted as they are if the date stands in the first column and the text in the second.",
        "The day comes first unless you choose Month first, which reads 02/14 as 14 February. In a small box up to three lines of a long text are shown, so short words work best.",
      ],
    },
  ],
  useCases: [
    "A wall calendar for the office with your company name on it.",
    "Marking exam dates, holidays and fees for a class.",
    "A family calendar with all birthdays.",
    "A leave plan on one page at the start of the year.",
  ],
  faq: [
    {
      question: "Can I print all twelve months at once?",
      answer:
        "Yes. The print has a page for each month. Choose landscape and A4 or A3, with a scale of 100% in the print window.",
    },
    {
      question: "Can I get the calendar as a picture?",
      answer:
        "Yes. PNG saves the month you see, sharp enough for printing. SVG can be opened in Illustrator, Figma or Inkscape and changed there.",
    },
    {
      question: "Does it show week numbers?",
      answer:
        "If you tick the box. They follow the international standard, in which week 1 holds the first Thursday of the year. In 2027 it starts on 4 January.",
    },
    {
      question: "Are the bank holidays in it?",
      answer:
        "For the UK, yes. For India, no: the RBI publishes bank holidays for each state, and they differ from the government list. Add the ones for your state as your own dates.",
    },
    {
      question: "Can I start with April for the financial year?",
      answer:
        "Yes. Choose April as the first month and 12 months. The yearly page then shows both years in its title.",
    },
  ],
});
