import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste or type your numbers, one on each line or separated by commas or spaces.",
    "Read the mean at the top, with the median, mode, range and standard deviation below.",
    "If some numbers count for more than others, switch to Weighted average.",
    "For a weighted average, put the value and then its weight on each line, such as Maths 85 4.",
  ],
  sections: [
    {
      heading: "Mean, median and mode",
      paragraphs: [
        "The mean is what people usually call the average: add everything and divide by how many there are. The median is the middle value once the list is in order. With an even count, it is halfway between the middle two. The mode is the value that turns up most often, and a list can have several or none.",
        "For the marks 72, 85, 85, 90, 64 and 78, the mean is 79, the median is 81.5 and the mode is 85.",
      ],
      formula: ["Mean = Sum of the values ÷ How many there are"],
    },
    {
      heading: "When the mean misleads",
      paragraphs: [
        "Five people earn 30, 32, 35, 38 and 500 thousand a month. The mean is 127 thousand, which describes none of them. The median is 35 thousand, which describes most of them. One extreme value drags the mean but hardly touches the median.",
        "For pay, house prices and waiting times, look at the median first. If the mean and the median are far apart, the list has extreme values worth finding.",
      ],
    },
    {
      heading: "Weighted averages",
      paragraphs: [
        "Use weights when the numbers don't count equally, such as subjects with different credits or purchases of different sizes. Multiply each value by its weight, add up, and divide by the total weight.",
        "Marks of 85, 72 and 90 with 4, 3 and 2 credits give 736 ÷ 9 = 81.78. The plain average of the three is 82.33, which gives the 2-credit subject more say than it should have.",
      ],
      formula: ["Weighted average = Sum of (Value × Weight) ÷ Sum of weights"],
    },
    {
      heading: "Standard deviation and quartiles",
      paragraphs: [
        "Standard deviation says how spread out the numbers are. A small one means they sit close to the mean. Use the sample figure when your list is part of a larger group, such as 50 customers out of thousands. Use the population figure when the list is everyone, such as a whole class. In Excel these are STDEV.S and STDEV.P.",
        "Quartiles cut the sorted list into four. Half of all values lie between the lower and the upper quartile. There are several ways to work them out, and this page matches Excel's QUARTILE.INC, so a textbook may give a slightly different figure for a short list.",
      ],
    },
    {
      heading: "The average speed trap",
      paragraphs: [
        "Drive 60 km at 30 km/h and come back at 60 km/h. Your average speed is not 45. The trip takes 2 hours plus 1 hour for 120 km, which is 40 km/h. Averaging rates only works when each one lasts for the same time. Otherwise, go back to the totals and divide.",
      ],
    },
  ],
  useCases: [
    "Finding the class average and spread of a set of test marks.",
    "Working out the average price paid across several purchases.",
    "Checking a column copied from Excel without writing formulas.",
    "Comparing typical delivery or response times.",
  ],
  faq: [
    {
      question: "What is the difference between average and mean?",
      answer:
        "In everyday use they are the same thing. Strictly, average can also mean the median or the mode.",
    },
    {
      question: "Can I paste numbers from Excel or Google Sheets?",
      answer:
        "Yes. Copy a column or a row and paste it in. Headings and other words are left out, and the page tells you what it skipped.",
    },
    {
      question: "How do I find the median of an even number of values?",
      answer:
        "Put them in order and take the mean of the two in the middle. For 3, 5, 8 and 9 that is 6.5.",
    },
    {
      question: "What if no number repeats?",
      answer:
        "Then there is no mode, and the page says None repeats. If several values tie for most common, it lists them all.",
    },
    {
      question: "Which standard deviation should I use?",
      answer:
        "Use sample if your numbers stand for a larger group, and population if they are the whole group. The sample figure is always a little larger.",
    },
    {
      question: "Does it understand 1,25,000?",
      answer:
        "Yes, when your numbers are on separate lines or have spaces between them. If only commas separate them, as in 10,20,30, each comma starts a new number.",
    },
  ],
});
