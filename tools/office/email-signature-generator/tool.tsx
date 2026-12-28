"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Plus, X } from "lucide-react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { CopyButton } from "@/components/ui/copy-button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { Pair, Section } from "@/tools/business/_documents/fields";

import { useWork } from "../_kit/use-work";
import { WorkBar } from "../_kit/work-bar";
import {
  checkSignature,
  exampleSignature,
  FONTS,
  LAYOUTS,
  logoStandIn,
  MOST_LINKS,
  restoreSignature,
  signatureHtml,
  signaturePage,
  signatureText,
  type Link,
  type Signature,
} from "./logic";

const WIDTHS = [48, 64, 80, 96, 120, 160, 200];

/** Builds an email signature that can be pasted into Gmail, Outlook and other programs. */
const EmailSignatureGenerator = () => {
  const work = useWork(
    "email-signature-generator",
    exampleSignature,
    restoreSignature,
  );
  const { work: signature, change } = work;
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [height, setHeight] = useState(180);
  const frame = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => signatureHtml(signature), [signature]);
  const page = useMemo(
    () =>
      signaturePage(signatureHtml(signature, logoStandIn(signature.logoWidth))),
    [signature],
  );
  const checks = useMemo(() => checkSignature(signature), [signature]);

  /** Copies the signature with its formatting, as if it had been marked on a page. */
  const copy = async () => {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([signatureText(signature)], {
            type: "text/plain",
          }),
        }),
      ]);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
    setTimeout(() => setCopied(""), 4000);
  };
  /** Changes one link. */
  const changeLink = (at: number, patch: Partial<Link>) =>
    change({
      links: signature.links.map((link, index) =>
        index === at ? { ...link, ...patch } : link,
      ),
    });
  /** Fits the frame to the signature. */
  const fit = () => {
    const body = frame.current?.contentDocument?.body;
    if (body) setHeight(Math.min(700, Math.max(80, body.scrollHeight + 28)));
  };

  return (
    <div className="space-y-6">
      <WorkBar work={work} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Section title="Your details" open>
            <Pair>
              <TextField
                label="Name"
                value={signature.name}
                maxLength={200}
                onChange={(name) => change({ name })}
              />
              <TextField
                label="Job title"
                value={signature.title}
                maxLength={200}
                onChange={(title) => change({ title })}
              />
              <TextField
                label="Company"
                value={signature.company}
                maxLength={200}
                onChange={(company) => change({ company })}
              />
              <TextField
                label="Mobile"
                inputMode="tel"
                value={signature.mobile}
                maxLength={200}
                onChange={(mobile) => change({ mobile })}
              />
              <TextField
                label="Phone"
                inputMode="tel"
                value={signature.phone}
                maxLength={200}
                onChange={(phone) => change({ phone })}
              />
              <TextField
                label="Email"
                inputMode="email"
                autoCapitalize="none"
                value={signature.email}
                maxLength={200}
                onChange={(email) => change({ email })}
              />
              <TextField
                label="Website"
                inputMode="url"
                autoCapitalize="none"
                value={signature.website}
                maxLength={500}
                onChange={(website) => change({ website })}
              />
            </Pair>
            <TextField
              label="Address"
              rows={2}
              value={signature.address}
              maxLength={500}
              onChange={(address) => change({ address })}
            />
          </Section>
          <Section title="Look" open>
            <Pair>
              <SelectField
                label="Layout"
                value={signature.layout}
                onChange={(layout) =>
                  change({ layout: layout as Signature["layout"] })
                }
                options={[...LAYOUTS]}
              />
              <SelectField
                label="Font"
                value={signature.font}
                onChange={(font) => change({ font })}
                options={[...FONTS]}
              />
              <ColorField
                label="Color"
                value={signature.color}
                onChange={(color) => change({ color })}
              />
              <SelectField
                label="Width of the logo"
                value={String(signature.logoWidth)}
                onChange={(width) => change({ logoWidth: Number(width) })}
                options={[...new Set([...WIDTHS, signature.logoWidth])]
                  .sort((a, b) => a - b)
                  .map((width) => ({
                    value: String(width),
                    label: `${width} pixels`,
                  }))}
              />
            </Pair>
            <TextField
              label="Web address of your logo"
              hint="A PNG or JPG on your own website. Leave it out for none."
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              value={signature.logo}
              maxLength={2000}
              onChange={(logo) => change({ logo })}
            />
          </Section>
          <Section title="Links and note">
            {signature.links.map((link, at) => (
              <div key={at} className="flex items-end gap-2">
                <TextField
                  label="Text"
                  value={link.label}
                  maxLength={200}
                  onChange={(label) => changeLink(at, { label })}
                  className="w-1/3"
                />
                <TextField
                  label="Web address"
                  inputMode="url"
                  autoCapitalize="none"
                  value={link.address}
                  maxLength={2000}
                  onChange={(address) => changeLink(at, { address })}
                  className="min-w-0 flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${link.label || "link"}`}
                  onClick={() =>
                    change({
                      links: signature.links.filter((_, index) => index !== at),
                    })
                  }
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              disabled={signature.links.length >= MOST_LINKS}
              onClick={() =>
                change({
                  links: [...signature.links, { label: "", address: "" }],
                })
              }
            >
              <Plus aria-hidden="true" />
              Add a link
            </Button>
            <TextField
              label="Small print"
              hint="Such as company registration details"
              rows={3}
              value={signature.note}
              maxLength={2000}
              onChange={(note) => change({ note })}
            />
          </Section>
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
          <iframe
            ref={frame}
            title="Preview of the signature"
            // No scripts. The page only looks inside to fit the height.
            sandbox="allow-same-origin"
            srcDoc={page}
            onLoad={fit}
            style={{ height }}
            className="w-full rounded-lg border border-border bg-white"
          />
          {signature.logo.trim() && (
            <p className="text-xs leading-relaxed text-muted">
              Your logo isn’t shown here, because this page loads nothing from
              other sites. It appears once the signature is in your mail
              program.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void copy()}>
              {copied === "yes" ? (
                <Check aria-hidden="true" />
              ) : (
                <Copy aria-hidden="true" />
              )}
              {copied === "yes" ? "Copied" : "Copy signature"}
            </Button>
            <CopyButton value={html} label="Copy HTML" size="md" />
            <Button
              variant="secondary"
              onClick={() =>
                downloadText(signaturePage(html), "signature.htm", "text/html")
              }
            >
              <Download aria-hidden="true" />
              HTML file
            </Button>
          </div>
          <p role="status" className="text-sm text-muted">
            {copied === "yes" &&
              "Now paste it into the signature settings of your mail program."}
            {copied === "no" &&
              "Your browser didn’t allow copying. Save the HTML file, open it, select everything and copy it there."}
          </p>
          <CheckList checks={checks} />
        </div>
      </div>
    </div>
  );
};

export default EmailSignatureGenerator;
