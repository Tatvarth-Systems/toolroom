"use client";

import { DocumentGenerator } from "../_documents/generator";
import { kind } from "./kind";

/** Payment receipt generator UI: the shared document generator with a short form for money received. */
const PaymentReceiptGenerator = () => <DocumentGenerator kind={kind} />;

export default PaymentReceiptGenerator;
