"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { writeCurl } from "../_kit/curl";
import { NoteList } from "../_kit/note-list";
import { PairRows } from "../_kit/pair-rows";
import { SHELLS, type Shell } from "../_kit/shell";
import { BODY_TYPES, buildRequest, LOGINS, METHODS, type Form } from "./logic";

const START: Form = {
  method: "POST",
  url: "https://api.example.com/v1/orders",
  headers: [{ key: "Accept", value: "application/json" }],
  login: "none",
  user: "",
  secret: "",
  bodyType: "json",
  text: '{\n  "customer": "Asha Rao",\n  "quantity": 2\n}',
  fields: [],
  follow: false,
  insecure: false,
  timeout: "",
};

const HEADER_NAMES = {
  id: "header-names",
  names:
    "Accept Accept-Language Authorization Cache-Control Content-Type Cookie If-Match If-None-Match Origin Range Referer User-Agent X-Api-Key X-Requested-With".split(
      " ",
    ),
};

/** Options that only change what curl prints or saves. */
const EXTRAS = [
  { option: "-i", label: "Show response headers (-i)" },
  { option: "-v", label: "Show everything (-v)" },
  { option: "-s", label: "Hide progress (-s)" },
  { option: "--compressed", label: "Allow compression" },
] as const;

/** Form that writes a curl command for the visitor's shell. */
const CurlBuilder = () => {
  const [form, setForm] = useState<Form>(START);
  const [shell, setShell] = useState<Shell>("bash");
  const [multiline, setMultiline] = useState(true);
  const [extra, setExtra] = useState<string[]>([]);

  /** Changes some fields of the form. */
  const change = (next: Partial<Form>) =>
    setForm((current) => ({ ...current, ...next }));
  const { request, notes } = useMemo(() => buildRequest(form), [form]);
  const command = form.url.trim()
    ? writeCurl(request, { shell, multiline, extra })
    : "";
  const { bodyType, login } = form;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="grid items-end gap-4 sm:grid-cols-[auto_1fr]">
          <InlineSelect
            label="Method"
            value={form.method}
            options={METHODS}
            onChange={(method) => change({ method })}
          />
          <TextField
            label="Address"
            value={form.url}
            onChange={(url) => change({ url })}
            placeholder="https://api.example.com/items"
            spellCheck={false}
            autoCapitalize="off"
            inputMode="url"
          />
        </div>

        <section className="space-y-2" aria-labelledby="headers">
          <h3 id="headers" className="text-sm font-medium text-muted">
            Headers
          </h3>
          <PairRows
            label="Headers"
            rows={form.headers}
            onChange={(headers) => change({ headers })}
            empty={{ key: "", value: "" }}
            keyLabel="Header"
            addLabel="Add header"
            suggestions={HEADER_NAMES}
          />
        </section>

        <section className="space-y-3" aria-label="Login">
          <InlineSelect
            label="Login"
            value={login}
            options={LOGINS}
            onChange={(value) => change({ login: value, user: "", secret: "" })}
          />
          {login !== "none" && (
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {login !== "bearer" && (
                <TextField
                  label={login === "basic" ? "User" : "Header name"}
                  value={form.user}
                  onChange={(user) => change({ user })}
                  placeholder={login === "basic" ? "" : "X-Api-Key"}
                  spellCheck={false}
                  autoCapitalize="off"
                />
              )}
              <TextField
                label={
                  login === "bearer"
                    ? "Token"
                    : login === "basic"
                      ? "Password"
                      : "Key"
                }
                value={form.secret}
                onChange={(secret) => change({ secret })}
                hint="Stays on this page. Shells keep commands in their history, so prefer test keys."
                spellCheck={false}
                autoCapitalize="off"
              />
            </div>
          )}
        </section>

        <section className="space-y-3" aria-label="Body">
          <InlineSelect
            label="Body"
            value={bodyType}
            options={BODY_TYPES}
            onChange={(value) => change({ bodyType: value })}
          />
          {(bodyType === "json" || bodyType === "text") && (
            <TextField
              label={bodyType === "json" ? "JSON" : "Text"}
              value={form.text}
              onChange={(text) => change({ text })}
              rows={6}
              spellCheck={false}
              autoCapitalize="off"
              className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
            />
          )}
          {bodyType === "file" && (
            <TextField
              label="Path of the file"
              value={form.text}
              onChange={(text) => change({ text })}
              placeholder="photos/cat.jpg"
              hint="curl reads the file when you run the command."
              spellCheck={false}
              autoCapitalize="off"
            />
          )}
          {(bodyType === "form" || bodyType === "multipart") && (
            <>
              <PairRows
                label="Form fields"
                rows={form.fields}
                onChange={(fields) => change({ fields })}
                empty={{ key: "", value: "" }}
                keyLabel="Field"
                addLabel="Add field"
              />
              {bodyType === "multipart" && (
                <p className="text-sm text-muted">
                  To send a file, write @ and its path as the value, such as
                  @cat.jpg.
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5">
        <legend className="sr-only">Options</legend>
        <Checkbox
          label="Follow redirects (-L)"
          checked={form.follow}
          onChange={(event) => change({ follow: event.target.checked })}
        />
        <Checkbox
          label="Skip certificate check (-k)"
          checked={form.insecure}
          onChange={(event) => change({ insecure: event.target.checked })}
        />
        {EXTRAS.map(({ option, label }) => (
          <Checkbox
            key={option}
            label={label}
            checked={extra.includes(option)}
            onChange={(event) => {
              const { checked } = event.target;
              setExtra((current) =>
                checked
                  ? [...current, option]
                  : current.filter((item) => item !== option),
              );
            }}
          />
        ))}
        <TextField
          label="Time limit in seconds"
          value={form.timeout}
          onChange={(timeout) => change({ timeout })}
          placeholder="No limit"
          inputMode="decimal"
          className="w-44"
        />
      </fieldset>

      <div className="space-y-4">
        <OptionBar>
          <InlineSelect
            label="Write for"
            value={shell}
            options={SHELLS}
            onChange={setShell}
          />
          <Checkbox
            label="Several lines"
            checked={multiline}
            onChange={(event) => setMultiline(event.target.checked)}
          />
        </OptionBar>
        <NoteList notes={notes} />
        <OutputPanel
          id="curl-output"
          label="cURL command"
          value={command}
          filename={
            shell === "bash"
              ? "request.sh"
              : shell === "cmd"
                ? "request.txt"
                : "request.ps1"
          }
          mime="text/plain"
          placeholder="Enter an address to see the command"
        />
      </div>
    </div>
  );
};

export default CurlBuilder;
