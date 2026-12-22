"use client";

import { useMemo, useState } from "react";
import { Download, KeyRound, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";

import { KeyField } from "../_kit/key-field";
import { useAsyncValue } from "../_kit/use-async-value";
import {
  createKeyPair,
  sshFingerprint,
  writeKeyFiles,
  type KeyFile,
  type KeyFormat,
  type KeyKind,
  type KeyPair,
} from "./logic";

const KINDS = [
  { value: "ed25519", label: "Ed25519 (best for SSH)" },
  { value: "rsa-2048", label: "RSA 2048" },
  { value: "rsa-3072", label: "RSA 3072" },
  { value: "rsa-4096", label: "RSA 4096" },
  { value: "p-256", label: "ECDSA P-256" },
  { value: "p-384", label: "ECDSA P-384" },
  { value: "p-521", label: "ECDSA P-521" },
] as const satisfies readonly { value: KeyKind; label: string }[];

const FORMATS = [
  { value: "openssh", label: "OpenSSH" },
  { value: "pem", label: "PEM" },
  { value: "jwk", label: "JWK" },
] as const satisfies readonly { value: KeyFormat; label: string }[];

/** Shows one key file with buttons to copy and save it. */
const KeyPanel = ({
  title,
  file,
  hint,
}: {
  title: string;
  file?: KeyFile;
  hint: string;
}) => (
  <div className="space-y-2">
    <KeyField
      label={title}
      value={file?.text ?? ""}
      rows={10}
      readOnly
      placeholder="Press Generate to make a key pair"
      hint={hint}
    />
    <div className="flex flex-wrap gap-2">
      <CopyButton value={file?.text ?? ""} />
      <Button
        variant="secondary"
        size="sm"
        disabled={!file}
        onClick={() =>
          file && downloadText(file.text, file.name, "application/octet-stream")
        }
      >
        <Download aria-hidden="true" />
        {file ? `Save ${file.name}` : "Save"}
      </Button>
    </div>
  </div>
);

/** Key pair generator for SSH, TLS and JWT use, with OpenSSH, PEM and JWK output. */
const KeyPairGenerator = () => {
  const [kind, setKind] = useState<KeyKind>("ed25519");
  const [format, setFormat] = useState<KeyFormat>("openssh");
  const [comment, setComment] = useState("");
  const [pair, setPair] = useState<KeyPair | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const files = useMemo(
    () => pair && writeKeyFiles(pair, format, comment.trim()),
    [pair, format, comment],
  );
  const fingerprintTask = useMemo(
    () => pair && (() => sshFingerprint(pair)),
    [pair],
  );
  const fingerprint = useAsyncValue(fingerprintTask);

  /** Changes the kind of key and clears the old pair, which no longer fits the choice. */
  const changeKind = (next: KeyKind) => {
    setKind(next);
    setPair(null);
    setError("");
  };

  /** Creates a new pair; large RSA keys can take a few seconds. */
  const generate = async () => {
    setBusy(true);
    setError("");
    try {
      setPair(await createKeyPair(kind));
    } catch {
      setPair(null);
      setError(
        "This browser can't create this kind of key. Update it, or choose RSA or ECDSA.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Key"
          value={kind}
          options={KINDS}
          onChange={changeKind}
        />
        <InlineSelect
          label="Format"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <Button
          size="sm"
          className="ml-auto"
          disabled={busy}
          onClick={() => void generate()}
        >
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <KeyRound aria-hidden="true" />
          )}
          {busy ? "Generating…" : "Generate"}
        </Button>
      </OptionBar>

      {format === "openssh" && (
        <TextField
          label="Comment, optional"
          value={comment}
          onChange={setComment}
          placeholder="e.g. asha@work-laptop"
          hint="Helps you recognise the key later. It becomes part of the public key."
          spellCheck={false}
          autoCapitalize="off"
        />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <KeyPanel
          title="Private key"
          file={files?.privateKey}
          hint="Keep this secret. It isn't stored here, so save it before you leave the page."
        />
        <KeyPanel
          title="Public key"
          file={files?.publicKey}
          hint="Safe to share. This is the half you give to servers and services."
        />
      </div>

      {format === "openssh" && fingerprint && (
        <p className="text-sm break-all">
          <span className="text-muted">Fingerprint:</span>{" "}
          <span className="font-mono text-[13px]">{fingerprint}</span>
        </p>
      )}
      <StatusLine error={error} />
    </div>
  );
};

export default KeyPairGenerator;
