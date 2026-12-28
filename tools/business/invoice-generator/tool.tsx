"use client";

import { billingKind } from "../_billing/kind";
import { DocumentGenerator } from "../_documents/generator";
import { invoiceToCustoms } from "../commercial-invoice-generator/convert";
import { config } from "./config";

const kind = billingKind(config, [invoiceToCustoms]);

/** Invoice generator UI: the shared document generator set up for invoices in any currency. */
const InvoiceGenerator = () => <DocumentGenerator kind={kind} />;

export default InvoiceGenerator;
