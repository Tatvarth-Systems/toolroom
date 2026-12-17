import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my challan, and say whether the goods are being sold.",
    "Pick the reason, then fill in your details and where the goods are going.",
    "List the goods with HSN code, quantity and value.",
    "Add the transporter, vehicle number and the e-way bill number if there is one.",
    "Choose three copies under Notes, signature and look, then download or print.",
  ],
  sections: [
    {
      heading: "When goods can travel without an invoice",
      paragraphs: [
        "A tax invoice goes with goods you have sold. For the cases below, rule 55 of the CGST Rules lets you send a delivery challan in its place.",
      ],
      table: {
        caption: "Common reasons for a challan",
        head: ["Reason", "What to do next"],
        rows: [
          [
            "Job work, such as printing, plating or stitching",
            "Get material back within one year, machinery within three",
          ],
          [
            "Goods sent on approval",
            "Invoice when the customer keeps them, or at six months",
          ],
          [
            "Moving stock between your own places in one state, on the same GSTIN",
            "Nothing to invoice, it isn't a sale",
          ],
          [
            "Exhibition, demonstration or repair",
            "Bring the goods back, or invoice what you sell",
          ],
          [
            "Large machine sent in parts",
            "Full invoice before the first part, a challan with each later part",
          ],
          [
            "Liquid gas, quantity not known at dispatch",
            "Invoice once the quantity is measured",
          ],
        ],
      },
    },
    {
      heading: "What rule 55 wants on it",
      paragraphs: [
        "The date and a serial number of up to 16 characters; your name, address and GSTIN; the same for the person receiving the goods, if they are registered; the HSN code and description; the quantity, marked provisional if you aren't sure of it; the taxable value; and a signature. If the goods are being sold, add the tax rate and amount. If they cross a state border, add the place of supply.",
        "People often leave out the value because nothing is being sold. It is still needed, and it decides whether you need an e-way bill. Use what you paid, or what you would charge.",
      ],
    },
    {
      heading: "Three copies, three labels",
      paragraphs: [
        "For a supply of goods, the rule asks for three copies: ORIGINAL FOR CONSIGNEE goes to the receiver, DUPLICATE FOR TRANSPORTER stays with the driver and TRIPLICATE FOR CONSIGNER stays with you. Choose three copies and one PDF holds all of them, each labelled. Having the receiver sign your copy gives you proof of delivery.",
      ],
    },
    {
      heading: "Do you need an e-way bill as well?",
      paragraphs: [
        "Usually, when the goods are worth more than ₹50,000. A challan doesn't replace it. You make the e-way bill on the government's portal, then type its 12-digit number here. Some states set a higher limit for movement within the state, so check yours.",
        "Job work is stricter. If you send goods to a job worker in another state, you need an e-way bill whatever they are worth. The tool reminds you in both cases.",
      ],
    },
    {
      heading: "Job work: keep count of the days",
      paragraphs: [
        "Material sent for job work has to come back, or be sold from the job worker's place, within one year. Machinery gets three years. Moulds, dies, jigs, fixtures and tools have no limit. Miss the date and the law treats it as a sale on the day you sent the goods, so you owe GST from then, with interest.",
        "Ask the job worker to quote your challan number when they return the goods. If part of the goods are sold later, press Make the invoice to bill them without typing it all again.",
      ],
    },
  ],
  useCases: [
    "Garment and packaging units sending material out for stitching or lamination.",
    "Jewellers and furniture shops sending pieces on approval.",
    "Companies moving stock from a factory to a godown in the same state.",
    "Exhibitors carrying display goods to a trade fair.",
    "Service centres sending machines out and back for repair.",
    "Unregistered sellers who want a signed delivery note.",
  ],
  faq: [
    {
      question:
        "Can I use a delivery challan instead of an invoice for a sale?",
      answer:
        "Only in the cases the rules allow, such as when the quantity isn't known until delivery. Issue the tax invoice after delivery. For an ordinary sale, the invoice must be ready before the goods leave.",
    },
    {
      question: "Is a delivery challan needed for job work?",
      answer:
        "Yes. The goods need a document on the road, and you aren't selling them, so a challan is the right one. You also report these challans in form GST ITC-04 if it applies to you.",
    },
    {
      question: "Do I charge GST on a delivery challan?",
      answer:
        "A challan doesn't charge tax. It shows the rate and amount only when the goods are on their way to a buyer. For job work, approval or your own branch, it shows the value alone.",
    },
    {
      question: "Can I send a challan without prices?",
      answer:
        "If you aren't registered for GST, yes. Leave every price blank and the price columns go. If you are registered, rule 55 asks for the taxable value.",
    },
    {
      question: "What about stock sent to my branch in another state?",
      answer:
        "A branch in another state has its own GSTIN, and GST treats the transfer as a supply. That needs a tax invoice, not only a challan.",
    },
    {
      question: "Who signs the delivery challan?",
      answer:
        "You or someone you authorise signs as the sender. The receiver's signature isn't in the rule, but there is a line for it, since it proves that the goods arrived.",
    },
  ],
});
