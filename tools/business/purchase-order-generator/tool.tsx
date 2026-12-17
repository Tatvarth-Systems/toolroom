"use client";

import { DocumentGenerator } from "../_documents/generator";
import { tradeKind } from "../_documents/trade";
import { config } from "./config";

const kind = tradeKind(config);

/** Purchase order generator UI: the shared document generator with the visitor as the buyer. */
const PurchaseOrderGenerator = () => <DocumentGenerator kind={kind} />;

export default PurchaseOrderGenerator;
