import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the corners in the order in which you would walk around the plot, or open a KML, KMZ or GPX file.",
    "Choose whether you measure a plot or a route.",
    "Pick the units. For bigha, choose the state.",
    "Check the drawing. If lines cross, the order of the corners is wrong.",
    "Save the result as Excel, CSV or KML.",
  ],
  sections: [
    {
      heading: "From corners on a phone to acres on paper",
      paragraphs: [
        "A plot is offered for a petrol pump, a store yard or a station, and all you have is a sketch from Google Earth or four positions from a phone. This page gives the area in square metres, acres, hectares and local units, the way around it, and the length of each side for a check with a tape.",
        "For a route, it adds up the distance from point to point. That is useful for a first estimate of a pipeline, a cable, a road or the drive to a site.",
      ],
    },
    {
      heading: "How the area is worked out",
      paragraphs: [
        "The earth isn't flat or perfectly round. Distances are measured on the WGS 84 ellipsoid, as GPS does, and areas on a sphere with the same surface. For a plot of a few acres the result agrees with survey software to well below 0.1%. Hills are not included: land records count flat area too.",
      ],
      table: {
        caption: "Units for land",
        head: ["Unit", "Square metres", "Acres"],
        rows: [
          ["1 hectare", "10,000", "2.471"],
          ["1 acre", "4,046.86", "1"],
          ["1 guntha", "101.17", "0.025"],
          ["1 square yard (gaj)", "0.8361", "0.000207"],
          ["1 square foot", "0.0929", "0.000023"],
        ],
      },
    },
    {
      heading: "The phone matters more than the formula",
      paragraphs: [
        "A phone is off by about 5 m, more near walls and trees. On a plot of 30 by 30 metres that can change the area by a third. On 10 hectares it hardly shows. So measure small plots with a tape, stand still for a minute at each corner, and never settle a price or a boundary on phone positions.",
        "The size of the bigha changes from state to state and sometimes within one. Choose the state before you use it. The [land area converter](/tools/land-area-converter) has more units and shows how each is defined.",
      ],
    },
    {
      heading: "Reading lengths of a route",
      paragraphs: [
        "A line drawn with few points cuts every corner and comes out short. Add points at the bends. Ups and downs aren't counted either, so the length along the ground is a little more: 0.5% on a steady slope of 10%.",
        "Only a survey gives the length for a bill or a tender. For an existing line with km markers, the [chainage calculator](/tools/chainage-calculator) shows where a certain km lies.",
      ],
    },
  ],
  useCases: [
    "Sales officers who check the size of a plot offered for a petrol pump.",
    "Land teams that compare a drawn strip with the area in the records.",
    "Engineers who need a first length for a pipe, cable or road.",
    "Farmers who want the acres of a field from its corners.",
  ],
  faq: [
    {
      question: "How do I find the area from latitude and longitude?",
      answer:
        "Enter each corner on its own line, in the order in which you would walk around the plot. Three corners are enough for a triangle. The area appears at once and changes with each corner you add.",
    },
    {
      question: "Why is my area far too small?",
      answer:
        "The corners are probably in the wrong order, so the outline crosses itself like a figure of eight. The page warns you, and the drawing shows it. Put the corners in walking order.",
    },
    {
      question: "Can I measure a drawing from Google Earth?",
      answer:
        "Yes. Right-click the shape in Google Earth, save the place as KML or KMZ and open the file here. A file with many shapes gives a table with each one and the totals.",
    },
    {
      question: "Can I use the result for a sale deed?",
      answer:
        "No. A deed needs the measurement of a licensed surveyor or the revenue office. Use this page to see whether a claim is plausible before you spend money on a survey.",
    },
    {
      question: "Are holes in an area taken off?",
      answer:
        "Yes. If the file has an outline with a cut-out, such as a pond, its area is subtracted. The perimeter counts the outer edge only.",
    },
  ],
});
