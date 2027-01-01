import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV with a header row or drop a file. Press Sample to try a month of sales.",
    "Pick a chart type. A label column and a number column are chosen for you; change them if needed.",
    "Choose how rows are combined: summed, averaged or counted per label, or each row as it is.",
    "Order the bars, keep the top few, and add a title and axis titles.",
    "Download the chart as a PNG for slides and documents, or as an SVG that stays sharp at any size.",
  ],
  sections: [
    {
      heading: "From spreadsheet to chart in seconds",
      paragraphs: [
        "Most chart makers want you to type the numbers in again or sign up before you can export. Here you paste the export you already have, and the chart appears straight away. Rows are grouped by the label column and added up for you, so a file with one row per order becomes total sales per city without building a pivot table first.",
        "Charts are drawn in a calm, readable style: thin bars with rounded ends, light gridlines, a legend only when there is more than one series, and colours chosen to stay distinguishable for people with colour-vision deficiency, in both light and dark themes. Hover or use the arrow keys to read exact values, or switch to the table view.",
      ],
    },
    {
      heading: "Which chart to use",
      paragraphs: ["Each type answers a different question:"],
      table: {
        caption: "Chart types",
        head: ["Chart", "Best for"],
        rows: [
          ["Column", "Comparing a few groups, such as sales by month or city"],
          [
            "Bar",
            "Many groups or long names, such as products ranked by revenue",
          ],
          [
            "Line",
            "Change over time, such as daily orders or monthly visitors",
          ],
          ["Pie", "Shares of one total, with at most eight slices"],
          [
            "Scatter",
            "Whether two numbers move together, such as price and quantity",
          ],
        ],
      },
    },
    {
      heading: "Grouping, sorting and Other",
      paragraphs: [
        "Combine rows decides what each bar or point stands for. Sum adds up every row with the same label, Average gives the mean, Count rows counts them, and Each row as is plots the rows without grouping, which suits a line of daily values that are already totals. Cells that aren't numbers, such as `n/a`, are left out and counted in the status line. Amounts like `₹1,25,000` are read correctly.",
        "Show limits how many groups are drawn, taken in the chosen order. With Largest first, the biggest stay and, for sums and counts, the rest are added together as Other, so a chart of 60 products stays readable. Averages can't be added up, so there the rest is left out. A pie is limited to eight slices for the same reason; beyond that, a bar chart ranked largest first is easier to read. For more control over the numbers, summarise first with the [CSV Pivot Table](/tools/csv-pivot-table), or check the columns with the [CSV Profiler](/tools/csv-profiler).",
      ],
    },
    {
      heading: "Downloads and privacy",
      paragraphs: [
        "PNG downloads are drawn at twice the on-screen size so they stay crisp in slides, and you can choose a light or dark background whatever theme you are browsing in. SVG files keep text and shapes as vectors for print or further editing in design tools. Your data is drawn in your browser and never uploaded.",
      ],
    },
  ],
  useCases: [
    "Small business owners charting monthly sales for a review or a loan application.",
    "Marketers turning a campaign export into a chart for a client report.",
    "Students making graphs for assignments and lab reports from collected data.",
    "Analysts sketching a quick chart before building a full dashboard.",
  ],
  faq: [
    {
      question: "How do I make a chart from a CSV file?",
      answer:
        "Open the CSV here, choose the chart type, the column for labels and the column of numbers. The chart draws immediately and can be downloaded as a PNG or SVG.",
    },
    {
      question: "Can I chart totals per category?",
      answer:
        "Yes. With Combine rows set to Sum, every row with the same label is added together, so one row per sale becomes total sales per category.",
    },
    {
      question: "Can I put two series on one chart?",
      answer:
        "Yes. Choose more than one column under Values for a grouped column, bar or line chart with a legend. Both share one axis, so use columns measured in the same units.",
    },
    {
      question: "Is there a watermark on the image?",
      answer:
        "No. The PNG and SVG contain only your chart, with no watermark or logo, and you don't need an account.",
    },
  ],
});
