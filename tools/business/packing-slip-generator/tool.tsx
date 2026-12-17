"use client";

import { DocumentGenerator } from "../_documents/generator";
import { tradeKind } from "../_documents/trade";
import { config } from "./config";

const kind = tradeKind(config);

/** Packing slip generator UI: the shared document generator set up for boxes and weights, with no prices. */
const PackingSlipGenerator = () => <DocumentGenerator kind={kind} />;

export default PackingSlipGenerator;
