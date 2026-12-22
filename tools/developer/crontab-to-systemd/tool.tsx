"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { NoteList } from "../_kit/note-list";
import { convertCrontab } from "./logic";

const SCOPES = [
  { value: "system", label: "The whole computer" },
  { value: "user", label: "Only me" },
] as const;

/** Turns crontab lines into systemd service and timer files. */
const CrontabToSystemd = () => {
  const [text, setText] = useState(
    "0 3 * * 1-5 /usr/local/bin/backup.sh --all",
  );
  const [name, setName] = useState("backup");
  const [scope, setScope] = useState<"system" | "user">("system");
  const [hasUser, setHasUser] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const result = useMemo(
    () =>
      text.trim()
        ? convertCrontab(text, { name, scope, hasUser, persistent })
        : undefined,
    [text, name, scope, hasUser, persistent],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <TextField
          label="Crontab"
          value={text}
          onChange={setText}
          rows={4}
          placeholder="0 3 * * * /usr/local/bin/backup.sh"
          hint="One line or a whole crontab. Settings such as PATH= are carried over."
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        <TextField
          label="Name of the job"
          value={name}
          onChange={setName}
          spellCheck={false}
          autoCapitalize="off"
          className="max-w-sm"
        />
        <OptionBar>
          <InlineSelect
            label="Runs for"
            value={scope}
            options={SCOPES}
            onChange={setScope}
          />
          <Checkbox
            label="Catch up on missed runs"
            checked={persistent}
            onChange={(event) => setPersistent(event.target.checked)}
          />
          <Checkbox
            label="Lines have a user name (/etc/crontab)"
            checked={hasUser}
            onChange={(event) => setHasUser(event.target.checked)}
          />
        </OptionBar>
        <StatusLine
          error={result && !result.ok ? result.error : undefined}
          success={
            result?.ok
              ? result.value.jobs.length === 1
                ? result.value.jobs[0].schedule
                : `${result.value.jobs.length} jobs`
              : undefined
          }
        />
      </div>
      {result?.ok && (
        <>
          <NoteList notes={result.value.notes} />
          {result.value.jobs.map((job) => (
            <section key={job.name} className="space-y-3" aria-label={job.name}>
              {result.value.jobs.length > 1 && (
                <p className="text-sm">
                  <span className="font-medium">{job.name}</span>{" "}
                  <span className="text-muted">{job.schedule}</span>
                </p>
              )}
              <div className="grid gap-4 lg:grid-cols-2">
                {job.files.map((file) => (
                  <OutputPanel
                    key={file.name}
                    id={file.name.replaceAll(".", "-")}
                    label={file.name}
                    value={file.text}
                    filename={file.name}
                    mime="text/plain"
                    placeholder=""
                  />
                ))}
              </div>
            </section>
          ))}
          <OutputPanel
            id="install-commands"
            label="Install and start it"
            value={result.value.install}
            filename="install.sh"
            mime="text/plain"
            placeholder=""
          />
        </>
      )}
    </div>
  );
};

export default CrontabToSystemd;
