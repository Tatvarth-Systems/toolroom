"use client";

import { billingKind, convertBilling } from "../_billing/kind";
import { DocumentGenerator } from "../_documents/generator";
import { config as invoice } from "../invoice-generator/config";
import { config } from "./config";

const kind = billingKind(config, [convertBilling(invoice, "Make the invoice")]);

/** Estimate generator UI: the shared document generator set up for estimates, which can become an invoice. */
const EstimateGenerator = () => <DocumentGenerator kind={kind} />;

export default EstimateGenerator;
