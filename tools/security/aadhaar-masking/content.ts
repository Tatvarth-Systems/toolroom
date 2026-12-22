import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo or scan of the Aadhaar on the page.",
    "Press First 8 digits, then drag the cover over the number and pull its corner until it fits.",
    "Do the same for the Virtual ID and the QR code, on the front and on the back.",
    "Check that only the last 4 digits can be read, then save the picture.",
    "Send the masked file and keep the original to yourself.",
  ],
  sections: [
    {
      heading: "What a masked Aadhaar is",
      paragraphs: [
        "UIDAI, which issues the Aadhaar, describes a masked Aadhaar as one where the first 8 digits are replaced by XXXX XXXX and only the last 4 can be seen. Your name, photo and address stay readable, so it still shows who you are. What's missing is the full number, which is what you don't want lying around in other people's phones and folders.",
        "If you can log in with your registered mobile number, download the official version: choose the masked option when you get your e-Aadhaar from the UIDAI website. It is a signed document, so it is the better choice for anything formal. This page is for the other cases: when you have only the card, a scan or a photo of it, or when someone sent you a copy and you want to store it with the number hidden.",
      ],
    },
    {
      heading: "Three places to cover",
      paragraphs: [
        "Many people hide the number on the front and forget the rest. The same number is usually printed on the back as well, and on the long letter it appears several times.",
      ],
      table: {
        caption: "What to hide on an Aadhaar",
        head: ["Part", "What it gives away"],
        rows: [
          [
            "First 8 digits of the number",
            "With the last 4, the full Aadhaar number",
          ],
          [
            "Virtual ID (VID), 16 digits",
            "Can be used in place of the number until you make a new one",
          ],
          [
            "QR code",
            "Name, address, gender, birth date, photo and the last 4 digits",
          ],
        ],
      },
    },
    {
      heading: "When to leave the QR code visible",
      paragraphs: [
        "The QR code is there so that others can check with the official app that the card is genuine. If a bank or an office wants to do that, it needs the code. In that case show the card or the official masked e-Aadhaar in person rather than sending a picture around.",
        "For a hotel, a society gate or a courier that only wants something for its files, nobody will scan the code. Cover it, because anybody with the picture can.",
      ],
    },
    {
      heading: "Hidden for good",
      paragraphs: [
        "The covers are painted into the picture and saved as a new file. There is no layer that can be moved aside, as in some PDF and photo editors. The location and date that your phone stored in the photo are gone too.",
        "To go one step further, write on the copy whom it is for. The [ID Card Watermark](/tools/id-card-watermark) tool does that, and it can open the file you saved here.",
      ],
    },
  ],
  useCases: [
    "Sending an ID to a hotel, a landlord or a housing society.",
    "Storing copies of staff or tenant documents without the full number.",
    "Hiding the number on an old scan before it goes into cloud storage.",
    "Sharing a family member's Aadhaar over a chat app.",
  ],
  faq: [
    {
      question: "Is my Aadhaar uploaded to a server?",
      answer:
        "No. The picture is opened, covered and saved by your browser. You can switch off your internet connection once the page has loaded and it still works.",
    },
    {
      question: "Will a masked Aadhaar be accepted everywhere?",
      answer:
        "Not everywhere. It is meant for cases where only your identity is to be shown. Some services, such as those that pay out benefits, need the full number. Ask before you send it.",
    },
    {
      question: "Is this the same as the masked Aadhaar from UIDAI?",
      answer:
        "It looks alike, but the official one is a digitally signed PDF from UIDAI and this is a covered picture. If somebody insists on the official document, download it from the UIDAI website.",
    },
    {
      question: "Does the tool find the number by itself?",
      answer:
        "No, you place the covers. Reading numbers from photos goes wrong with glare, folds and slanted pictures, and one missed line would defeat the purpose.",
    },
    {
      question: "Can I mask a PDF?",
      answer:
        "Not directly. Take a screenshot of the page, or export it as a picture, and open that here.",
    },
  ],
});
