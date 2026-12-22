"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  CircleCheck,
  CircleX,
  Clock,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { stringifyJson } from "@/tools/data/_table/format";

import { fromBase64 } from "../_kit/bytes";
import {
  decodeJwt,
  isJwtAlgorithm,
  isSharedSecret,
  signJwt,
  verifyJwt,
  type DecodedJwt,
} from "../_kit/jwt";
import { KeyField } from "../_kit/key-field";
import { useAsyncValue } from "../_kit/use-async-value";
import { useNow } from "../_kit/use-now";
import { describeClaims, findWarnings, tokenStatus } from "./logic";

const SAMPLE_SECRET = "toolroom-sample-secret-for-testing-only";

/** Shows one decoded part of the token as formatted JSON. */
const JsonPart = ({ title, value }: { title: string; value: unknown }) => {
  const text = stringifyJson(value, "2");
  return (
    <section className="min-w-0 rounded-lg border border-border">
      <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-1.5">
        <h3 className="text-sm font-medium">{title}</h3>
        <CopyButton value={text} variant="ghost" />
      </div>
      <pre className="max-h-96 overflow-auto p-3 font-mono text-[13px] leading-5">
        {text}
      </pre>
    </section>
  );
};

/** Says whether the token is expired, ticking every second. */
const Status = ({ token }: { token: DecodedJwt }) => {
  const now = useNow();
  const status = tokenStatus(token.payload, now);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone={status.state === "valid" ? "success" : "warning"}>
        <Clock aria-hidden="true" />
        {status.message}
      </Badge>
      <Badge>Algorithm: {String(token.header.alg ?? "missing")}</Badge>
      {typeof token.header.kid === "string" && (
        <Badge className="break-all">Key ID: {token.header.kid}</Badge>
      )}
    </div>
  );
};

/** Lists the claims with their meaning, and times in the visitor's own time zone. */
const Claims = ({ token }: { token: DecodedJwt }) => (
  <div className="overflow-x-auto rounded-lg border border-border">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Claims in the token</caption>
      <thead className="bg-surface-muted text-xs text-muted">
        <tr>
          <th className="px-3 py-2 font-medium">Claim</th>
          <th className="px-3 py-2 font-medium">Value</th>
          <th className="px-3 py-2 font-medium">Meaning</th>
        </tr>
      </thead>
      <tbody>
        {describeClaims(token.payload).map((claim) => {
          const date =
            claim.time !== undefined ? new Date(claim.time * 1000) : null;
          return (
            <tr key={claim.name} className="border-t border-border align-top">
              <td className="px-3 py-2 font-mono text-[13px]">{claim.name}</td>
              <td className="min-w-40 px-3 py-2 break-all">
                {claim.value}
                {date && !Number.isNaN(date.getTime()) && (
                  <span className="block text-xs text-muted">
                    {date.toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "long",
                    })}
                  </span>
                )}
              </td>
              <td className="min-w-40 px-3 py-2 text-muted">{claim.meaning}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

/** Checks the signature against a secret or public key the visitor enters. */
const SignatureCheck = ({
  token,
  secret,
  onSecretChange,
}: {
  token: DecodedJwt;
  secret: string;
  onSecretChange: (secret: string) => void;
}) => {
  const [base64, setBase64] = useState(false);
  const alg = token.header.alg;
  const shared = isJwtAlgorithm(alg) && isSharedSecret(alg);

  const task = useMemo(() => {
    if (!secret.trim()) return null;
    return async () => {
      if (!shared || !base64) return verifyJwt(token, secret);
      const bytes = fromBase64(secret);
      return bytes.ok ? verifyJwt(token, bytes.value) : bytes;
    };
  }, [token, secret, shared, base64]);
  const result = useAsyncValue(task);

  if (!isJwtAlgorithm(alg))
    return (
      <p className="text-sm text-muted">
        The signature can&apos;t be checked for this algorithm.
      </p>
    );

  return (
    <div className="space-y-3">
      <KeyField
        label={shared ? "Secret" : "Public key"}
        value={secret}
        onChange={onSecretChange}
        rows={shared ? 2 : 6}
        placeholder={
          shared
            ? "The shared secret used to sign the token"
            : "PEM public key, certificate, JWK or JWKS"
        }
        hint={
          shared
            ? "Used only on this page to check the signature."
            : "Paste the issuer's public key, or the whole JSON from its jwks_uri address."
        }
        error={result && !result.ok ? result.error : undefined}
      />
      {shared && (
        <Checkbox
          label="The secret is Base64 encoded"
          checked={base64}
          onChange={(event) => setBase64(event.target.checked)}
        />
      )}
      <div role="status" className="min-h-6 text-sm font-medium">
        {result?.ok &&
          (result.value ? (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CircleCheck className="size-4" aria-hidden="true" />
              Signature matches this key
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-danger">
              <CircleX className="size-4" aria-hidden="true" />
              Signature doesn&apos;t match. The key is wrong or the token was
              changed.
            </span>
          ))}
      </div>
    </div>
  );
};

/** JWT decoder: header, claims with meanings, live expiry status, warnings and a signature check. */
const JwtDecoder = () => {
  const source = useDataSource();
  const [secret, setSecret] = useState("");
  const input = useDeferredValue(source.text);
  const result = useMemo(
    () => (input.trim() ? decodeJwt(input) : null),
    [input],
  );
  const token = result?.ok ? result.value : null;
  const warnings = token ? findWarnings(token.header, token.payload) : [];

  /** Fills in a freshly signed example, so its expiry is always in the future. */
  const loadSample = async () => {
    const now = Math.floor(Date.now() / 1000);
    const signed = await signJwt(
      { alg: "HS256", typ: "JWT" },
      {
        iss: "https://auth.example.com",
        sub: "user_1042",
        aud: "orders-api",
        name: "Asha Rao",
        scope: "orders:read orders:write",
        iat: now,
        exp: now + 3600,
      },
      SAMPLE_SECRET,
    );
    if (!signed.ok) return;
    source.setText(signed.value);
    setSecret(SAMPLE_SECRET);
  };

  return (
    <div className="space-y-5">
      <DataInput
        source={source}
        label="Token"
        accept=".txt,.jwt,text/plain"
        placeholder="Paste a JWT. It starts with eyJ, and a Bearer prefix is fine."
        controls={
          <Button variant="ghost" size="sm" onClick={() => void loadSample()}>
            <Sparkles aria-hidden="true" />
            Sample
          </Button>
        }
        compact
        wrapText
      />

      {result && !result.ok && <StatusLine error={result.error} />}

      {token && (
        <>
          <Status token={token} />
          {warnings.length > 0 && (
            <ul className="space-y-1.5 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
              {warnings.map((warning) => (
                <li key={warning} className="flex gap-2">
                  <TriangleAlert
                    className="mt-0.5 size-4 shrink-0 text-warning"
                    aria-hidden="true"
                  />
                  {warning}
                </li>
              ))}
            </ul>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <JsonPart title="Header" value={token.header} />
            <JsonPart title="Payload" value={token.payload} />
          </div>
          <Claims token={token} />
          <SignatureCheck
            token={token}
            secret={secret}
            onSecretChange={setSecret}
          />
        </>
      )}
    </div>
  );
};

export default JwtDecoder;
