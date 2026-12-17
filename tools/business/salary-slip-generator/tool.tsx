"use client";

import { DocumentGenerator } from "../_documents/generator";
import { kind } from "./kind";

/** Salary slip generator UI: the shared document generator with a form for pay and deductions. */
const SalarySlipGenerator = () => <DocumentGenerator kind={kind} />;

export default SalarySlipGenerator;
