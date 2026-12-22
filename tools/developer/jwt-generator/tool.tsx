"use client";

import { useMemo, useState } from "react";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { stringifyJson } from "@/tools/data/_table/format";

import { utf8Encode } from "../_kit/bytes";
import {
  isSharedSecret,
  JWT_ALGORITHMS,
  signJwt,
  type JwtAlgorithm,
} from "../_kit/jwt";
import { KeyField } from "../_kit/key-field";
import { useAsyncValue } from "../_kit/use-async-value";
import { createTestKeys } from "./keys";
import { LIFETIMES, readPayload, secretWarning, withLifetime } from "./logic";

const ALGORITHMS = (Object.keys(JWT_ALGORITHMS) as JwtAlgorithm[]).map(
  (value) => ({
    value,
    label: isSharedSecret(value) ? `${value} (secret)` : `${value} (key pair)`,
  }),
);

const START_PAYLOAD = `{
  "sub": "user_1042",
  "name": "Asha Rao",
  "role": "admin"
}`;

/** JWT generator: edit the claims, choose an algorithm and key, and copy the signed token. */
const JwtGenerator = () => {
  const [alg, setAlg] = useState<JwtAlgorithm>("HS256");
  const [payloadText, setPayloadText] = useState(START_PAYLOAD);
  const [keyId, setKeyId] = useState("");
  const [key, setKey] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [keyError, setKeyError] = useState("");
  const shared = isSharedSecret(alg);

  const payload = useMemo(() => readPayload(payloadText), [payloadText]);
  const task = useMemo(() => {
    if (!payload.ok || !key.trim()) return null;
    const header = { alg, typ: "JWT", ...(keyId && { kid: keyId }) };
    return () => signJwt(header, payload.value, key);
  }, [payload, key, keyId, alg]);
  const signed = useAsyncValue(task);
  const token = signed?.ok ? signed.value : "";

  /** Switches algorithm, dropping keys that only fit the old one. */
  const changeAlgorithm = (next: JwtAlgorithm) => {
    if (!(shared && isSharedSecret(next))) setKey("");
    setPublicKey("");
    setKeyError("");
    setAlg(next);
  };

  /** Fills in a random secret or a new key pair for the chosen algorithm. */
  const makeKeys = async () => {
    try {
      const keys = await createTestKeys(alg);
      setKey(keys.signing);
      setPublicKey(shared ? "" : keys.checking);
      setKeyError("");
    } catch {
      setKeyError(`This browser can't create ${alg} keys.`);
    }
  };

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Algorithm"
          value={alg}
          options={ALGORITHMS}
          onChange={changeAlgorithm}
        />
        <Button variant="secondary" size="sm" onClick={() => void makeKeys()}>
          <KeyRound aria-hidden="true" />
          {shared ? "Make a test secret" : "Make a test key pair"}
        </Button>
      </OptionBar>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <KeyField
            label="Payload (claims)"
            value={payloadText}
            onChange={setPayloadText}
            rows={11}
            error={payload.ok ? undefined : payload.error}
          />
          <div
            role="group"
            aria-label="Set the expiry"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm text-muted">Expires:</span>
            {LIFETIMES.map(({ label, seconds }) => (
              <Button
                key={label}
                variant="secondary"
                size="sm"
                disabled={!payload.ok}
                onClick={() =>
                  payload.ok &&
                  setPayloadText(
                    stringifyJson(
                      withLifetime(
                        payload.value,
                        Math.floor(Date.now() / 1000),
                        seconds,
                      ),
                      "2",
                    ),
                  )
                }
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <KeyField
            label={shared ? "Secret" : "Private key"}
            value={key}
            onChange={(next) => {
              setKey(next);
              setPublicKey("");
            }}
            rows={shared ? 3 : 8}
            placeholder={
              shared
                ? "Type a secret, or make a test one"
                : "PEM private key or private JWK, or make a test pair"
            }
            hint={
              (shared && key && secretWarning(alg, utf8Encode(key).length)) ||
              "Use test keys here, not the ones your live service signs with."
            }
            error={
              keyError || (signed && !signed.ok ? signed.error : undefined)
            }
          />
          <TextField
            label="Key ID (kid), optional"
            value={keyId}
            onChange={setKeyId}
            placeholder="e.g. test-key-1"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="space-y-2">
        <KeyField
          label="Signed token"
          value={token}
          rows={6}
          readOnly
          placeholder="Add a secret or key to get the token"
        />
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton value={token} label="Copy token" variant="primary" />
          <CopyButton
            value={token && `Authorization: Bearer ${token}`}
            label="Copy as header"
          />
          <StatusLine success={token ? `Signed with ${alg}` : undefined} />
        </div>
      </div>

      {publicKey && (
        <div className="space-y-2">
          <KeyField
            label="Matching public key, for the service that checks the token"
            value={publicKey}
            rows={6}
            readOnly
          />
          <CopyButton value={publicKey} label="Copy public key" />
        </div>
      )}
    </div>
  );
};

export default JwtGenerator;
