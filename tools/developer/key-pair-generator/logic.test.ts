import { execFileSync } from "node:child_process";
import { createPrivateKey, createPublicKey } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

import {
  createKeyPair,
  sshFingerprint,
  writeKeyFiles,
  type KeyKind,
} from "./logic";

const folder = mkdtempSync(join(tmpdir(), "toolroom-keys-"));
afterAll(() => rmSync(folder, { recursive: true }));

const KINDS: KeyKind[] = [
  "ed25519",
  "rsa-2048",
  "rsa-3072",
  "p-256",
  "p-384",
  "p-521",
];

describe.each(KINDS)("%s", (kind) => {
  it("is accepted by ssh-keygen, with the same public key and fingerprint", async () => {
    const pair = await createKeyPair(kind);
    const files = writeKeyFiles(pair, "openssh", "asha@laptop");
    const path = join(folder, `${kind}-key`);
    writeFileSync(path, files.privateKey.text, { mode: 0o600 });
    const publicLine = execFileSync("ssh-keygen", ["-y", "-f", path]);
    expect(files.publicKey.text.split(" ").slice(0, 2)).toEqual(
      publicLine.toString().trim().split(" ").slice(0, 2),
    );
    writeFileSync(`${path}.pub`, files.publicKey.text);
    const listing = execFileSync("ssh-keygen", ["-l", "-f", `${path}.pub`]);
    expect(listing.toString()).toContain(await sshFingerprint(pair));
    expect(listing.toString()).toContain("asha@laptop");
  });

  it("writes PEM and JWK files that hold the same pair", async () => {
    const pair = await createKeyPair(kind);
    const pem = writeKeyFiles(pair, "pem", "");
    const jwk = writeKeyFiles(pair, "jwk", "");
    /** Returns a public key in one comparable form. */
    const spki = (key: ReturnType<typeof createPublicKey>) =>
      key.export({ type: "spki", format: "pem" });
    const fromPem = createPublicKey(createPrivateKey(pem.privateKey.text));
    expect(spki(fromPem)).toBe(pem.publicKey.text);
    const publicJwk = JSON.parse(jwk.publicKey.text);
    expect(publicJwk.d).toBeUndefined();
    expect(spki(createPublicKey({ key: publicJwk, format: "jwk" }))).toBe(
      pem.publicKey.text,
    );
    expect(
      createPrivateKey({ key: JSON.parse(jwk.privateKey.text), format: "jwk" })
        .type,
    ).toBe("private");
  });
});
