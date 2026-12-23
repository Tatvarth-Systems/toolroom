"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, FileOutput, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";

import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { MadeFiles } from "../_kit/made-files";
import { Progress } from "../_kit/progress";
import { SampleButton } from "../_kit/sample-button";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import { MailView } from "./mail-view";
import { makeMailSample, type SampleKind } from "./sample-file";

type MailOpenerProps = {
  sample: SampleKind;
  accept?: string;
  title: string;
  hint: string;
  /** Offers to turn the files into .eml files. */
  convert?: boolean;
  filesFirst?: boolean;
  /** Opens this file at once, for an email that came with another one. */
  start?: File;
  /** Closes an opener that was started with a file. */
  onEnd?: () => void;
};

/** Opens email files and shows one at a time. The three viewers differ only in words and samples. */
export const MailOpener = ({
  sample,
  accept,
  title,
  hint,
  convert = false,
  filesFirst = false,
  start,
  onEnd,
}: MailOpenerProps) => {
  const [files, setFiles] = useState<readonly File[]>(start ? [start] : []);
  const [chosen, setChosen] = useState(0);
  /** Emails opened from inside another one, the innermost last. */
  const [inside, setInside] = useState<readonly File[]>([]);
  const file = inside.at(-1) ?? files[chosen];
  const input = useMemo(
    () => (file ? { file, name: file.name } : null),
    [file],
  );
  const { busy, output: mail, error, cancel } = useAutoJob("readMail", input);

  const all = useMemo(() => (files.length ? { files } : null), [files]);
  const conversion = useJob("mailsToEml");
  const converted = conversion.read(all);

  /** Shows other files. */
  const open = (next: readonly File[]) => {
    setFiles(next);
    setChosen(0);
    setInside([]);
  };
  /** Turns all files into .eml files and saves them. */
  const startConversion = async () => {
    if (!all) return;
    const made = (await conversion.run(all))?.made;
    if (made) downloadBlob(made.data, made.name);
  };

  if (!files.length)
    return (
      <FolderDrop
        folders={false}
        mail
        accept={accept}
        onFiles={(placed) => open(placed.map((one) => one.file))}
        title={title}
        hint={hint}
        className="py-12"
      >
        <SampleButton
          onClick={() =>
            void makeMailSample(sample).then((made) => open([made]))
          }
        />
      </FolderDrop>
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        {files.length > 1 ? (
          <InlineSelect
            label={`${files.length} files`}
            value={String(chosen)}
            options={files.map(({ name }, index) => ({
              value: String(index),
              label: name,
            }))}
            onChange={(value) => {
              setChosen(Number(value));
              setInside([]);
            }}
          />
        ) : (
          <p className="min-w-0 text-sm font-medium break-all">
            {files[0].name}
          </p>
        )}
        <div className="flex flex-wrap gap-1">
          {convert && (
            <Button
              variant="secondary"
              size="sm"
              disabled={converted.busy}
              onClick={() => void startConversion()}
            >
              <FileOutput aria-hidden="true" />
              {files.length > 1 ? "Save all as EML" : "Save as EML"}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (onEnd ? onEnd() : open([]))}
          >
            <RotateCcw aria-hidden="true" />
            {onEnd ? "Close" : "Other files"}
          </Button>
        </div>
      </div>
      {converted.busy && (
        <Progress
          label="Turning into EML"
          progress={converted.progress}
          onCancel={conversion.cancel}
        />
      )}
      {converted.error && <StatusLine error={converted.error} />}
      {converted.output && <Failures items={converted.output.failed} />}
      {converted.output?.made && (
        <MadeFiles
          saved
          files={[converted.output.made]}
          summary="Apple Mail, Thunderbird, Outlook and most other mail programs open EML files."
        />
      )}
      {inside.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setInside(inside.slice(0, -1))}
        >
          <ArrowLeft aria-hidden="true" />
          Back to the email it came with
        </Button>
      )}
      {busy && <Progress label="Reading the email" onCancel={cancel} />}
      {error && <StatusLine error={error} />}
      {mail && (
        <MailView
          mail={mail}
          filesFirst={filesFirst}
          onOpen={(next) => setInside([...inside, next])}
        />
      )}
    </div>
  );
};
