"use client";

import { MailOpener } from "../_mail/mail-opener";

/** MSG Viewer: opens messages saved by Outlook, and turns them into .eml files. */
const MsgViewer = () => (
  <MailOpener
    convert
    sample="msg"
    accept=".msg,.oft"
    title="Drop Outlook MSG files here"
    hint="No Outlook needed. The message stays on this device."
  />
);

export default MsgViewer;
