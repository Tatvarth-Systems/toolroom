"use client";

import { DocumentGenerator } from "../_documents/generator";
import { kind } from "./kind";

/** Expense report generator UI: the shared document generator with a form for an employee's claim. */
const ExpenseReportGenerator = () => <DocumentGenerator kind={kind} />;

export default ExpenseReportGenerator;
