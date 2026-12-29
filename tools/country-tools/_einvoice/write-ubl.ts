import { encodeXml } from "@/tools/files/_kit/xml";

import type { EAddress, EInvoice, ELine, EParty, ETax } from "./model";

/** Characters that XML 1.0 forbids; they sneak in with text pasted from other programs. */
const FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

type Content = string | readonly Content[];

/** Writes an element with children or text; one without content is left out, because empty elements are errors. */
const tag = (name: string, content: Content, attributes = ""): string => {
  const inside =
    typeof content === "string"
      ? encodeXml(content.replace(FORBIDDEN, "").trim())
      : content.flat(9).filter(Boolean).join("");
  return inside && `<${name}${attributes}>${inside}</${name.split(" ")[0]}>`;
};

/** Writes a plain field. */
const cbc = (name: string, content: string, attributes = ""): string =>
  tag(`cbc:${name}`, content, attributes);

/** Writes a group of fields. */
const cac = (name: string, ...content: readonly string[]): string =>
  tag(`cac:${name}`, content);

/** Writes an amount with its currency. */
const amount = (
  name: string,
  value: number | undefined,
  currency: string,
  decimals = 2,
): string =>
  value === undefined
    ? ""
    : cbc(
        name,
        decimals === 2 ? value.toFixed(2) : String(value),
        ` currencyID="${currency}"`,
      );

/** Writes who runs a tax; everything here is VAT except a national tax number. */
const scheme = (id = "VAT"): string => cac("TaxScheme", cbc("ID", id));

/** Writes a VAT category with its rate and the reason when no VAT is due. */
const category = (name: string, tax: ETax): string =>
  cac(
    name,
    cbc("ID", tax.category),
    tax.rate === undefined ? "" : cbc("Percent", String(tax.rate)),
    cbc("TaxExemptionReason", tax.reason),
    scheme(),
  );

/** Writes a postal address. */
const address = (name: string, where: EAddress): string =>
  cac(
    name,
    cbc("StreetName", where.street),
    cbc("AdditionalStreetName", where.extra),
    cbc("CityName", where.city),
    cbc("PostalZone", where.zip),
    cac("Country", cbc("IdentificationCode", where.country)),
  );

/** Writes the seller or the buyer. */
const party = (who: EParty): string =>
  cac(
    "Party",
    cbc("EndpointID", who.endpoint, ` schemeID="${who.endpointScheme}"`),
    cac("PartyIdentification", cbc("ID", who.id)),
    cac("PartyName", cbc("Name", who.tradeName)),
    address("PostalAddress", who),
    who.vatId && cac("PartyTaxScheme", cbc("CompanyID", who.vatId), scheme()),
    who.taxNumber &&
      cac("PartyTaxScheme", cbc("CompanyID", who.taxNumber), scheme("FC")),
    cac(
      "PartyLegalEntity",
      cbc("RegistrationName", who.name),
      cbc("CompanyID", who.legalId),
    ),
    cac(
      "Contact",
      cbc("Name", who.contact),
      cbc("Telephone", who.phone),
      cbc("ElectronicMail", who.email),
    ),
  );

/** Writes one item. */
const writeLine = (line: ELine, currency: string, credit: boolean): string =>
  cac(
    credit ? "CreditNoteLine" : "InvoiceLine",
    cbc("ID", line.id),
    cbc(
      credit ? "CreditedQuantity" : "InvoicedQuantity",
      String(line.quantity ?? 1),
      ` unitCode="${line.unit}"`,
    ),
    amount("LineExtensionAmount", line.net, currency),
    cac(
      "Item",
      cbc("Description", line.description),
      cbc("Name", line.name),
      cac(
        "ClassifiedTaxCategory",
        cbc("ID", line.category),
        line.rate === undefined ? "" : cbc("Percent", String(line.rate)),
        scheme(),
      ),
    ),
    cac("Price", amount("PriceAmount", line.price, currency, 4)),
  );

/** Puts each element on its own line, so that people can read the file too. */
const indent = (xml: string): string => {
  let depth = 0;
  return xml
    .replace(/(<\/[^>]+>)(?=<)/g, "$1\n")
    .replace(/(<cac:[^>]+>)(?=<)/g, "$1\n")
    .split("\n")
    .map((line) => {
      if (/^<\/cac:/.test(line)) depth -= 1;
      const written = `${"  ".repeat(Math.max(0, depth) + 1)}${line}`;
      if (/^<cac:/.test(line)) depth += 1;
      return written;
    })
    .join("\n");
};

/** Writes an invoice or credit note as UBL, with the elements in the order that the standard fixes. */
export const writeUbl = (invoice: EInvoice): string => {
  const { currency, totals } = invoice;
  const credit = invoice.type === "381";
  const root = credit ? "CreditNote" : "Invoice";
  const body = [
    cbc("CustomizationID", invoice.profile),
    cbc("ProfileID", "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0"),
    cbc("ID", invoice.number),
    cbc("IssueDate", invoice.date),
    credit ? "" : cbc("DueDate", invoice.dueDate),
    cbc(`${root}TypeCode`, invoice.type),
    ...invoice.notes.map((note) => cbc("Note", note)),
    cbc("DocumentCurrencyCode", currency),
    cbc("BuyerReference", invoice.buyerReference),
    cac(
      "InvoicePeriod",
      cbc("StartDate", invoice.from),
      cbc("EndDate", invoice.to),
    ),
    cac("OrderReference", cbc("ID", invoice.order)),
    ...invoice.previous.map((number) =>
      cac(
        "BillingReference",
        cac("InvoiceDocumentReference", cbc("ID", number)),
      ),
    ),
    cac("AccountingSupplierParty", party(invoice.seller)),
    cac("AccountingCustomerParty", party(invoice.buyer)),
    cac(
      "Delivery",
      cbc("ActualDeliveryDate", invoice.deliveryDate),
      cac("DeliveryLocation", address("Address", invoice.shipTo)),
      cac("DeliveryParty", cac("PartyName", cbc("Name", invoice.shipTo.name))),
    ),
    ...invoice.accounts.map((account) =>
      cac(
        "PaymentMeans",
        cbc("PaymentMeansCode", invoice.paymentCode),
        cbc("PaymentID", invoice.paymentReference),
        cac(
          "PayeeFinancialAccount",
          cbc("ID", account.iban),
          cbc("Name", account.name),
          cac("FinancialInstitutionBranch", cbc("ID", account.bic)),
        ),
      ),
    ),
    cac("PaymentTerms", cbc("Note", invoice.terms)),
    ...invoice.adjustments.map((item) =>
      cac(
        "AllowanceCharge",
        cbc("ChargeIndicator", String(item.charge)),
        cbc("AllowanceChargeReason", item.reason),
        amount("Amount", item.amount, currency),
        cac(
          "TaxCategory",
          cbc("ID", item.category),
          item.rate === undefined ? "" : cbc("Percent", String(item.rate)),
          scheme(),
        ),
      ),
    ),
    cac(
      "TaxTotal",
      amount("TaxAmount", totals.tax, currency),
      ...invoice.taxes.map((tax) =>
        cac(
          "TaxSubtotal",
          amount("TaxableAmount", tax.base, currency),
          amount("TaxAmount", tax.amount, currency),
          category("TaxCategory", tax),
        ),
      ),
    ),
    cac(
      "LegalMonetaryTotal",
      amount("LineExtensionAmount", totals.lines, currency),
      amount("TaxExclusiveAmount", totals.net, currency),
      amount("TaxInclusiveAmount", totals.gross, currency),
      amount("AllowanceTotalAmount", totals.allowances, currency),
      amount("ChargeTotalAmount", totals.charges, currency),
      amount("PrepaidAmount", totals.paid, currency),
      amount("PayableAmount", totals.due, currency),
    ),
    ...invoice.lines.map((line) => writeLine(line, currency, credit)),
  ].join("");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="urn:oasis:names:specification:ubl:schema:xsd:${root}-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">`,
    indent(body),
    `</${root}>`,
    "",
  ].join("\n");
};
