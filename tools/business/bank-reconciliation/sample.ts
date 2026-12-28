/** A made-up bank statement for a week, with charges, a late cheque and a combined deposit. */
export const SAMPLE_BANK = `Txn Date,Description,Ref No./Cheque No.,Debit,Credit,Balance
01/11/2026,Opening balance,,,,200000
02/11/2026,NEFT KIRAN STORES,N306881245,,45000,245000
03/11/2026,CHQ PAID RENT,000412,30000,,215000
05/11/2026,UPI OFFICE SUPPLIES,630512984411,2360,,212640
06/11/2026,CASH DEPOSIT,,,18500,231140
09/11/2026,IMPS MEHTA AND SONS,631300127754,,27400,258540
10/11/2026,SMS AND ACCOUNT CHARGES,,177,,258363
12/11/2026,INTEREST CREDIT,,,412,258775`;

/** The same week in the books. */
export const SAMPLE_BOOKS = `Date,Particulars,Cheque or Ref No.,Receipt,Payment
01/11/2026,Opening balance,,200000,
01/11/2026,Rent for November,412,,30000
02/11/2026,Kiran Stores,,45000,
04/11/2026,Counter sales,,7500,
05/11/2026,Counter sales,,11000,
05/11/2026,Office supplies,630512984411,,2630
09/11/2026,Mehta and Sons,,27400,
11/11/2026,Verma Printers,000413,,12800
12/11/2026,Lakshmi Traders cheque,,9600,`;

export const SAMPLE_BALANCES = { books: "2,55,070", bank: "2,58,775" };
