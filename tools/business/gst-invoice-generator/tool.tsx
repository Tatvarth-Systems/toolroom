"use client";

import { DocumentGenerator } from "../_documents/generator";
import { config } from "./config";

/** GST invoice generator UI: the shared document generator set up for tax invoices and bills of supply. */
const GstInvoiceGenerator = () => <DocumentGenerator config={config} />;

export default GstInvoiceGenerator;
