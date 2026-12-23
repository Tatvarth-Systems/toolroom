"use client";

import { MailOpener } from "../_mail/mail-opener";

/** Winmail.dat Opener: takes the real attachments out of the package that Outlook made. */
const WinmailDatOpener = () => (
  // Mail programs give the file different names, so any file can be chosen.
  <MailOpener
    convert
    filesFirst
    sample="tnef"
    title="Drop the winmail.dat here"
    hint="It may also be called noname, or ATT with a number. Nothing is uploaded."
  />
);

export default WinmailDatOpener;
