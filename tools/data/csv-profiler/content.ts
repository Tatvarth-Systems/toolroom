import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV or drop a file. Press Sample to try a month of sales orders.",
    "Read the summary: rows, columns, the share of empty cells and how many rows are exact duplicates.",
    "Look through the column cards for each column's type, fill rate, distinct values, statistics and notes.",
    "Switch to Table to compare columns side by side, or download the profile as a CSV.",
  ],
  sections: [
    {
      heading: "Understand a dataset before you use it",
      paragraphs: [
        "Data profiling is the first thing an analyst does with an unfamiliar file: work out what each column contains, how complete it is and where the surprises are. Doing it in a spreadsheet means a dozen formulas per column. The profiler does it for every column at once, the moment the file opens.",
        "Each column gets a card with its type, how many rows are filled, how many distinct values it has, and either its numeric statistics with a histogram, its date range, or its most common values. Notes below call out anything worth a second look.",
      ],
    },
    {
      heading: "What the profile tells you",
      paragraphs: [
        "The statistics answer different questions, so it helps to know which to read:",
      ],
      table: {
        caption: "Profile measures",
        head: ["Measure", "What it tells you"],
        rows: [
          [
            "Type",
            "Number, date, yes/no or text, worked out from every filled value",
          ],
          [
            "Filled and empty",
            "How complete the column is; a low fill rate can break joins and reports",
          ],
          [
            "Distinct",
            "How many different values appear; equal to the row count suggests an ID",
          ],
          [
            "Mean and median",
            "The average and the middle value; a big gap between them means skewed data",
          ],
          ["Std dev", "How spread out the values are around the mean"],
          [
            "Outliers",
            "Values outside 1.5 × the interquartile range, often typos or one-off events",
          ],
          [
            "Top values",
            "The most frequent entries, useful for spotting spelling variants",
          ],
        ],
      },
    },
    {
      heading: "Data quality notes",
      paragraphs: [
        "The notes flag the issues that most often cause trouble later: a number column with a few text entries such as `n/a`, codes with leading zeros that a spreadsheet would strip, values with stray spaces, columns where every row is the same, and values far from the rest. Amounts written with Indian digit grouping and the rupee sign, such as `₹1,25,000`, are read as numbers, and dates are recognised in common formats; choose whether `03/04` means 3 April or March 4.",
        "To fix what the profile finds, use the [CSV Cleaner](/tools/csv-cleaner) for spaces and formats, or [Remove Duplicate Rows](/tools/remove-duplicate-rows) when the duplicate count isn't zero. To summarise the data by group, continue with the [CSV Pivot Table](/tools/csv-pivot-table).",
      ],
    },
    {
      heading: "Private and quick",
      paragraphs: [
        "The file is read and profiled in your browser. Nothing is uploaded, which makes it suitable for customer, payroll and sales data, and files with tens of thousands of rows profile in moments.",
      ],
    },
  ],
  useCases: [
    "Checking an export before loading it into a database, BI tool or CRM.",
    "Getting quick totals and averages for a report without building formulas.",
    "Finding gaps, typos and outliers in survey or sales data.",
    "Developers sanity-checking test data or a client's sample file.",
  ],
  faq: [
    {
      question: "What is data profiling?",
      answer:
        "Data profiling summarises what a dataset contains: each column's type, completeness, distinct values and range, plus problems such as text in number columns or duplicates. It is the first step before analysis or import.",
    },
    {
      question: "How do I get summary statistics for a CSV?",
      answer:
        "Open the file here. Every number column shows its count, sum, mean, median, standard deviation, minimum, maximum and a histogram straight away, and you can download them all as a CSV.",
    },
    {
      question: "How are outliers found?",
      answer:
        "A value counts as an outlier when it is more than 1.5 times the interquartile range below the first quartile or above the third. It is a common rule of thumb, not proof of an error.",
    },
    {
      question: "Does it understand rupee amounts and Indian number formats?",
      answer:
        "Yes. Values like ₹1,25,000, Rs. 2,450 and (500) for negatives are read as numbers, so totals and averages are right for Indian exports.",
    },
  ],
});
