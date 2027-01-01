"use client";

import { useMemo, useState } from "react";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

import { TextField } from "@/components/ui/text-field";
import { StatusLine } from "@/tools/data/_table/controls";
import {
  DataInput,
  useDataSource,
  type DataSource,
} from "@/tools/data/_table/data-input";

import type { Bytes } from "../_kit/bytes";
import { NoteList } from "../_kit/note-list";
import { useAsyncValue } from "../_kit/use-async-value";
import { useNow } from "../_kit/use-now";
import { ValueList, type ValueItem } from "../_kit/value-list";
import {
  checkChain,
  coversHost,
  describeValidity,
  fingerprint,
  isSelfIssued,
  mainName,
  readCertificates,
  type Certificate,
} from "./logic";
import { ISSUER, LEAF, ROOT } from "./samples";

const TONES = {
  good: { icon: CircleCheck, color: "text-success" },
  soon: { icon: TriangleAlert, color: "text-warning" },
  bad: { icon: CircleAlert, color: "text-danger" },
} as const;

/** Line with an icon that says whether something is all right. */
const Judgement = ({
  level,
  text,
}: {
  level: keyof typeof TONES;
  text: string;
}) => {
  const { icon: Icon, color } = TONES[level];
  return (
    <p className={`flex items-start gap-1.5 text-sm font-medium ${color}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
};

/** Writes a date in the visitor's own time zone. */
const writeDate = (date: Date | null): string =>
  date?.toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" }) ??
  "Not readable";

/** Writes a name on one line. */
const writeName = (name: Certificate["subject"]): string =>
  name.map(([label, value]) => `${label}: ${value}`).join(", ");

/** Everything about one certificate. */
const CertificateCard = ({ item, now }: { item: Certificate; now: number }) => {
  const load = useMemo(
    () => () =>
      Promise.all([
        fingerprint(item.bytes, "SHA-256"),
        fingerprint(item.bytes, "SHA-1"),
      ]),
    [item],
  );
  const prints = useAsyncValue(load);
  const validity = now ? describeValidity(item, now) : undefined;
  const role =
    item.kind === "request"
      ? "Signing request (CSR)"
      : isSelfIssued(item)
        ? item.isAuthority
          ? "Root or self-signed certificate"
          : "Self-signed certificate"
        : item.isAuthority
          ? "Intermediate certificate"
          : "Certificate";
  /** Leaves out a row that has nothing to show. */
  const row = (label: string, value: string): ValueItem[] =>
    value ? [{ label, value }] : [];
  return (
    <section className="space-y-3" aria-label={mainName(item)}>
      <div>
        <h3 className="font-display text-lg font-semibold break-all">
          {mainName(item)}
        </h3>
        <p className="text-sm text-muted">{role}</p>
      </div>
      {validity && <Judgement {...validity} />}
      {item.weakKey && (
        <Judgement
          level="bad"
          text="The key is shorter than 2,048 bits, so Apple devices refuse it, and public authorities no longer sign such keys."
        />
      )}
      {/^(?:MD5|SHA-1)/.test(item.signature) && !isSelfIssued(item) && (
        <Judgement
          level="bad"
          text={`It is signed with ${item.signature}, which is no longer safe.`}
        />
      )}
      <ValueList
        items={[
          ...row("Valid for", item.names.join(", ")),
          ...row("Subject", writeName(item.subject)),
          ...row(
            "Issued by",
            isSelfIssued(item) ? "Itself" : writeName(item.issuer),
          ),
          ...(item.kind === "certificate"
            ? [
                { label: "Valid from", value: writeDate(item.notBefore) },
                { label: "Valid until", value: writeDate(item.notAfter) },
              ]
            : []),
          { label: "Key", value: item.key },
          { label: "Signed with", value: item.signature },
          ...row("Purpose", item.purposes.join(", ")),
          ...row("Key may be used for", item.keyUsage.join(", ")),
          ...row("Serial number", item.serial),
          ...(item.kind === "certificate" && prints
            ? [
                { label: "SHA-256 fingerprint", value: prints[0] },
                { label: "SHA-1 fingerprint", value: prints[1] },
              ]
            : []),
        ]}
      />
    </section>
  );
};

/** Reads certificates and signing requests, and checks names, dates and order. */
const CertificateDecoder = () => {
  const source = useDataSource();
  const [raw, setRaw] = useState<{ name: string; bytes: Bytes } | null>(null);
  const [host, setHost] = useState("");
  const now = useNow();
  /** Input that also takes binary files, which would be damaged if they were read as text. */
  const input: DataSource = {
    ...source,
    setText: (text) => {
      setRaw(null);
      source.setText(text);
    },
    clear: () => {
      setRaw(null);
      source.clear();
    },
    loadFile: async (file) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      // DER files start with a sequence.
      if (bytes[0] === 0x30) {
        source.clear();
        setRaw({ name: file.name, bytes });
      } else {
        setRaw(null);
        await source.loadFile(file);
      }
    },
  };
  const result = useMemo(
    () =>
      raw
        ? readCertificates(raw.bytes)
        : source.text.trim()
          ? readCertificates(source.text)
          : undefined,
    [raw, source.text],
  );
  const certificates = result?.ok ? result.value.certificates : [];
  const chain = checkChain(certificates);
  const covered =
    host.trim() && certificates.length > 0
      ? coversHost(certificates[0], host)
      : undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <DataInput
          source={input}
          label="Certificate or CSR"
          accept=".pem,.crt,.cer,.der,.csr,.txt"
          placeholder="-----BEGIN CERTIFICATE-----"
          sample={`${LEAF}\n${ISSUER}\n${ROOT}`}
          compact
        />
        {raw && <p className="text-sm text-muted">Reading {raw.name}</p>}
        <StatusLine
          error={result && !result.ok ? result.error : undefined}
          success={
            certificates.length
              ? `${certificates.length} ${certificates.length === 1 ? "entry" : "entries"} read`
              : undefined
          }
        />
        <NoteList notes={result?.ok ? result.value.notes : []} />
      </div>
      {certificates.length > 0 && (
        <>
          <div className="space-y-3">
            {chain && (
              <Judgement level={chain.ok ? "good" : "bad"} text={chain.text} />
            )}
            <TextField
              label="Does it cover this website?"
              value={host}
              onChange={setHost}
              placeholder="www.example.com"
              spellCheck={false}
              autoCapitalize="off"
              className="max-w-md"
            />
            {covered !== undefined && (
              <Judgement
                level={covered ? "good" : "bad"}
                text={
                  covered
                    ? `Yes, ${mainName(certificates[0])} is valid for it.`
                    : `No, ${mainName(certificates[0])} isn't valid for it. Browsers would show a warning.`
                }
              />
            )}
          </div>
          {certificates.map((item, index) => (
            <CertificateCard key={index} item={item} now={now} />
          ))}
        </>
      )}
    </div>
  );
};

export default CertificateDecoder;
