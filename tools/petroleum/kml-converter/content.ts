import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more files: KML, KMZ, GPX, GeoJSON, CSV or Excel.",
    "Look at the drawing and the table to see that everything was read.",
    "Choose the format you need.",
    "If your points are the bends of a route, tick Join the points into one line.",
    "Download the file.",
  ],
  sections: [
    {
      heading: "The contractor sends a KMZ, the office wants Excel",
      paragraphs: [
        "Google Earth shows a KMZ nicely, but nobody can sort it, add a column or paste it into a report. This page takes out names, descriptions, extra data and coordinates and writes them as rows. Lines and areas get one row for each corner, in order.",
        "The way back is just as common: a sheet with 200 points that should appear in Google Earth. Name the columns Latitude and Longitude, and the page finds them. Degrees, minutes and seconds in the cells are fine too. All other columns are kept and appear when you click on the point.",
      ],
    },
    {
      heading: "What each format is good for",
      paragraphs: [
        "The drawing shows all places at once, so a point in the wrong country stands out before you send the file on.",
      ],
      table: {
        caption: "Map formats and what they keep",
        head: ["Format", "Opens in", "Keeps"],
        rows: [
          [
            "KML",
            "Google Earth, GIS programs",
            "Points, lines, areas, all columns",
          ],
          ["KMZ", "Google Earth", "The same as KML, zipped"],
          [
            "GPX",
            "GPS devices, hiking and phone apps",
            "Points and tracks, no areas",
          ],
          ["GeoJSON", "Web maps, QGIS", "Points, lines, areas, all columns"],
          ["CSV", "Every spreadsheet and database", "One row for each corner"],
          [
            "Excel",
            "Excel, LibreOffice, Google Sheets",
            "One row for each corner",
          ],
        ],
      },
    },
    {
      heading: "What is lost on the way",
      paragraphs: [
        "Colours, icons, folders, photos and picture overlays are not carried over. A KML that only links to a file on a server holds no places at all. In that case open the link in Google Earth and save the places from there.",
        "GPX has no areas, so an outline becomes a closed track. A sheet has no shapes. If you convert lines to Excel and back, you get points, which the join option turns into a line again.",
      ],
    },
    {
      heading: "When a sheet isn't read correctly",
      paragraphs: [
        "Most trouble comes from swapped columns, from a comma as decimal sign, or from cells where Excel has turned a coordinate into a date. Fix the cell, save and drop the file again. Rows without a usable position are left out, and the page tells you which ones. Single values can be tested in the [GPS coordinate converter](/tools/gps-coordinate-converter).",
        "Files are read on your device and not uploaded. That makes the page fit for ordinary project work, but it doesn't change the rules of your organisation. Routes and sites that are restricted belong on approved computers and programs only.",
      ],
    },
  ],
  useCases: [
    "Project offices that need the points of a KMZ as a table.",
    "Surveyors who send a list from Excel to people with Google Earth.",
    "Land teams that turn a phone track into a KML.",
    "Developers who need GeoJSON from a client's KML.",
  ],
  faq: [
    {
      question: "How do I convert KMZ to Excel?",
      answer:
        "Drop the KMZ here, choose Excel and download. You get one row for each point, and for lines and areas one row for each corner with its number.",
    },
    {
      question: "Which columns does my Excel file need?",
      answer:
        "One for latitude and one for longitude, or one with both. Name them in the first row. Name and Description are used if they are there, and all other columns are kept as extra data.",
    },
    {
      question: "Can I join several files into one?",
      answer:
        "Yes. Choose or drop them together. All places end up in one list and are saved in one file.",
    },
    {
      question: "Is there a limit on size?",
      answer:
        "The page sets none for KML itself, and stops at maps that unpack to more than 200 MB. Phones struggle earlier, at about 100,000 corners. A computer handles more.",
    },
    {
      question: "Does it read shapefiles or DWG?",
      answer:
        "No. Export the layer as KML or GeoJSON in your GIS or CAD program first. Most GIS programs can do that. In CAD it depends on the edition.",
    },
  ],
});
