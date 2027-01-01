import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the original photos from the phone and drop them here.",
    "See which photos have a location. The others are listed as well.",
    "Sort by time or by file name.",
    "Save the sheet as Excel or CSV for your report.",
    "Save a KMZ to see the photos on the map in Google Earth.",
  ],
  sections: [
    {
      heading: "Back from the site with 60 photos",
      paragraphs: [
        "The report asks where each photo was taken. Your phone has noted it, along with the time and the direction it was facing. This page reads that from every photo and writes one table: number, file name, time, latitude, longitude, height and direction.",
        "The numbers in the table are the same as on the map, so photo 14 in the report is point 14 in Google Earth. Photos without a location stay in the table with empty columns, and you can see that nothing got lost.",
      ],
    },
    {
      heading: "KML, KMZ or Excel?",
      paragraphs: [
        "The three files answer different questions, and you can save all of them from the same photos.",
      ],
      table: {
        caption: "Which file to save",
        head: ["File", "What is in it", "Good for"],
        rows: [
          ["Excel or CSV", "One row for each photo", "Reports and registers"],
          ["KML", "Points with name and time", "A quick look in Google Earth"],
          [
            "KMZ",
            "Points and a small copy of each photo",
            "Sending the visit to someone else",
          ],
        ],
      },
    },
    {
      heading: "Why a photo has no location",
      paragraphs: [
        "WhatsApp and most messengers remove the location when they send a picture. Ask for the original by cable, by cloud folder, or sent as a document. Screenshots and edited copies often have none either.",
        "Otherwise the camera wasn't allowed to use the location. On Android, open the camera settings and switch on location tags. On an iPhone, look under Settings, Privacy & Security, Location Services, Camera. Phones also need a moment outdoors: a photo taken right after leaving a building may carry the last place where the phone had a signal.",
      ],
    },
    {
      heading: "Before you pass the file on",
      paragraphs: [
        "A location in a photo is exact enough to find a house. Remove photos taken at home or on private land before you send the KMZ. The small copies inside it hold no camera details, but the points say where they were taken.",
        "Many plants and depots don't allow photos or location services at all, and those rules apply to the files as well. The page reads your photos on your device and uploads nothing. To clean a single picture before sharing, use the [image metadata remover](/tools/image-metadata-remover). To turn a position into a km reading, use the [chainage calculator](/tools/chainage-calculator).",
      ],
    },
  ],
  useCases: [
    "Officers who add photo locations to an inspection report.",
    "Contractors who prove where and when work was done.",
    "Right-of-way teams that map new buildings after a visit.",
    "Surveyors and students who collect field photos.",
  ],
  faq: [
    {
      question: "Do my photos get uploaded?",
      answer:
        "No. They are opened by your browser on your own device. The page needs the internet only to load its own code, never for your photos.",
    },
    {
      question: "Does it read photos from an iPhone?",
      answer:
        "Yes, HEIC files too. If your computer turned them into JPG while copying, the location is normally kept.",
    },
    {
      question: "Is the time in the table correct?",
      answer:
        "It is the time that the phone showed when the photo was taken, without a time zone. A camera with a wrong clock writes a wrong time.",
    },
    {
      question: "How exact is the location?",
      answer:
        "About 5 m outdoors with a newer phone, and 50 m or more inside buildings. If the phone noted how sure it was, the table shows that in the column Accuracy.",
    },
    {
      question: "Can I place the photos on my own map?",
      answer:
        "Yes. Save the KML or CSV and open it in QGIS, Google My Maps or the program you use. With the KML converter you can also make GeoJSON or GPX.",
    },
  ],
});
