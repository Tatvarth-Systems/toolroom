"use client";

import { DocumentGenerator } from "../_documents/generator";
import { convertTo, tradeKind } from "../_documents/trade";
import { config as invoice } from "../gst-invoice-generator/config";
import { config } from "./config";

const kind = tradeKind(config, [convertTo(invoice, "Make the invoice")]);

/** Proforma invoice generator UI: the shared document generator set up for proformas, which can become an invoice. */
const ProformaInvoiceGenerator = () => <DocumentGenerator kind={kind} />;

export default ProformaInvoiceGenerator;
