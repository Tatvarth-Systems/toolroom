"use client";

import { DocumentGenerator } from "../_documents/generator";
import { kind } from "./kind";

/** Rent receipt generator UI: the shared document generator with a receipt for each month. */
const RentReceiptGenerator = () => <DocumentGenerator kind={kind} />;

export default RentReceiptGenerator;
