"use client";

import { useMemo, useState } from "react";
import { Download, Plus, X } from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { ImageField, Pair, Section } from "@/tools/business/_documents/fields";
import { createZip } from "@/tools/data/_table/zip";
import { exactSvgUrl } from "@/tools/design/_kit/draw-svg";

import type { Measure } from "../_kit/draw";
import { fieldChecks } from "../_kit/field-checks";
import { ListInput } from "../_kit/list-input";
import { Making } from "../_kit/making";
import { checkFields, findFields } from "../_kit/merge";
import { RowPicker } from "../_kit/row-picker";
import { useMaking } from "../_kit/use-making";
import { useWork } from "../_kit/use-work";
import { WorkBar } from "../_kit/work-bar";
import {
  certificateNames,
  DESIGNS,
  drawCertificate,
  exampleCertificate,
  fillCertificate,
  KINDS,
  MOST_PEOPLE,
  MOST_SIGNERS,
  PAPERS,
  paperSize,
  peopleOf,
  restoreCertificate,
  SERIF,
  type Certificate,
  type Signer,
} from "./logic";

let context: CanvasRenderingContext2D | null | undefined;

/** Measures text in the font of the certificate. Browser only. */
const measureSerif: Measure = (text, size, isBold) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * size * 0.56;
  context.font = `${isBold ? 600 : 400} ${size}px ${SERIF}`;
  return context.measureText(text).width * 1.02;
};

/** Loads the code that makes files in the browser only, which keeps it out of the server. */
const loadMaker = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are made in the browser."))
    : import("./make-files");

/** Explains why files couldn't be made. */
const explain = (): string =>
  "The files couldn't be made. Your device may be short of memory. Try fewer people at a time.";

/** Reads the bytes of a file for the ZIP. */
const bytesOf = async (blob: Blob) => new Uint8Array(await blob.arrayBuffer());

/** Makes certificates for a list of people. */
const CertificateMaker = () => {
  const work = useWork(
    "certificate-maker",
    exampleCertificate,
    restoreCertificate,
  );
  const { work: certificate, change } = work;
  const [chosen, setChosen] = useState(0);
  const making = useMaking();

  const people = useMemo(() => peopleOf(certificate), [certificate]);
  const count = people.rows.length;
  const index = Math.min(chosen, Math.max(0, count - 1));
  const filled = useMemo(
    () => fillCertificate(certificate, people, index),
    [certificate, people, index],
  );
  const drawing = useMemo(
    () =>
      work.ready
        ? drawCertificate(certificate, filled, measureSerif)
        : undefined,
    [work.ready, certificate, filled],
  );
  const texts = [
    certificate.title,
    certificate.lead,
    certificate.name,
    certificate.body,
  ];
  const checks: Check[] = [
    ...(count
      ? fieldChecks(
          checkFields(
            texts.flatMap((text) => findFields(text).map(({ name }) => name)),
            people,
            { Number: "1" },
          ),
        )
      : [{ level: "missing" as const, text: "Add at least one person." }]),
    ...(count === MOST_PEOPLE
      ? [
          {
            level: "advice" as const,
            text: `The list is cut after ${MOST_PEOPLE} people. Do the rest in a second go.`,
          },
        ]
      : []),
  ];

  /** Changes one person who signs. */
  const changeSigner = (at: number, patch: Partial<Signer>) =>
    change({
      signers: certificate.signers.map((signer, one) =>
        one === at ? { ...signer, ...patch } : signer,
      ),
    });
  /** Draws the certificate of one row. */
  const draw = (row: number) =>
    drawCertificate(
      certificate,
      fillCertificate(certificate, people, row),
      measureSerif,
    );
  /** Names the files of all rows. */
  const names = (ending: string) =>
    certificateNames(
      people.rows.map((_, row) => fillCertificate(certificate, people, row)),
      ending,
    );
  const size = paperSize(certificate);

  /** Saves the certificate on the screen. */
  const saveThis = async (ending: "pdf" | "png") => {
    const made = await making.make(
      1,
      async () => {
        const { toPdf, toPicture } = await loadMaker();
        return ending === "png"
          ? toPicture(draw(index), "image/png")
          : toPdf(
              [await toPicture(draw(index), "image/jpeg")],
              size,
              certificate.title,
            );
      },
      explain,
    );
    if (made) downloadBlob(made[0], names(ending)[index]);
  };
  /** Saves all certificates as one PDF for printing. */
  const saveTogether = async () => {
    const pictures = await making.make(
      count,
      async (row) => (await loadMaker()).toPicture(draw(row), "image/jpeg"),
      explain,
    );
    if (!pictures) return;
    const made = await making.make(
      1,
      async () => (await loadMaker()).toPdf(pictures, size, certificate.title),
      explain,
    );
    if (made) downloadBlob(made[0], "certificates.pdf");
  };
  /** Saves a ZIP with one file for each person. */
  const saveEach = async (ending: "pdf" | "png") => {
    const files = await making.make(
      count,
      async (row) => {
        const { toPdf, toPicture } = await loadMaker();
        return bytesOf(
          ending === "png"
            ? await toPicture(draw(row), "image/png")
            : await toPdf(
                [await toPicture(draw(row), "image/jpeg")],
                size,
                certificate.title,
              ),
        );
      },
      explain,
    );
    if (!files) return;
    const fileNames = names(ending);
    downloadBlob(
      new Blob([
        createZip(
          files.map((data, row) => ({ name: fileNames[row], data })),
        ) as BlobPart,
      ]),
      "certificates.zip",
    );
  };
  const isBusy = Boolean(making.progress);

  return (
    <div className="space-y-8">
      <WorkBar work={work} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Section title="Text" open>
            <SelectField
              label="Start from"
              value=""
              onChange={(label) => {
                const kind = KINDS.find((one) => one.label === label);
                if (kind)
                  change({
                    title: kind.title,
                    lead: kind.lead,
                    body: kind.body,
                  });
              }}
              options={[
                { value: "", label: "Choose a wording" },
                ...KINDS.map(({ label }) => ({ value: label, label })),
              ]}
            />
            <TextField
              label="Your organisation"
              value={certificate.organisation}
              maxLength={200}
              onChange={(organisation) => change({ organisation })}
            />
            <TextField
              label="Title"
              value={certificate.title}
              maxLength={200}
              onChange={(title) => change({ title })}
            />
            <TextField
              label="Before the name"
              value={certificate.lead}
              maxLength={200}
              onChange={(lead) => change({ lead })}
            />
            <TextField
              label="Name"
              value={certificate.name}
              maxLength={200}
              onChange={(name) => change({ name })}
            />
            <TextField
              label="After the name"
              hint="Any heading of your list works as a field, such as {{Course}}. {{Date|date}} writes the month as a word."
              rows={3}
              value={certificate.body}
              maxLength={1000}
              onChange={(body) => change({ body })}
            />
          </Section>
          <Section title="People" open>
            <ListInput
              label="List of people"
              hint="Paste from Excel with headings, or just write one name on each line."
              value={certificate.people}
              onChange={(next) => {
                change({ people: next });
                setChosen(0);
              }}
              rows={6}
            />
          </Section>
          <Section title="Signatures">
            {certificate.signers.map((signer, at) => (
              <div key={at} className="space-y-3 border-b border-border pb-4">
                <Pair>
                  <TextField
                    label={`Name ${at + 1}`}
                    value={signer.name}
                    maxLength={200}
                    onChange={(name) => changeSigner(at, { name })}
                  />
                  <TextField
                    label="Job title"
                    value={signer.title}
                    maxLength={200}
                    onChange={(title) => changeSigner(at, { title })}
                  />
                </Pair>
                <ImageField
                  label={`Signature ${at + 1}`}
                  hint="Leave it out to sign by hand."
                  value={signer.picture}
                  onChange={(picture) => changeSigner(at, { picture })}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    change({
                      signers: certificate.signers.filter(
                        (_, one) => one !== at,
                      ),
                    })
                  }
                >
                  <X aria-hidden="true" />
                  Remove
                </Button>
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              disabled={certificate.signers.length >= MOST_SIGNERS}
              onClick={() =>
                change({
                  signers: [
                    ...certificate.signers,
                    { name: "", title: "", picture: "" },
                  ],
                })
              }
            >
              <Plus aria-hidden="true" />
              Add a signature
            </Button>
          </Section>
          <Section title="Numbers">
            <Checkbox
              label="Give every certificate a number"
              checked={certificate.isNumbered}
              onChange={(event) => change({ isNumbered: event.target.checked })}
            />
            {certificate.isNumbered && (
              <Pair>
                <TextField
                  label="Before the number"
                  value={certificate.prefix}
                  maxLength={40}
                  onChange={(prefix) => change({ prefix })}
                />
                <TextField
                  label="First number"
                  inputMode="numeric"
                  value={String(certificate.first)}
                  onChange={(typed) =>
                    change({
                      first: Number(typed.replace(/\D/g, "").slice(0, 7)),
                    })
                  }
                />
              </Pair>
            )}
          </Section>
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
          <Pair>
            <SelectField
              label="Design"
              value={certificate.design}
              onChange={(design) =>
                change({ design: design as Certificate["design"] })
              }
              options={[...DESIGNS]}
            />
            <ColorField
              label="Color"
              value={certificate.color}
              onChange={(color) => change({ color })}
            />
            <SelectField
              label="Paper"
              value={certificate.paper}
              onChange={(paper) =>
                change({ paper: paper as Certificate["paper"] })
              }
              options={[...PAPERS]}
            />
            <ImageField
              label="Logo"
              hint="PNG or JPG. It stays on your device."
              value={certificate.logo}
              onChange={(logo) => change({ logo })}
            />
          </Pair>
          <Checkbox
            label="Upright page"
            checked={certificate.isUpright}
            onChange={(event) => change({ isUpright: event.target.checked })}
          />
          <RowPicker
            index={index}
            count={count}
            name={filled.name}
            onChange={setChosen}
          />
          {drawing && (
            // eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise
            <img
              src={exactSvgUrl(drawing.svg)}
              alt={`${filled.title} for ${filled.name}`}
              width={drawing.width}
              height={drawing.height}
              className="mx-auto h-auto max-h-[44rem] w-auto max-w-full rounded border border-border bg-white"
            />
          )}
          <CheckList checks={checks} />
          <div className="flex flex-wrap gap-2">
            {count > 1 && (
              <>
                <Button disabled={isBusy} onClick={() => void saveTogether()}>
                  <Download aria-hidden="true" />
                  All {count} in one PDF
                </Button>
                <Button
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => void saveEach("pdf")}
                >
                  <Download aria-hidden="true" />
                  One PDF each
                </Button>
                <Button
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => void saveEach("png")}
                >
                  <Download aria-hidden="true" />
                  One PNG each
                </Button>
              </>
            )}
            <Button
              variant={count > 1 ? "ghost" : "primary"}
              disabled={isBusy || !count}
              onClick={() => void saveThis("pdf")}
            >
              This one as PDF
            </Button>
            <Button
              variant="ghost"
              disabled={isBusy || !count}
              onClick={() => void saveThis("png")}
            >
              This one as PNG
            </Button>
          </div>
          <Making {...making} />
        </div>
      </div>
    </div>
  );
};

export default CertificateMaker;
