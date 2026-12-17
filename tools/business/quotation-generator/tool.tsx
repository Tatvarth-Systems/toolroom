"use client";

import { DocumentGenerator } from "../_documents/generator";
import { convertTo, tradeKind } from "../_documents/trade";
import { config as invoice } from "../gst-invoice-generator/config";
import { config as proforma } from "../proforma-invoice-generator/config";
import { config } from "./config";

const kind = tradeKind(config, [
  convertTo(invoice, "Make the invoice"),
  convertTo(proforma, "Make a proforma"),
]);

/** Quotation generator UI: the shared document generator set up for quotations, which can become a proforma or an invoice. */
const QuotationGenerator = () => <DocumentGenerator kind={kind} />;

export default QuotationGenerator;
