"use client";

import { DocumentGenerator } from "../_documents/generator";
import { kind } from "./kind";

/** Commercial invoice generator UI: the shared document generator set up for customs. */
const CommercialInvoiceGenerator = () => <DocumentGenerator kind={kind} />;

export default CommercialInvoiceGenerator;
