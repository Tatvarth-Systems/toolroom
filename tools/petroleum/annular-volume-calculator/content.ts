import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick metric or US units for depths and volumes.",
    "Enter the depth, the casing shoe and the diameters.",
    "Enter drill pipe and collars, with bore and length.",
    "Add the pump: liner, stroke, efficiency and strokes a minute.",
    "Read bottoms up in minutes and strokes, and the table by section.",
  ],
  sections: [
    {
      heading: "When do these cuttings come from?",
      paragraphs: [
        "The bit has just entered a new rock at 2,800 m. The geologist wants a sample from there, not from ten metres above, and has to know when it reaches the shaker. This is the lag time, or bottoms up: the volume of the annulus divided by what the pump moves.",
        "In the example on this page, an 8½ inch hole below 9⅝ inch casing, the annulus holds 69.6 m³. A 6 × 12 inch triplex pump at 110 strokes a minute needs 4,391 strokes, or 40 minutes.",
      ],
      formula: [
        "Annulus = π ÷ 4 × (Hole² − Pipe²) × Length",
        "Strokes = Volume ÷ Output for a stroke",
        "Triplex output = 3 × π ÷ 4 × Liner² × Stroke × Efficiency",
      ],
    },
    {
      heading: "Volume of common sizes",
      paragraphs: [
        "Diameters on a rig are in inches nearly everywhere, even when depths are in metres. So this page always takes inches for them.",
      ],
      table: {
        caption: "Volume of hole and annulus",
        head: [
          "Hole or casing bore",
          "Drill pipe",
          "Hole, litres/m",
          "Annulus, litres/m",
          "Annulus, bbl/ft",
        ],
        rows: [
          ["6 in", "3½ in", "18.2", "12.0", "0.0231"],
          ["8½ in", "5 in", "36.6", "23.9", "0.0459"],
          ["8.681 in (9⅝ casing)", "5 in", "38.2", "25.5", "0.0489"],
          ["12¼ in", "5 in", "76.0", "63.4", "0.1215"],
          ["12.415 in (13⅜ casing)", "5 in", "78.1", "65.4", "0.1254"],
          ["17½ in", "5 in", "155.2", "142.5", "0.2732"],
        ],
      },
    },
    {
      heading: "Output of a triplex pump",
      paragraphs: [
        "Count the strokes and you know the volume. The efficiency is best measured by pumping from one tank to another. Most rigs work with 95 to 97%.",
      ],
      table: {
        caption: "Triplex pump with a stroke of 12 inches, 95% efficiency",
        head: ["Liner", "Litres for a stroke", "Barrels for a stroke"],
        rows: [
          ["5 in", "11.0", "0.0692"],
          ["5½ in", "13.3", "0.0837"],
          ["6 in", "15.8", "0.0997"],
          ["6½ in", "18.6", "0.1170"],
          ["7 in", "21.6", "0.1357"],
        ],
      },
    },
    {
      heading: "Wash-out and the real lag",
      paragraphs: [
        "An open hole is rarely as slim as the bit. In soft shale it washes out, and the annulus grows. Enter a percentage for it, or find it out: drop a tracer such as rice or carbide into the string at a connection, count the strokes until it returns, and take off the strokes from surface to bit. If more are needed than calculated, raise the wash-out until both agree.",
        "The table by section also shows how fast the mud climbs. It is slowest where the annulus is widest, and there cuttings drop back first. Real cuttings always lag behind the mud a little. For the pressure of the column, use the [hydrostatic pressure calculator](/tools/hydrostatic-pressure-calculator).",
      ],
    },
  ],
  useCases: [
    "Mud loggers and geologists who time their samples.",
    "Drillers who circulate bottoms up before a trip.",
    "Mud engineers who need the volume in the hole.",
    "Trainees who practise volumes and strokes.",
  ],
  faq: [
    {
      question: "What is the difference between lag and bottoms up?",
      answer:
        "Both mean the time from the bit to the surface. Lag is the word of the mud logger, who waits for a sample. Bottoms up is the driller's word for circulating the annulus once.",
    },
    {
      question: "Do I enter measured or vertical depth?",
      answer:
        "Measured depth, along the hole. Volumes depend on length. For pressure it is the other way round, and the vertical depth counts.",
    },
    {
      question: "Is the steel volume right for filling the hole?",
      answer:
        "It is close but a few percent low, because tool joints and upsets are left out. For trips, use the displacement table of your pipe and a trip tank.",
    },
    {
      question: "Does it work for a duplex pump?",
      answer:
        "Not directly. A duplex pump also fills on the way back, less the rod. Work out its output for a stroke and use the volumes from this page.",
    },
    {
      question: "Can I use it for a casing or cement job?",
      answer:
        "For the volume, yes. Enter the casing as drill pipe, without collars, and the excess as wash-out. Shoe track, slurry yield and spacers need the cementing programme.",
    },
  ],
});
