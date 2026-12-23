"use client";

import { MailOpener } from "../_mail/mail-opener";

/** EML Viewer: opens .eml files with their text and attachments, without a mail program. */
const EmlViewer = () => (
  <MailOpener
    sample="eml"
    accept=".eml,.emlx,.txt,message/rfc822"
    title="Drop EML files here"
    hint="The email stays on this device, and nothing in it is loaded from the internet."
  />
);

export default EmlViewer;
