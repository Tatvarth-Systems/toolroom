"use client";

import { useId, useState } from "react";
import { Dices, LoaderCircle, Plus, Trash2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { KeyField } from "@/tools/developer/_kit/key-field";
import { randomString } from "@/tools/developer/_kit/random";

import { isCutByBcrypt } from "../_kit/password-hash-types";
import { useHashJob } from "../_kit/use-hash-job";
import {
  mergeFile,
  readLogins,
  SETTINGS,
  writeConfig,
  type Format,
  type Login,
  type Server,
} from "./logic";

const FORMATS = [
  { value: "bcrypt", label: "bcrypt: strongest, for Apache" },
  { value: "sha512crypt", label: "SHA-512 crypt: for nginx on Linux" },
  { value: "apr1", label: "Apache MD5 (apr1): works everywhere, weak" },
] as const satisfies readonly { value: Format; label: string }[];

const SERVERS = [
  { value: "apache", label: "Apache" },
  { value: "nginx", label: "nginx" },
] as const satisfies readonly { value: Server; label: string }[];

const PASSWORD_LETTERS = [
  ..."ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789",
];

/** Most users in one go; every one takes a moment to hash. */
const MOST_LOGINS = 50;

/** One user name and password, with a button that makes up a password. */
const LoginRow = ({
  login,
  number,
  onChange,
  onRemove,
}: {
  login: Login;
  number: number;
  onChange: (change: Partial<Login>) => void;
  onRemove?: () => void;
}) => {
  const id = useId();
  return (
    <li className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-2">
      <Input
        aria-label={`User name ${number}`}
        placeholder="User name"
        value={login.user}
        onChange={(event) => onChange({ user: event.target.value })}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <Input
        id={id}
        aria-label={`Password ${number}`}
        placeholder="Password"
        value={login.password}
        onChange={(event) => onChange({ password: event.target.value })}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="font-mono"
      />
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Make a random password for user ${number}`}
        title="Random password"
        onClick={() =>
          onChange({ password: randomString(PASSWORD_LETTERS, 16) })
        }
      >
        <Dices aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Remove user ${number}`}
        disabled={!onRemove}
        onClick={onRemove}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </li>
  );
};

/** Htpasswd generator for several users, with the matching Apache or nginx configuration. */
const HtpasswdGenerator = () => {
  const [logins, setLogins] = useState<Login[]>([
    { id: 0, user: "", password: "" },
  ]);
  const [nextId, setNextId] = useState(1);
  const [format, setFormat] = useState<Format>("bcrypt");
  const [existing, setExisting] = useState("");
  const [problem, setProblem] = useState("");
  const [server, setServer] = useState<Server>("apache");
  const [path, setPath] = useState("/etc/apache2/.htpasswd");
  const [realm, setRealm] = useState("Staff only");
  const [users, setUsers] = useState<string[]>([]);
  const { busy, failed, report, run, clear } = useHashJob();

  const file =
    report?.kind === "created"
      ? mergeFile(
          existing,
          report.hashes.map((hash, index) => ({ user: users[index], hash })),
        )
      : "";
  const config = writeConfig(server, path, realm);

  /** Changes the list and drops the file made from the old one. */
  const changeLogins = (next: Login[]) => {
    setLogins(next);
    setProblem("");
    clear();
  };

  /** Checks the list and hashes every password. */
  const create = () => {
    const ready = readLogins(logins);
    if (!ready.ok) {
      setProblem(ready.error);
      return;
    }
    setProblem("");
    setUsers(ready.value.map(({ user }) => user));
    run({
      kind: "create",
      passwords: ready.value.map(({ password }) => password),
      settings: SETTINGS[format],
    });
  };

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            create();
          }}
        >
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Users</legend>
            <ul className="space-y-2">
              {logins.map((login, index) => (
                <LoginRow
                  key={login.id}
                  login={login}
                  number={index + 1}
                  onChange={(change) =>
                    changeLogins(
                      logins.map((item) =>
                        item.id === login.id ? { ...item, ...change } : item,
                      ),
                    )
                  }
                  onRemove={
                    logins.length > 1
                      ? () =>
                          changeLogins(
                            logins.filter(({ id }) => id !== login.id),
                          )
                      : undefined
                  }
                />
              ))}
            </ul>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              disabled={logins.length >= MOST_LOGINS}
              onClick={() => {
                changeLogins([
                  ...logins,
                  { id: nextId, user: "", password: "" },
                ]);
                setNextId(nextId + 1);
              }}
            >
              <Plus aria-hidden="true" />
              Add a user
            </Button>
          </fieldset>
          <SelectField
            label="Format"
            value={format}
            options={FORMATS}
            onChange={(value) => {
              setFormat(value as Format);
              clear();
            }}
          />
          {format === "bcrypt" &&
            logins.some(({ password }) => isCutByBcrypt(password)) && (
              <p className="text-sm text-warning">
                bcrypt ignores everything after the first 72 bytes of a
                password.
              </p>
            )}
          <details>
            <summary className="cursor-pointer text-sm font-medium">
              Add to a file I already have
            </summary>
            <div className="mt-3">
              <KeyField
                label="Your current .htpasswd"
                value={existing}
                onChange={setExisting}
                rows={4}
                placeholder="ravi:$apr1$…"
                hint="Its lines are kept. A user who is in both gets the new password."
              />
            </div>
          </details>
          {(problem || failed) && (
            <p role="alert" className="text-sm text-danger">
              {problem || "Hashing didn't work. Please try again."}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus aria-hidden="true" />
            )}
            {busy ? "Working…" : "Create the file"}
          </Button>
        </form>

        <div className="min-w-0">
          <OutputPanel
            id="htpasswd"
            label=".htpasswd"
            value={file}
            // Browsers drop a leading dot, and add .txt to files of type text/plain.
            filename="htpasswd"
            mime="application/octet-stream"
            placeholder="user:hash lines appear here"
          />
          <p className="mt-2 text-xs text-muted">
            The download is called htpasswd, because browsers don&apos;t save
            names that start with a dot. Rename it to .htpasswd on the server.
          </p>
        </div>
      </div>

      <section className="space-y-4" aria-label="Server configuration">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-sans text-base font-semibold tracking-normal">
            Make the server use it
          </h2>
          <SegmentedControl
            label="Server"
            options={SERVERS}
            value={server}
            onChange={(next) => {
              // Follows the server only while the path is still one of ours.
              if (/^\/etc\/(?:apache2|nginx)\/\.htpasswd$/.test(path))
                setPath(
                  next === "apache"
                    ? "/etc/apache2/.htpasswd"
                    : "/etc/nginx/.htpasswd",
                );
              setServer(next);
            }}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Where the file is on the server"
            value={path}
            onChange={setPath}
            spellCheck={false}
          />
          <TextField
            label="Name shown in the login box"
            value={realm}
            onChange={setRealm}
          />
        </div>
        <div className="rounded-lg border border-border bg-surface-muted/50">
          <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-5">
            {config}
          </pre>
          <div className="border-t border-border px-3 py-2">
            <CopyButton value={config} label="Copy configuration" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default HtpasswdGenerator;
