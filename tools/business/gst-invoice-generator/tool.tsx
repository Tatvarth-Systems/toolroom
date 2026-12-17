"use client";

import { DocumentGenerator } from "../_documents/generator";
import { convertTo, tradeKind } from "../_documents/trade";
import { config as creditNote } from "../credit-note-generator/config";
import { config as challan } from "../delivery-challan-generator/config";
import { config as packingSlip } from "../packing-slip-generator/config";
import { invoiceToReceipt } from "../payment-receipt-generator/kind";
import { config } from "./config";

const kind = tradeKind(config, [
  invoiceToReceipt,
  convertTo(packingSlip, "Make a packing slip"),
  convertTo(challan, "Make a delivery challan"),
  convertTo(creditNote, "Make a credit note"),
]);

/** GST invoice generator UI: the shared document generator set up for tax invoices and bills of supply. */
const GstInvoiceGenerator = () => <DocumentGenerator kind={kind} />;

export default GstInvoiceGenerator;
