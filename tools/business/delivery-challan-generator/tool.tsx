"use client";

import { DocumentGenerator } from "../_documents/generator";
import { convertTo, tradeKind } from "../_documents/trade";
import { config as invoice } from "../gst-invoice-generator/config";
import { challanToInvoice, config } from "./config";

const kind = tradeKind(config, [
  convertTo(invoice, "Make the invoice", challanToInvoice),
]);

/** Delivery challan generator UI: the shared document generator set up for challans, which can become an invoice. */
const DeliveryChallanGenerator = () => <DocumentGenerator kind={kind} />;

export default DeliveryChallanGenerator;
