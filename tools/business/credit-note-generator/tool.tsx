"use client";

import { DocumentGenerator } from "../_documents/generator";
import { tradeKind } from "../_documents/trade";
import { config } from "./config";

const kind = tradeKind(config);

/** Credit note generator UI: the shared document generator set up for credit and debit notes. */
const CreditNoteGenerator = () => <DocumentGenerator kind={kind} />;

export default CreditNoteGenerator;
