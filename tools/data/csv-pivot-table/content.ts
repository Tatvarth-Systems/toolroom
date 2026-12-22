import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV with a header row or drop a file. Press Sample to try a month of sales.",
    "Under Rows, choose the columns to group by, such as city or category. A starting choice is made for you.",
    "Under Values, choose what to calculate, such as Sum of amount. Add more values if you need them.",
    "Optionally pick a Columns field, such as channel, to spread the values across columns.",
    "Sort the result, turn totals on or off, then copy it or download it as CSV.",
  ],
  sections: [
    {
      heading: "Pivot tables without a spreadsheet",
      paragraphs: [
        'A pivot table answers "how much, by what?": sales by city, orders by product, average ticket size by channel. In Excel or Google Sheets that means inserting a pivot, dragging fields into boxes and fixing number formats. Here you choose the same three things, rows, columns and values, and the summary updates as you click.',
        "Rows are the groups. Pick one column for a simple summary, or several for nested groups such as city then category. Values are the numbers calculated for each group. The Columns field is optional; it turns the summary into a cross-tab, with one column per value of that field, so you can read city against channel at a glance.",
      ],
    },
    {
      heading: "Calculations",
      paragraphs: [
        "Each value is one calculation on one column. You can add as many as you like, such as the count of orders and the sum of amount side by side.",
      ],
      table: {
        caption: "Available calculations",
        head: ["Calculation", "What it gives"],
        rows: [
          ["Count of rows", "How many rows fall in each group"],
          ["Count of a column", "How many rows have that column filled"],
          [
            "Distinct count",
            "How many different values, such as unique customers per city",
          ],
          ["Sum", "The total, such as revenue per region"],
          ["Average", "The mean, such as average order value"],
          ["Min and Max", "The smallest and largest value in each group"],
        ],
      },
    },
    {
      heading: "Messy numbers and blank groups",
      paragraphs: [
        "Amounts are read the way people write them, so `₹1,25,000`, `2,450.50` and `(300)` for a negative all add up correctly. Cells that aren't numbers, such as `n/a`, are left out of sums and averages, and the status line tells you how many were skipped so the total is never silently wrong. Rows with an empty group value are collected under `(blank)` rather than dropped.",
        "To see the result as a chart, download it and open it in the [CSV Chart Maker](/tools/csv-chart-maker), or chart the raw data there directly. Before pivoting an unfamiliar file, the [CSV Profiler](/tools/csv-profiler) shows which columns are categories and which are numbers. Everything runs in your browser, so sales and payroll files stay private.",
      ],
    },
  ],
  useCases: [
    "Shop owners totalling sales by product, city or payment method.",
    "Analysts building a quick cross-tab before a meeting.",
    "Marketers counting leads by source and campaign.",
    "Teachers and HR teams summarising survey or attendance exports.",
  ],
  faq: [
    {
      question: "How do I make a pivot table without Excel?",
      answer:
        "Open your CSV here, choose the columns to group by under Rows and what to calculate under Values. The pivot table appears straight away and can be downloaded as CSV.",
    },
    {
      question: "Can I sum by more than one column?",
      answer:
        "Yes. Choose several columns under Rows to group by all of them, for example city and then category. Each combination becomes one row of the result.",
    },
    {
      question: "What is a cross-tab?",
      answer:
        "A cross-tab puts one field down the side and another across the top, with a value in each cell, such as sales by city and channel. Choose a Columns field to make one.",
    },
    {
      question: "Why does the total seem low?",
      answer:
        "Cells that aren't numbers, such as n/a or a typo, are left out of sums. The status line says how many were skipped; fix them with the CSV Cleaner and the total will update.",
    },
  ],
});
