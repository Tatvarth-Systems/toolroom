"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { useDataSource } from "@/tools/data/_table/data-input";

import { CodeTool } from "../_kit/code-tool";
import { KINDS, redact, type Kind } from "./logic";

const SAMPLE = `2026-12-22T10:15:30Z INFO  login user=asha.rao@shop.example ip=203.0.113.24
2026-12-22T10:15:31Z DEBUG connect postgres://orders:s3cret-pw@db.shop.example:5432/orders
2026-12-22T10:15:31Z DEBUG header Authorization: Basic ZGVtbzpwYXNzd29yZA==
2026-12-22T10:15:32Z WARN  status code=429 retry=30 password="correct horse" phone +91 98765 43210
2026-12-22T10:15:40Z ERROR ENOENT /home/asha/orders/config.yml user=asha.rao@shop.example`;

/** Names for the counts under the result. */
const NAMES: Record<string, [string, string]> = {
  SECRET: ["secret", "secrets"],
  EMAIL: ["email", "emails"],
  IP: ["IP address", "IP addresses"],
  CARD: ["card number", "card numbers"],
  PHONE: ["phone number", "phone numbers"],
  USER: ["user name", "user names"],
  WORD: ["own word", "own words"],
};

/** Hides private values in logs, config files and error messages. */
const SecretRedactor = () => {
  const source = useDataSource();
  const [kinds, setKinds] = useState<ReadonlySet<Kind>>(
    () => new Set(KINDS.map(({ id }) => id)),
  );
  const [words, setWords] = useState("");
  const text = useDeferredValue(source.text);
  const own = useDeferredValue(words);
  const result = useMemo(
    () => (text.trim() ? redact(text, kinds, own.split(",")) : undefined),
    [text, kinds, own],
  );
  /** Switches one kind of value on or off. */
  const toggle = (id: Kind) => {
    const next = new Set(kinds);
    if (!next.delete(id)) next.add(id);
    setKinds(next);
  };

  return (
    <CodeTool
      source={source}
      options={KINDS.map(({ id, label }) => (
        <Checkbox
          key={id}
          label={label}
          checked={kinds.has(id)}
          onChange={() => toggle(id)}
        />
      ))}
      input={{
        label: "Log or text",
        accept: ".log,.txt,.json,.yml,.yaml,.env,.conf,.ini,text/*",
        placeholder: "Paste a log, a config file or an error message",
        sample: SAMPLE,
      }}
      output={{
        label: "Safe to read through",
        value: result?.text ?? "",
        extension: "redacted.txt",
        mime: "text/plain",
        placeholder: "The text without private values appears here",
        name: "log",
      }}
      success={
        result &&
        (result.counts.length
          ? `Hidden: ${result.counts.map(({ label, count }) => `${count.toLocaleString("en-US")} ${NAMES[label][count === 1 ? 0 : 1]}`).join(", ")}`
          : "Nothing private was recognised")
      }
      notes={
        result
          ? [
              "Read the result before you share it. Names, unusual keys and private details in plain sentences can't be recognised.",
            ]
          : []
      }
    >
      <TextField
        label="Also hide these words"
        value={words}
        onChange={setWords}
        placeholder="customer name, project name, server name"
        hint="Separate them with commas. Capital letters make no difference."
        spellCheck={false}
      />
    </CodeTool>
  );
};

export default SecretRedactor;
