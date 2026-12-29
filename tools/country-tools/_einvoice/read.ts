import {
  parseXml,
  readAttribute,
  textOf,
  type XmlNode,
} from "@/tools/files/_kit/xml";

import type {
  EAddress,
  EAdjustment,
  EAttachment,
  EInvoice,
  ELine,
  EParty,
  ETax,
} from "./model";

type Node = XmlNode | undefined;

/** Lists the elements with one of some names directly in another. */
const all = (node: Node, ...names: string[]): XmlNode[] =>
  (node?.children ?? []).filter(
    (child): child is XmlNode =>
      typeof child !== "string" && names.includes(child.name),
  );

/** Follows a path of names; a step may offer several with |, because ZUGFeRD 1.0 used other ones. */
const at = (node: Node, ...path: string[]): Node =>
  path.reduce<Node>(
    (current, step) => all(current, ...step.split("|"))[0],
    node,
  );

/** Reads the text at the end of a path. */
const text = (node: Node, ...path: string[]): string => {
  const found = at(node, ...path);
  return found ? textOf(found).trim() : "";
};

/** Reads a number at the end of a path, or in the element itself. */
const number = (node: Node, ...path: string[]): number | undefined => {
  const written = text(node, ...path);
  const value = Number(written);
  return written !== "" && Number.isFinite(value) ? value : undefined;
};

/** Reads a date as YYYY-MM-DD, whichever way it is written. */
const date = (node: Node, ...path: string[]): string => {
  const written = text(node, ...path);
  const short = /^(\d{4})(\d\d)(\d\d)$/.exec(written);
  return short
    ? short.slice(1).join("-")
    : (/^\d{4}-\d\d-\d\d/.exec(written)?.[0] ?? "");
};

/** Takes the code out of a UBL note such as "#ADU#Thank you". */
const plainNote = (note: string): string => note.replace(/^#[A-Z]{3}#/, "");

/** Reads a party of a UBL invoice. */
const ublParty = (party: Node): EParty => {
  const address = at(party, "PostalAddress");
  const taxes = all(party, "PartyTaxScheme");
  /** Finds the number registered under a tax scheme. */
  const taxId = (vat: boolean): string =>
    text(
      taxes.find(
        (tax) => (text(tax, "TaxScheme", "ID").toUpperCase() === "VAT") === vat,
      ),
      "CompanyID",
    );
  const legal = text(party, "PartyLegalEntity", "RegistrationName");
  const trade = text(party, "PartyName", "Name");
  const endpoint = at(party, "EndpointID");
  return {
    id: text(party, "PartyIdentification", "ID"),
    name: legal || trade,
    tradeName: legal && trade !== legal ? trade : "",
    street: text(address, "StreetName"),
    extra: [
      text(address, "AdditionalStreetName"),
      text(address, "AddressLine", "Line"),
    ]
      .filter(Boolean)
      .join(", "),
    zip: text(address, "PostalZone"),
    city: text(address, "CityName"),
    region: text(address, "CountrySubentity"),
    country: text(address, "Country", "IdentificationCode"),
    vatId: taxId(true),
    taxNumber: taxId(false),
    legalId: text(party, "PartyLegalEntity", "CompanyID"),
    endpoint: endpoint ? textOf(endpoint).trim() : "",
    endpointScheme: (endpoint && readAttribute(endpoint, "schemeID")) ?? "",
    contact: text(party, "Contact", "Name"),
    phone: text(party, "Contact", "Telephone"),
    email: text(party, "Contact", "ElectronicMail"),
  };
};

/** Reads the discounts and charges of a UBL invoice or line. */
const ublAdjustments = (node: Node): EAdjustment[] =>
  all(node, "AllowanceCharge").map((item) => ({
    charge: text(item, "ChargeIndicator") === "true",
    amount: number(item, "Amount") ?? 0,
    percent: number(item, "MultiplierFactorNumeric"),
    reason: text(item, "AllowanceChargeReason"),
    category: text(item, "TaxCategory", "ID"),
    rate: number(item, "TaxCategory", "Percent"),
  }));

/** Reads one item of a UBL invoice or credit note. */
const ublLine = (line: XmlNode): ELine => {
  const quantity = at(line, "InvoicedQuantity|CreditedQuantity");
  const tax = at(line, "Item", "ClassifiedTaxCategory");
  return {
    id: text(line, "ID"),
    name: text(line, "Item", "Name"),
    description: text(line, "Item", "Description"),
    note: text(line, "Note"),
    quantity: number(line, "InvoicedQuantity|CreditedQuantity"),
    unit: (quantity && readAttribute(quantity, "unitCode")) ?? "",
    price: number(line, "Price", "PriceAmount"),
    priceBase: number(line, "Price", "BaseQuantity"),
    net: number(line, "LineExtensionAmount"),
    category: text(tax, "ID"),
    rate: number(tax, "Percent"),
    from: date(line, "InvoicePeriod", "StartDate"),
    to: date(line, "InvoicePeriod", "EndDate"),
    adjustments: ublAdjustments(line),
  };
};

/** Reads a file or link that is attached to a UBL invoice. */
const ublAttachment = (node: XmlNode): EAttachment[] => {
  const file = at(node, "Attachment", "EmbeddedDocumentBinaryObject");
  const url = text(node, "Attachment", "ExternalReference", "URI");
  if (!file && !url) return [];
  return [
    {
      name: (file && readAttribute(file, "filename")) || text(node, "ID"),
      description: text(node, "DocumentDescription"),
      mime: (file && readAttribute(file, "mimeCode")) ?? "",
      data: file ? textOf(file).replace(/\s/g, "") : "",
      url,
    },
  ];
};

/** Reads an invoice or credit note in UBL. */
const readUbl = (root: XmlNode): EInvoice => {
  const currency = text(root, "DocumentCurrencyCode");
  const totals = at(root, "LegalMonetaryTotal");
  // A second total may repeat the VAT in another currency; only the first kind has a breakdown.
  const taxTotals = all(root, "TaxTotal");
  const taxTotal =
    taxTotals.find((total) => at(total, "TaxSubtotal")) ?? taxTotals[0];
  const means = all(root, "PaymentMeans");
  const delivery = at(root, "Delivery");
  const shipAddress = at(delivery, "DeliveryLocation", "Address");
  return {
    syntax: "UBL",
    profile: text(root, "CustomizationID"),
    type: text(root, "InvoiceTypeCode|CreditNoteTypeCode"),
    number: text(root, "ID"),
    date: date(root, "IssueDate"),
    dueDate: date(root, "DueDate") || date(means[0], "PaymentDueDate"),
    deliveryDate: date(delivery, "ActualDeliveryDate"),
    from: date(root, "InvoicePeriod", "StartDate"),
    to: date(root, "InvoicePeriod", "EndDate"),
    currency,
    buyerReference: text(root, "BuyerReference"),
    order: text(root, "OrderReference", "ID"),
    contract: text(root, "ContractDocumentReference", "ID"),
    project: text(root, "ProjectReference", "ID"),
    previous: all(root, "BillingReference")
      .map((node) => text(node, "InvoiceDocumentReference", "ID"))
      .filter(Boolean),
    notes: all(root, "Note")
      .map((note) => plainNote(textOf(note).trim()))
      .filter(Boolean),
    seller: ublParty(at(root, "AccountingSupplierParty", "Party")),
    buyer: ublParty(at(root, "AccountingCustomerParty", "Party")),
    payee: text(root, "PayeeParty", "PartyName", "Name"),
    shipTo: {
      name: text(delivery, "DeliveryParty", "PartyName", "Name"),
      street: text(shipAddress, "StreetName"),
      extra: text(shipAddress, "AdditionalStreetName"),
      zip: text(shipAddress, "PostalZone"),
      city: text(shipAddress, "CityName"),
      country: text(shipAddress, "Country", "IdentificationCode"),
    },
    paymentCode: text(means[0], "PaymentMeansCode"),
    paymentReference: text(means[0], "PaymentID"),
    accounts: means.flatMap((node) => {
      const account = at(node, "PayeeFinancialAccount");
      return account
        ? [
            {
              iban: text(account, "ID"),
              name: text(account, "Name"),
              bic: text(account, "FinancialInstitutionBranch", "ID"),
            },
          ]
        : [];
    }),
    debitIban: text(means[0], "PaymentMandate", "PayerFinancialAccount", "ID"),
    mandate: text(means[0], "PaymentMandate", "ID"),
    terms: all(root, "PaymentTerms")
      .map((node) => text(node, "Note"))
      .filter(Boolean)
      .join("\n"),
    adjustments: ublAdjustments(root),
    taxes: all(taxTotal, "TaxSubtotal").map((row) => ({
      category: text(row, "TaxCategory", "ID"),
      rate: number(row, "TaxCategory", "Percent"),
      base: number(row, "TaxableAmount"),
      amount: number(row, "TaxAmount"),
      reason: text(row, "TaxCategory", "TaxExemptionReason"),
    })),
    totals: {
      lines: number(totals, "LineExtensionAmount"),
      allowances: number(totals, "AllowanceTotalAmount"),
      charges: number(totals, "ChargeTotalAmount"),
      net: number(totals, "TaxExclusiveAmount"),
      tax: number(taxTotal, "TaxAmount"),
      gross: number(totals, "TaxInclusiveAmount"),
      paid: number(totals, "PrepaidAmount"),
      rounding: number(totals, "PayableRoundingAmount"),
      due: number(totals, "PayableAmount"),
    },
    lines: all(root, "InvoiceLine", "CreditNoteLine").map(ublLine),
    attachments: all(root, "AdditionalDocumentReference").flatMap(
      ublAttachment,
    ),
  };
};

/** Reads a party of a CII invoice. */
const ciiParty = (party: Node): EParty => {
  const address = at(party, "PostalTradeAddress");
  const contact = at(party, "DefinedTradeContact");
  const endpoint = at(party, "URIUniversalCommunication", "URIID");
  const registrations = all(party, "SpecifiedTaxRegistration").flatMap((node) =>
    all(node, "ID"),
  );
  /** Finds the number registered under a scheme: VA for VAT and FC for the tax office. */
  const taxId = (scheme: string): string => {
    const found = registrations.find(
      (node) => readAttribute(node, "schemeID") === scheme,
    );
    return found ? textOf(found).trim() : "";
  };
  return {
    id: text(party, "ID|GlobalID"),
    name: text(party, "Name"),
    tradeName: text(party, "SpecifiedLegalOrganization", "TradingBusinessName"),
    street: text(address, "LineOne"),
    extra: [text(address, "LineTwo"), text(address, "LineThree")]
      .filter(Boolean)
      .join(", "),
    zip: text(address, "PostcodeCode"),
    city: text(address, "CityName"),
    region: text(address, "CountrySubDivisionName"),
    country: text(address, "CountryID"),
    vatId: taxId("VA"),
    taxNumber: taxId("FC"),
    legalId: text(party, "SpecifiedLegalOrganization", "ID"),
    endpoint: endpoint ? textOf(endpoint).trim() : "",
    endpointScheme: (endpoint && readAttribute(endpoint, "schemeID")) ?? "",
    contact: text(contact, "PersonName") || text(contact, "DepartmentName"),
    phone: text(contact, "TelephoneUniversalCommunication", "CompleteNumber"),
    email: text(contact, "EmailURIUniversalCommunication", "URIID"),
  };
};

/** Keeps only the address of a party. */
const addressOf = (party: EParty): EAddress => ({
  name: party.name,
  street: party.street,
  extra: party.extra,
  zip: party.zip,
  city: party.city,
  country: party.country,
});

/** Reads the discounts and charges of a CII invoice or line. */
const ciiAdjustments = (node: Node): EAdjustment[] =>
  all(node, "SpecifiedTradeAllowanceCharge").map((item) => ({
    charge: text(item, "ChargeIndicator") === "true",
    amount: number(item, "ActualAmount") ?? 0,
    percent: number(item, "CalculationPercent"),
    reason: text(item, "Reason"),
    category: text(item, "CategoryTradeTax", "CategoryCode"),
    rate: number(
      item,
      "CategoryTradeTax",
      "RateApplicablePercent|ApplicablePercent",
    ),
  }));

/** Reads one item of a CII invoice. */
const ciiLine = (line: XmlNode): ELine => {
  const price = at(
    line,
    "SpecifiedLineTradeAgreement|SpecifiedSupplyChainTradeAgreement",
    "NetPriceProductTradePrice",
  );
  const quantity = at(
    line,
    "SpecifiedLineTradeDelivery|SpecifiedSupplyChainTradeDelivery",
    "BilledQuantity",
  );
  const settlement = at(
    line,
    "SpecifiedLineTradeSettlement|SpecifiedSupplyChainTradeSettlement",
  );
  const period = at(settlement, "BillingSpecifiedPeriod");
  const tax = at(settlement, "ApplicableTradeTax");
  return {
    id: text(line, "AssociatedDocumentLineDocument", "LineID"),
    name: text(line, "SpecifiedTradeProduct", "Name"),
    description: text(line, "SpecifiedTradeProduct", "Description"),
    note: text(
      line,
      "AssociatedDocumentLineDocument",
      "IncludedNote",
      "Content",
    ),
    quantity: number(quantity),
    unit: (quantity && readAttribute(quantity, "unitCode")) ?? "",
    price: number(price, "ChargeAmount"),
    priceBase: number(price, "BasisQuantity"),
    net: number(
      settlement,
      "SpecifiedTradeSettlementLineMonetarySummation|SpecifiedTradeSettlementMonetarySummation",
      "LineTotalAmount",
    ),
    category: text(tax, "CategoryCode"),
    rate: number(tax, "RateApplicablePercent|ApplicablePercent"),
    from: date(period, "StartDateTime", "DateTimeString"),
    to: date(period, "EndDateTime", "DateTimeString"),
    adjustments: ciiAdjustments(settlement),
  };
};

/** Reads a file or link that is attached to a CII invoice. */
const ciiAttachment = (node: XmlNode): EAttachment[] => {
  const file = at(node, "AttachmentBinaryObject");
  const url = text(node, "URIID");
  if (!file && !url) return [];
  return [
    {
      name:
        (file && readAttribute(file, "filename")) ||
        text(node, "IssuerAssignedID"),
      description: text(node, "Name"),
      mime: (file && readAttribute(file, "mimeCode")) ?? "",
      data: file ? textOf(file).replace(/\s/g, "") : "",
      url,
    },
  ];
};

/** Reads an invoice in CII, the language of ZUGFeRD and Factur-X. */
const readCii = (root: XmlNode): EInvoice => {
  const context = at(
    root,
    "ExchangedDocumentContext|SpecifiedExchangedDocumentContext",
  );
  const head = at(root, "ExchangedDocument|HeaderExchangedDocument");
  const trade = at(
    root,
    "SupplyChainTradeTransaction|SpecifiedSupplyChainTradeTransaction",
  );
  const agreement = at(
    trade,
    "ApplicableHeaderTradeAgreement|ApplicableSupplyChainTradeAgreement",
  );
  const delivery = at(
    trade,
    "ApplicableHeaderTradeDelivery|ApplicableSupplyChainTradeDelivery",
  );
  const settlement = at(
    trade,
    "ApplicableHeaderTradeSettlement|ApplicableSupplyChainTradeSettlement",
  );
  const totals = at(
    settlement,
    "SpecifiedTradeSettlementHeaderMonetarySummation|SpecifiedTradeSettlementMonetarySummation",
  );
  const currency = text(settlement, "InvoiceCurrencyCode");
  const means = all(settlement, "SpecifiedTradeSettlementPaymentMeans");
  const terms = all(settlement, "SpecifiedTradePaymentTerms");
  const period = at(settlement, "BillingSpecifiedPeriod");
  // The VAT may be given a second time in the currency of the tax office.
  const taxAmounts = all(totals, "TaxTotalAmount");
  const taxAmount =
    taxAmounts.find((node) => readAttribute(node, "currencyID") === currency) ??
    taxAmounts[0];
  return {
    syntax: "CII",
    profile: text(context, "GuidelineSpecifiedDocumentContextParameter", "ID"),
    type: text(head, "TypeCode"),
    number: text(head, "ID"),
    date: date(head, "IssueDateTime", "DateTimeString"),
    dueDate:
      terms
        .map((term) => date(term, "DueDateDateTime", "DateTimeString"))
        .find(Boolean) ?? "",
    deliveryDate: date(
      delivery,
      "ActualDeliverySupplyChainEvent",
      "OccurrenceDateTime",
      "DateTimeString",
    ),
    from: date(period, "StartDateTime", "DateTimeString"),
    to: date(period, "EndDateTime", "DateTimeString"),
    currency,
    buyerReference: text(agreement, "BuyerReference"),
    order: text(
      agreement,
      "BuyerOrderReferencedDocument",
      "IssuerAssignedID|ID",
    ),
    contract: text(
      agreement,
      "ContractReferencedDocument",
      "IssuerAssignedID|ID",
    ),
    project: text(agreement, "SpecifiedProcuringProject", "ID"),
    previous: all(settlement, "InvoiceReferencedDocument")
      .map((node) => text(node, "IssuerAssignedID"))
      .filter(Boolean),
    notes: all(head, "IncludedNote")
      .map((note) => text(note, "Content"))
      .filter(Boolean),
    seller: ciiParty(at(agreement, "SellerTradeParty")),
    buyer: ciiParty(at(agreement, "BuyerTradeParty")),
    payee: text(settlement, "PayeeTradeParty", "Name"),
    shipTo: addressOf(ciiParty(at(delivery, "ShipToTradeParty"))),
    paymentCode: text(means[0], "TypeCode"),
    paymentReference: text(settlement, "PaymentReference"),
    accounts: means.flatMap((node) => {
      const account = at(node, "PayeePartyCreditorFinancialAccount");
      return account
        ? [
            {
              iban: text(account, "IBANID") || text(account, "ProprietaryID"),
              name: text(account, "AccountName"),
              bic: text(
                node,
                "PayeeSpecifiedCreditorFinancialInstitution",
                "BICID",
              ),
            },
          ]
        : [];
    }),
    debitIban: text(means[0], "PayerPartyDebtorFinancialAccount", "IBANID"),
    mandate:
      terms.map((term) => text(term, "DirectDebitMandateID")).find(Boolean) ??
      "",
    terms: terms
      .map((term) => text(term, "Description"))
      .filter(Boolean)
      .join("\n"),
    adjustments: ciiAdjustments(settlement),
    taxes: all(settlement, "ApplicableTradeTax").map((row): ETax => ({
      category: text(row, "CategoryCode"),
      rate: number(row, "RateApplicablePercent|ApplicablePercent"),
      base: number(row, "BasisAmount"),
      amount: number(row, "CalculatedAmount"),
      reason: text(row, "ExemptionReason"),
    })),
    totals: {
      lines: number(totals, "LineTotalAmount"),
      allowances: number(totals, "AllowanceTotalAmount"),
      charges: number(totals, "ChargeTotalAmount"),
      net: number(totals, "TaxBasisTotalAmount"),
      tax: number(taxAmount),
      gross: number(totals, "GrandTotalAmount"),
      paid: number(totals, "TotalPrepaidAmount"),
      rounding: number(totals, "RoundingAmount"),
      due: number(totals, "DuePayableAmount"),
    },
    lines: all(trade, "IncludedSupplyChainTradeLineItem").map(ciiLine),
    attachments: all(agreement, "AdditionalReferencedDocument").flatMap(
      ciiAttachment,
    ),
  };
};

/** What came of reading a file. */
export type ReadResult =
  { ok: true; invoice: EInvoice } | { ok: false; message: string };

const NOT_XML =
  "This XML is damaged or cut off. Ask the sender for the file again.";

/** Reads the XML of an e-invoice, or says in plain words why it can't be read. */
export const readInvoice = (xml: string): ReadResult => {
  let root: XmlNode | undefined;
  try {
    root = parseXml(xml).children.find(
      (child): child is XmlNode => typeof child !== "string",
    );
  } catch {
    return { ok: false, message: NOT_XML };
  }
  if (!root)
    return {
      ok: false,
      message:
        "This file has no XML in it. An e-invoice is an XML or PDF file.",
    };
  if (root.name === "Invoice" || root.name === "CreditNote")
    return { ok: true, invoice: readUbl(root) };
  if (
    root.name === "CrossIndustryInvoice" ||
    root.name === "CrossIndustryDocument"
  )
    return { ok: true, invoice: readCii(root) };
  return {
    ok: false,
    message: `This is an XML file, but not an e-invoice this tool knows. Its first tag is ${root.name.slice(0, 60)}.`,
  };
};

/** Turns the bytes of an XML file into text, following the encoding that the file names. */
export const decodeXml = (bytes: Uint8Array): string => {
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff)
    return new TextDecoder("utf-16be").decode(bytes);
  const start = new TextDecoder("latin1").decode(bytes.subarray(0, 200));
  const named = /encoding\s*=\s*["']([\w.:-]+)["']/i.exec(start)?.[1];
  try {
    return new TextDecoder(named ?? "utf-8").decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
};
