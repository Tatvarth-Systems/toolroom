import { describe, expect, it } from "vitest";

import { EXAMPLE } from "../e-invoice-generator/draft";
import { buildInvoice } from "../e-invoice-generator/logic";
import { attachedFile, attachmentName } from "../e-invoice-viewer/attachment";
import { checkInvoice } from "./checks";
import { formatName, isWithoutItems, type EInvoice } from "./model";
import { decodeXml, readInvoice } from "./read";
import { invoiceView } from "./view";
import { writeUbl } from "./write-ubl";

const invoice = buildInvoice(EXAMPLE);

/** Reads XML that must be readable. */
const read = (xml: string): EInvoice => {
  const result = readInvoice(xml);
  if (!result.ok) throw new Error(result.message);
  return result.invoice;
};

/** Lists what the checks complain about. */
const complaints = (value: EInvoice): string[] =>
  checkInvoice(value)
    .filter(({ level }) => level !== "good")
    .map(({ text }) => text);

/** A small invoice in CII with a discount, as ZUGFeRD 2 and XRechnung write it. */
const CII = `<?xml version="1.0"?>
<rsm:CrossIndustryInvoice xmlns:rsm="r" xmlns:ram="a" xmlns:udt="u">
<rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>urn:cen.eu:en16931:2017</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>
<rsm:ExchangedDocument><ram:ID>F-7</ram:ID><ram:TypeCode>380</ram:TypeCode><ram:IssueDateTime><udt:DateTimeString format="102">20270105</udt:DateTimeString></ram:IssueDateTime><ram:IncludedNote><ram:Content>Merci</ram:Content></ram:IncludedNote></rsm:ExchangedDocument>
<rsm:SupplyChainTradeTransaction>
<ram:IncludedSupplyChainTradeLineItem><ram:AssociatedDocumentLineDocument><ram:LineID>1</ram:LineID></ram:AssociatedDocumentLineDocument><ram:SpecifiedTradeProduct><ram:Name>Stuhl</ram:Name></ram:SpecifiedTradeProduct><ram:SpecifiedLineTradeAgreement><ram:NetPriceProductTradePrice><ram:ChargeAmount>5000</ram:ChargeAmount><ram:BasisQuantity unitCode="C62">100</ram:BasisQuantity></ram:NetPriceProductTradePrice></ram:SpecifiedLineTradeAgreement><ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="C62">4</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery><ram:SpecifiedLineTradeSettlement><ram:ApplicableTradeTax><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>20</ram:RateApplicablePercent></ram:ApplicableTradeTax><ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>200.00</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation></ram:SpecifiedLineTradeSettlement></ram:IncludedSupplyChainTradeLineItem>
<ram:ApplicableHeaderTradeAgreement><ram:SellerTradeParty><ram:Name>Atelier Exemple</ram:Name><ram:PostalTradeAddress><ram:PostcodeCode>75001</ram:PostcodeCode><ram:LineOne>1 rue Exemple</ram:LineOne><ram:CityName>Paris</ram:CityName><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress><ram:SpecifiedTaxRegistration><ram:ID schemeID="FC">12/3</ram:ID></ram:SpecifiedTaxRegistration><ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">FR40303265045</ram:ID></ram:SpecifiedTaxRegistration></ram:SellerTradeParty><ram:BuyerTradeParty><ram:Name>Client</ram:Name></ram:BuyerTradeParty></ram:ApplicableHeaderTradeAgreement>
<ram:ApplicableHeaderTradeDelivery/>
<ram:ApplicableHeaderTradeSettlement><ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode><ram:ApplicableTradeTax><ram:CalculatedAmount>36.00</ram:CalculatedAmount><ram:BasisAmount>180.00</ram:BasisAmount><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>20</ram:RateApplicablePercent></ram:ApplicableTradeTax><ram:SpecifiedTradeAllowanceCharge><ram:ChargeIndicator><udt:Indicator>false</udt:Indicator></ram:ChargeIndicator><ram:ActualAmount>20.00</ram:ActualAmount><ram:Reason>Remise</ram:Reason></ram:SpecifiedTradeAllowanceCharge><ram:SpecifiedTradePaymentTerms><ram:DueDateDateTime><udt:DateTimeString format="102">20270204</udt:DateTimeString></ram:DueDateDateTime></ram:SpecifiedTradePaymentTerms><ram:SpecifiedTradeSettlementHeaderMonetarySummation><ram:LineTotalAmount>200.00</ram:LineTotalAmount><ram:AllowanceTotalAmount>20.00</ram:AllowanceTotalAmount><ram:TaxBasisTotalAmount>180.00</ram:TaxBasisTotalAmount><ram:TaxTotalAmount currencyID="CHF">35.00</ram:TaxTotalAmount><ram:TaxTotalAmount currencyID="EUR">36.00</ram:TaxTotalAmount><ram:GrandTotalAmount>216.00</ram:GrandTotalAmount><ram:DuePayableAmount>216.00</ram:DuePayableAmount></ram:SpecifiedTradeSettlementHeaderMonetarySummation></ram:ApplicableHeaderTradeSettlement>
</rsm:SupplyChainTradeTransaction></rsm:CrossIndustryInvoice>`;

describe("reading", () => {
  it("reads back exactly what it wrote", () => {
    const back = read(writeUbl(invoice));
    expect(back.totals).toMatchObject({
      lines: 2040,
      net: 2040,
      tax: 306,
      gross: 2346,
      due: 2346,
    });
    expect(
      back.lines.map(({ name, quantity, unit, price, net }) => [
        name,
        quantity,
        unit,
        price,
        net,
      ]),
    ).toEqual([
      ["Webdesign", 16, "HUR", 85, 1360],
      ["Gedruckter Katalog", 200, "C62", 3.4, 680],
    ]);
    expect(back.seller).toEqual(invoice.seller);
    expect(back.buyer).toMatchObject({
      name: "Lindenhof Möbel GmbH",
      city: "Köln",
      endpointScheme: "EM",
    });
    expect(back.accounts).toEqual(invoice.accounts);
    expect(formatName(back)).toBe("XRechnung 3.0");
    expect(complaints(back)).toEqual([]);
  });

  it("reads CII, with a price for 100 pieces and VAT in two currencies", () => {
    const back = read(CII);
    expect(back).toMatchObject({
      syntax: "CII",
      number: "F-7",
      date: "2027-01-05",
      dueDate: "2027-02-04",
      notes: ["Merci"],
    });
    expect(back.seller).toMatchObject({
      city: "Paris",
      vatId: "FR40303265045",
      taxNumber: "12/3",
    });
    expect(back.adjustments).toEqual([
      expect.objectContaining({ charge: false, amount: 20, reason: "Remise" }),
    ]);
    expect(back.totals.tax).toBe(36);
    expect(formatName(back)).toBe("ZUGFeRD / Factur-X EN 16931");
    expect(complaints(back)).toEqual([]);
  });

  it("explains files it can't read", () => {
    /** Reads something that must fail. */
    const message = (text: string) => {
      const result = readInvoice(text);
      return result.ok ? "" : result.message;
    };
    expect(message("")).not.toBe("");
    expect(message("hello")).not.toBe("");
    expect(message(writeUbl(invoice).slice(0, 900))).toContain("damaged");
    expect(message("<rss><channel/></rss>")).toContain("rss");
    expect(readInvoice("<Invoice/>").ok).toBe(true);
    expect(() => invoiceView(read("<Invoice/>"), "")).not.toThrow();
  });

  it("follows the encoding of the file", () => {
    const bytes = Uint8Array.from(
      [...'<?xml version="1.0" encoding="ISO-8859-1"?><a>Köln</a>'].map(
        (sign) => sign.charCodeAt(0),
      ),
    );
    expect(decodeXml(bytes)).toContain("Köln");
    expect(decodeXml(new TextEncoder().encode("<a>Köln</a>"))).toContain(
      "Köln",
    );
  });
});

describe("checks", () => {
  it("finds sums that don't add up", () => {
    const wrong = { ...invoice, totals: { ...invoice.totals, gross: 2400 } };
    expect(complaints(wrong)[0]).toContain("The total with VAT should be");
    const line = { ...invoice.lines[0], net: 1000 };
    expect(
      complaints({ ...invoice, lines: [line, invoice.lines[1]] }).join(),
    ).toContain("Item 1");
  });

  it("warns about a wrong IBAN and missing basics", () => {
    const account = { iban: "DE88370400440532013000", bic: "", name: "" };
    expect(complaints({ ...invoice, accounts: [account] }).join()).toContain(
      "isn't valid",
    );
    expect(
      complaints({ ...invoice, number: "", buyerReference: "" }),
    ).toHaveLength(2);
  });

  it("knows the ZUGFeRD profiles without items", () => {
    for (const profile of [
      "urn:factur-x.eu:1p0:minimum",
      "urn:factur-x.eu:1p0:basicwl",
    ])
      expect(isWithoutItems({ ...invoice, profile })).toBe(true);
    expect(
      isWithoutItems({
        ...invoice,
        profile: "urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic",
      }),
    ).toBe(false);
  });
});

describe("attachments", () => {
  /** Names an attachment of a type. */
  const named = (name: string, mime: string) =>
    attachmentName({ name, mime, description: "", data: "", url: "" });

  it("gives every file the ending of its type", () => {
    expect(named("plan.pdf", "application/pdf")).toBe("plan.pdf");
    expect(named("plan.pdf.exe", "application/pdf")).toBe("plan.pdf.exe.pdf");
    expect(named("setup.exe", "application/x-msdownload")).toBe(
      "setup.exe.bin",
    );
    expect(named("../../etc/pass", "text/csv")).toBe("pass.csv");
    expect(named("", "image/png")).toBe("attachment.png");
  });

  it("decodes base64 and gives up on damaged data", () => {
    const base = { name: "a", mime: "text/csv", description: "", url: "" };
    expect(attachedFile({ ...base, data: "YSxi" })?.blob.size).toBe(3);
    expect(attachedFile({ ...base, data: "§§" })).toBeUndefined();
  });
});
