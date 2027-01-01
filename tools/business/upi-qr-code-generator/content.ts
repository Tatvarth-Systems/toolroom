import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type your UPI ID exactly as your payment app shows it.",
    "Add your name or your shop's name.",
    "Enter an amount to fix the price, or leave it blank so the customer types it.",
    "Scan the code with your own phone to check it, then download or print.",
  ],
  sections: [
    {
      heading: "Fixed amount or open amount",
      paragraphs: [
        "A code with no amount works for anything you sell, so it suits a shop counter, a stall or a donation box. A code with an amount saves the customer typing and saves you from short payments, so it suits invoices, event tickets and fees. Make a new one for each price.",
      ],
      table: {
        caption: "Which kind of code to use",
        head: ["Use", "Amount", "Note"],
        rows: [
          ["Shop counter or delivery bag", "Leave blank", "Leave blank"],
          ["One invoice", "Balance due", "Invoice number"],
          ["Class or society fee", "The fee", "Month or flat number"],
          ["Donations", "Leave blank", "Name of the cause"],
        ],
      },
    },
    {
      heading: "What is inside the code",
      paragraphs: [
        "A UPI QR code holds a short payment link and nothing else. It follows the format published by NPCI, which runs UPI, so any UPI app should be able to read it: Google Pay, PhonePe, Paytm, BHIM or your bank's own app. The code has no expiry date and doesn't pass through ToolRoom. Money goes straight from the customer's bank to yours.",
      ],
      formula: ["upi://pay?pa=yourshop@bank&pn=Your%20Shop&am=250.00&cu=INR"],
    },
    {
      heading: "Printing it so it scans first time",
      paragraphs: [
        "Print it at least 3 cm wide for a bill, and 10 cm or more for a counter where people stand back. Keep the white border: scanners use it to find the code. Black on white works best. If you laminate it, choose a matt finish, because glare from shop lights is a common reason a scan fails.",
        "The SVG file stays sharp at any size, so send that one to a printer making a board or sticker.",
      ],
    },
    {
      heading: "Staying safe with payment codes",
      paragraphs: [
        "Scanning a code is only ever for paying. Nobody needs to scan anything or enter a UPI PIN to receive money, so treat any such request as a scam.",
        "At a counter, look at your printed code now and then to make sure nobody has pasted another one over it. Confirm payments in your own app or bank message, not from a screenshot on the customer's phone.",
      ],
    },
    {
      heading: "Payment links on a phone",
      paragraphs: [
        "Copy payment link gives you the same link as text. On a phone with a UPI app, opening it goes to the payment screen. Many chat apps don't make these links tappable, so on WhatsApp the PNG picture is usually the better choice. Apps limit payments from a saved picture, often to ₹2,000. For more, send your UPI ID as text, or let the customer scan the code from another screen.",
        "Sending a bill as well? The [GST invoice generator](/tools/gst-invoice-generator) puts a code for the exact balance on the invoice.",
      ],
    },
  ],
  useCases: [
    "Small shops and stalls that want a clean code with their own name on it.",
    "Freelancers adding a payment code to an invoice or email.",
    "Tutors and housing societies collecting a fixed monthly fee.",
    "Event organisers printing one code for each ticket price.",
    "Charities and temples taking donations of any amount.",
  ],
  faq: [
    {
      question: "Is this UPI QR code free to use for business?",
      answer:
        "Yes, the code is free and there is no limit on how many you make. Whether your bank treats payments as personal or business depends on your account, so ask your bank or payment app if you take payments often.",
    },
    {
      question: "Does the QR code expire?",
      answer:
        "No. It works for as long as the UPI ID inside it is active. If you change banks or your UPI ID, make a new code and replace the old one.",
    },
    {
      question: "Can the customer change the amount?",
      answer:
        "If you set an amount, UPI apps normally show it as fixed. Still check what arrived before you hand over the goods, because you can't control the app on the customer's phone.",
    },
    {
      question: "Where do I find my UPI ID?",
      answer:
        "Open your payment app and tap your profile or picture. It looks like name@bank or number@bank. Some apps give you several, and any active one works.",
    },
    {
      question: "Why does the app show a different name from mine?",
      answer:
        "Since the end of June 2025, UPI apps have to show the name registered with the bank for payments to people and small merchants, not the one in the code. Payers can then see who really gets the money.",
    },
    {
      question: "Is my UPI ID sent anywhere?",
      answer:
        "No. The code is drawn in your browser. ToolRoom never sees your UPI ID, the amounts or the payments.",
    },
  ],
});
