"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowDownUp,
  Mails,
  Paperclip,
  RotateCcw,
  Search,
  Table2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { downloadBlob } from "@/lib/download";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { formatBytes } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { MadeFiles } from "../_kit/made-files";
import { Progress } from "../_kit/progress";
import { splitName } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import type { PlacedFile } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import { MailOpener } from "../_mail/mail-opener";
import { MailView } from "../_mail/mail-view";
import { makeMailSample } from "../_mail/sample-file";
import {
  choicesOf,
  filterRows,
  NO_FILTER,
  toRows,
  type MboxFilter,
  type MboxRow,
} from "./logic";
import { MessageList } from "./message-list";

/** Finds the mailbox among what was dropped. Apple Mail saves a folder with a file called "mbox" in it. */
const pickMailbox = (placed: readonly PlacedFile[]): File | undefined =>
  (
    placed.find(({ path }) => /(^|\/)mbox$/i.test(path)) ??
    placed.find(({ path }) => /\.mbox$/i.test(path)) ??
    placed[0]
  )?.file;

/** Shows one message of the mailbox. */
const Message = ({
  file,
  row,
  onClose,
}: {
  file: File;
  row: MboxRow;
  onClose: () => void;
}) => {
  const input = useMemo(() => ({ file, row }), [file, row]);
  const {
    busy,
    output: mail,
    error,
    cancel,
  } = useAutoJob("readMboxMail", input);
  const [inside, setInside] = useState<File | null>(null);
  return (
    <section
      aria-label="Message"
      className="space-y-4 rounded-lg border border-border p-4"
    >
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X aria-hidden="true" />
          Close
        </Button>
      </div>
      {busy && <Progress label="Opening the message" onCancel={cancel} />}
      {error && <StatusLine error={error} />}
      {mail && <MailView mail={mail} onOpen={setInside} />}
      {inside && (
        <MailOpener
          key={inside.name}
          start={inside}
          onEnd={() => setInside(null)}
          sample="eml"
          title=""
          hint=""
        />
      )}
    </section>
  );
};

/** The messages of a mailbox, with search and ways to save them. */
const Mailbox = ({ file, rows }: { file: File; rows: readonly MboxRow[] }) => {
  const [filter, setFilter] = useState<MboxFilter>(NO_FILTER);
  const [oldestFirst, setOldestFirst] = useState(false);
  const [current, setCurrent] = useState<MboxRow>();
  const message = useRef<HTMLDivElement>(null);
  const { labels, years } = useMemo(() => choicesOf(rows), [rows]);
  const shown = useMemo(
    () => filterRows(rows, filter, oldestFirst),
    [rows, filter, oldestFirst],
  );
  const [what, setWhat] = useState<"messages" | "attachments">("messages");
  const stem = splitName(file.name)[0];
  const work = useMemo(
    () => ({
      file,
      rows: shown,
      what,
      name: `${stem} ${what}.zip`,
    }),
    [file, shown, what, stem],
  );
  const { run, cancel, read } = useJob("exportMbox");
  const { busy, progress, output, error } = read(work);

  /** Changes some of the filter. */
  const change = (part: Partial<MboxFilter>) =>
    setFilter({ ...filter, ...part });
  /** Opens a message and brings it into view. */
  const open = (row: MboxRow) => {
    setCurrent(row);
    requestAnimationFrame(() =>
      message.current?.scrollIntoView({ block: "nearest" }),
    );
  };
  /** Saves the messages of the list. */
  const save = async () => {
    const made = (await run(work))?.made;
    if (made) downloadBlob(made.data, made.name);
  };
  const withFiles = shown.filter(({ attachments }) => attachments).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="relative min-w-0 flex-[1_1_16rem]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Search people and subjects"
            placeholder="Search people and subjects"
            className="pl-9"
            value={filter.search}
            onChange={(event) => change({ search: event.target.value })}
          />
        </div>
        {years.length > 1 && (
          <InlineSelect
            label="Year"
            value={filter.year}
            options={[
              { value: "", label: "All" },
              ...years.map((year) => ({ value: year, label: year })),
            ]}
            onChange={(year) => change({ year })}
          />
        )}
        {labels.length > 1 && (
          <InlineSelect
            label="Label"
            value={filter.label}
            options={[
              { value: "", label: "All" },
              ...labels.map((label) => ({ value: label, label })),
            ]}
            onChange={(label) => change({ label })}
          />
        )}
        <Checkbox
          label="With attachments"
          checked={filter.attachments}
          onChange={() => change({ attachments: !filter.attachments })}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm">
          <span className="font-medium">
            {amountOf(shown.length, "message")}
          </span>
          {shown.length < rows.length && (
            <span className="text-muted">
              {" "}
              of {rows.length.toLocaleString("en-US")}
            </span>
          )}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOldestFirst(!oldestFirst)}
        >
          <ArrowDownUp aria-hidden="true" />
          {oldestFirst ? "Oldest first" : "Newest first"}
        </Button>
      </div>
      {shown.length ? (
        <MessageList rows={shown} current={current} onOpen={open} />
      ) : (
        <p className="rounded-lg border border-border px-4 py-6 text-center text-sm text-muted">
          No message fits. Try fewer words.
        </p>
      )}
      <div ref={message} className="scroll-mt-20">
        {current && (
          <Message
            key={current.id}
            file={file}
            row={current}
            onClose={() => setCurrent(undefined)}
          />
        )}
      </div>
      {shown.length > 0 && (
        <section
          aria-label="Save"
          className="space-y-3 rounded-lg border border-border p-4"
        >
          <h3 className="text-sm font-medium">
            Save {shown.length < rows.length ? "the" : "all"}{" "}
            {amountOf(shown.length, "message")}{" "}
            {shown.length < rows.length && "in the list"}
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            <InlineSelect
              label="Save"
              value={what}
              options={[
                { value: "messages", label: "Messages as EML files" },
                { value: "attachments", label: "Only their attachments" },
              ]}
              onChange={setWhat}
            />
            <Button
              size="sm"
              disabled={busy || (what === "attachments" && !withFiles)}
              onClick={() => void save()}
            >
              {what === "messages" ? (
                <Mails aria-hidden="true" />
              ) : (
                <Paperclip aria-hidden="true" />
              )}
              Save as ZIP
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                downloadBlob(
                  new Blob(
                    [
                      writeCsv(toRows(shown), {
                        bom: true,
                        guardFormulas: true,
                      }),
                    ],
                    { type: "text/csv" },
                  ),
                  `${stem} list.csv`,
                )
              }
            >
              <Table2 aria-hidden="true" />
              Save the list as CSV
            </Button>
          </div>
          {busy && (
            <Progress
              label="Collecting"
              progress={progress}
              onCancel={cancel}
            />
          )}
          {error && <StatusLine error={error} />}
          {output && <Failures items={output.failed} />}
          {output && !output.count && (
            <p className="text-sm text-muted">
              There are no attachments in these messages.
            </p>
          )}
          {output?.made && (
            <MadeFiles
              saved
              files={[output.made]}
              summary={`${amountOf(output.count, "file")} in it.`}
            />
          )}
        </section>
      )}
    </div>
  );
};

/** MBOX Viewer: opens whole mailboxes, such as those from Google Takeout, however large they are. */
const MboxViewer = () => {
  const [file, setFile] = useState<File>();
  const input = useMemo(() => (file ? { file } : null), [file]);
  const { busy, progress, output, error, cancel } = useAutoJob(
    "openMbox",
    input,
  );
  if (!file)
    return (
      <FolderDrop
        mail
        onFiles={(placed) => setFile(pickMailbox(placed))}
        title="Drop an MBOX file here"
        hint="Mailboxes of many gigabytes work too. They are read on this device, not uploaded."
        className="py-12"
      >
        <SampleButton
          onClick={() => void makeMailSample("mbox").then(setFile)}
        />
      </FolderDrop>
    );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        <p className="min-w-0 text-sm">
          <span className="font-medium break-all">{file.name}</span>{" "}
          <span className="text-muted">{formatBytes(file.size)}</span>
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            cancel();
            setFile(undefined);
          }}
        >
          <RotateCcw aria-hidden="true" />
          Another mailbox
        </Button>
      </div>
      {busy && (
        <Progress
          label="Looking through the mailbox"
          progress={progress}
          onCancel={() => setFile(undefined)}
        />
      )}
      {error && <StatusLine error={error} />}
      {output && <Mailbox key={file.name} file={file} rows={output.rows} />}
    </div>
  );
};

export default MboxViewer;
