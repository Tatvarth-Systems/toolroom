"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImageOff, LinkIcon, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatusLine } from "@/tools/data/_table/controls";

import { amountOf } from "../_kit/amount";
import type { CleanMail } from "./clean-html";
import { textToHtml } from "./html";
import { isInText, mailDate, personText } from "./list";
import type { Mail } from "./types";

/** Largest picture that is put into the text. */
const LARGEST_PICTURE = 20_000_000;
/** Height of the text before it scrolls. */
const HIGHEST = 1400;

/** Writes a file as a data: address, the only kind the site lets pictures have. */
const toAddress = (file: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Prepares the text of an email with its pictures. */
const prepare = async (
  mail: Mail,
  html: string,
  head: readonly (readonly [string, string])[],
): Promise<CleanMail | undefined> => {
  // Keeps the cleaning library out of the server bundle.
  if (import.meta.env.SSR) return;
  const { cleanMail } = await import("./clean-html");
  const pictures = new Map<string, string>();
  for (const one of mail.attachments)
    if (isInText(mail, one) && one.file.size <= LARGEST_PICTURE)
      pictures.set(one.contentId!, await toAddress(one.file));
  return cleanMail(html, pictures, head);
};

/** Shows the text of an email in a frame that can't run or load anything. */
export const MailBody = ({ mail }: { mail: Mail }) => {
  const [wanted, setWanted] = useState<"html" | "text">("html");
  const view = !mail.html ? "text" : mail.text ? wanted : "html";
  const [state, setState] = useState<{
    mail: Mail;
    view: string;
    clean?: CleanMail;
  }>();
  const [height, setHeight] = useState(240);
  const frame = useRef<HTMLIFrameElement>(null);
  const head = useMemo(
    () =>
      [
        ["Subject", mail.subject],
        ["From", mail.from ? personText(mail.from) : ""],
        ["To", mail.to.map(personText).join(", ")],
        ["Cc", mail.cc.map(personText).join(", ")],
        ["Date", mail.date === undefined ? "" : mailDate(mail.date)],
      ].filter(([, value]) => value) as [string, string][],
    [mail],
  );

  useEffect(() => {
    let live = true;
    const html = view === "html" ? mail.html! : textToHtml(mail.text ?? "");
    prepare(mail, html, head)
      .catch(() => undefined)
      .then((clean) => live && setState({ mail, view, clean }));
    return () => {
      live = false;
    };
  }, [mail, view, head]);
  const current =
    state?.mail === mail && state.view === view ? state : undefined;
  const clean = current?.clean;

  /** Fits the frame to its text. */
  const fit = () => {
    const page = frame.current?.contentDocument?.documentElement;
    if (page)
      setHeight(Math.min(HIGHEST, Math.max(120, page.scrollHeight + 4)));
  };

  if (!mail.html && !mail.text)
    return (
      <p className="rounded-lg border border-border px-4 py-3 text-sm text-muted">
        This message has no text.
      </p>
    );
  return (
    <section aria-label="Text of the email" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {mail.html && mail.text ? (
          <SegmentedControl
            label="How to show the text"
            options={[
              { value: "html", label: "Formatted" },
              { value: "text", label: "Plain text" },
            ]}
            value={view}
            onChange={setWanted}
          />
        ) : (
          <h3 className="text-sm font-medium">Message</h3>
        )}
        <Button
          variant="secondary"
          size="sm"
          disabled={!clean}
          onClick={() => frame.current?.contentWindow?.print()}
        >
          <Printer aria-hidden="true" />
          Print or save as PDF
        </Button>
      </div>
      {clean && clean.blocked > 0 && (
        <p className="flex items-start gap-2 text-sm text-muted">
          <ImageOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {amountOf(clean.blocked, "item")} from the internet left out, such as
          pictures. So the sender can&apos;t see that you opened this.
        </p>
      )}
      {clean && clean.misleading.length > 0 && (
        <div
          role="note"
          className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm"
        >
          <LinkIcon
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-medium">
              {clean.misleading.length === 1
                ? "A link leads to another site than it shows."
                : `${clean.misleading.length} links lead to another site than they show.`}
            </p>
            <ul>
              {clean.misleading.slice(0, 5).map(({ text, address }, index) => (
                <li key={index} className="wrap-anywhere">
                  “{text.slice(0, 80)}” leads to {new URL(address).hostname}
                </li>
              ))}
            </ul>
            <p className="text-muted">
              Newsletters do this to count clicks, and fraudsters do it to
              deceive. Don&apos;t enter a password there.
            </p>
          </div>
        </div>
      )}
      {current && !clean && (
        <StatusLine error="The text couldn't be shown. Reload the page and try again." />
      )}
      {clean && (
        <iframe
          key={view}
          ref={frame}
          title="Text of the email"
          // No scripts. The page itself may look inside, to fit the height and to print.
          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-modals"
          srcDoc={clean.page}
          onLoad={fit}
          style={{ height }}
          className="w-full resize-y rounded-lg border border-border bg-white"
        />
      )}
    </section>
  );
};
