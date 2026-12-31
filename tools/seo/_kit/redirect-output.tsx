"use client";

import { useMemo, useState } from "react";

import { SelectField } from "@/components/ui/select-field";
import { formatCount } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import {
  FORMATS,
  writeRedirects,
  writeSiteMove,
  type Format,
  type SiteMove,
  type Written,
} from "./redirect-formats";
import { showUrl, type Code, type Redirect } from "./redirects";

const FORMAT_OPTIONS = FORMATS.map(({ value, label }) => ({ value, label }));

const CODE_OPTIONS = [
  { value: "301", label: "301: moved for good" },
  { value: "308", label: "308: for good, keeps form data" },
  { value: "302", label: "302: for now" },
  { value: "307", label: "307: for now, keeps form data" },
] as const;

/** Notes about one format that a visitor has to know. */
const formatNotes = (
  format: Format,
  { text }: Written,
  isMove: boolean,
): string[] => {
  const lines = text ? text.trimEnd().split("\n") : [];
  return [
    format === "redirects-file" &&
      lines.length > 2000 &&
      `Cloudflare takes 2,000 plain redirects in this file. These are ${formatCount(lines.length)} lines, because each address stands there with and without a slash at the end.`,
    format === "redirects-file" &&
      lines.some((line) => line.length > 1000) &&
      "Cloudflare skips lines with more than 1,000 characters.",
    format === "redirects-file" &&
      lines.some((line) => /\s30[78]$/.test(line)) &&
      "Netlify doesn't support 307 and 308 in this file. Choose 302 or 301 there.",
    format === "redirects-file" &&
      lines.some((line) => {
        const [from, to] = line.split(/\s+/);
        return from.replace(/\/$/, "") === to.replace(/\/$/, "");
      }) &&
      "Netlify ignores a redirect that only adds or removes the slash at the end. Its setting Pretty URLs does that.",
    format === "next" &&
      isMove &&
      "These rules cover other domains only. Next.js doesn't send http to https itself: your host or the proxy in front of it has to.",
    format === "next" &&
      "Next.js answers with 308 instead of 301, and with 307 instead of 302. Google treats them alike.",
    format === "next" &&
      text.includes('type: "query"') &&
      "Next.js adds the old ?parameters to the new address as well.",
    format === "apache" &&
      isMove &&
      "If visitors reach your server through a proxy such as Cloudflare, the server may always see http, and the rule for https goes round in circles. Turn on https in the proxy settings instead and delete the HTTPS line.",
    format === "nginx" &&
      isMove &&
      "These are separate server blocks. Put in the paths of your own certificate, which has to cover the old names too.",
    format === "cloudflare-bulk" &&
      isMove &&
      "The old domains have to be in your Cloudflare account and proxied. Turn on Always Use HTTPS there for http.",
  ].filter((note) => typeof note === "string");
};

/** Finished rules in the format of the visitor's server, with what had to be left out. */
export const RedirectOutput = ({
  redirects = [],
  move,
}: {
  redirects?: readonly Redirect[];
  /** Given for a whole site instead of a list. */
  move?: SiteMove;
}) => {
  const [format, setFormat] = useState<Format>("apache");
  const [code, setCode] = useState("301");
  const written = useMemo<Written>(() => {
    const status = Number(code) as Code;
    return move
      ? { text: writeSiteMove(format, move, status) ?? "", left: [] }
      : writeRedirects(format, redirects, status);
  }, [format, code, move, redirects]);
  const info = FORMATS.find(({ value }) => value === format)!;
  const isImpossible =
    move !== undefined && (format === "redirects-file" || format === "shopify");
  const notes = formatNotes(format, written, move !== undefined);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Your server"
          options={FORMAT_OPTIONS}
          value={format}
          onChange={(value) => setFormat(value as Format)}
        />
        {format !== "shopify" && (
          <SelectField
            label="Kind of redirect"
            options={CODE_OPTIONS}
            value={code}
            onChange={setCode}
          />
        )}
      </div>
      <OutputPanel
        id="redirect-rules"
        label={info.label}
        value={written.text}
        filename={info.filename}
        mime={info.mime}
        placeholder={
          isImpossible
            ? "This format can't redirect a whole domain, except on Netlify, where you write such a rule by hand. Choose another one, or set the domain in the admin of your host."
            : "The rules appear here"
        }
      />
      {written.text && (
        <p className="text-sm text-muted">
          {info.place}
          {format === "apache" &&
            " Name the file .htaccess on the server, because browsers can't save that name."}
        </p>
      )}
      {(written.text || (move && !isImpossible)) && notes.length > 0 && (
        <ul className="space-y-1 text-sm">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {written.left.length > 0 && (
        <details
          open
          className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm"
        >
          <summary className="cursor-pointer font-medium">
            {formatCount(written.left.length)} not in this file
          </summary>
          <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
            {written.left.slice(0, 100).map(({ redirect, reason }) => (
              <li key={redirect.from.href}>
                <code className="break-all">{showUrl(redirect.from)}</code>:{" "}
                {reason}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
};
