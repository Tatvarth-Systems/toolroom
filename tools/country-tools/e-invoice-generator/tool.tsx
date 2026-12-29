"use client";

import { DocumentGenerator } from "@/tools/business/_documents/generator";

import { kind } from "./kind";

/** E-invoice generator UI: the shared document generator, with an XRechnung file as its main download. */
const EInvoiceGenerator = () => <DocumentGenerator kind={kind} />;

export default EInvoiceGenerator;
