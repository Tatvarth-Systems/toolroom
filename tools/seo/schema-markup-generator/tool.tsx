"use client";

import { useState } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { KINDS, type SchemaField } from "./kinds";
import { buildSchema, checkSchema, fieldProblem, writeScript } from "./logic";

const KIND_OPTIONS = KINDS.map(({ value, label }) => ({ value, label }));

/** Boxes that need more than one line. */
const TALL = new Set(["long", "lines", "urls", "hours", "trail"]);

/** One box of the form, of the kind its value needs. */
const FormField = ({
  field,
  value,
  onChange,
}: {
  field: SchemaField;
  value: string;
  onChange: (value: string) => void;
}) => {
  const { key, input, options, hint, need } = field;
  const label = (
    <>
      {field.label}
      {need === "required" && (
        <span className="ml-1.5 text-xs font-normal text-muted">required</span>
      )}
    </>
  );
  const error = fieldProblem(field, value) || undefined;
  if (input === "select")
    return (
      <SelectField
        label={label}
        options={options ?? []}
        value={value || (options?.[0].value ?? "")}
        onChange={onChange}
        hint={hint}
      />
    );
  if (input === "date")
    return (
      <DateField label={label} value={value} onChange={onChange} hint={hint} />
    );
  if (input === "moment")
    return (
      <Field id={`schema-${key}`} label={label} hint={hint}>
        <Input
          id={`schema-${key}`}
          type="datetime-local"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="tabular-nums"
        />
      </Field>
    );
  const isAddress = input === "url" || input === "urls" || input === "trail";
  return (
    <TextField
      label={label}
      value={value}
      onChange={onChange}
      hint={hint}
      error={error}
      rows={TALL.has(input) ? 3 : undefined}
      inputMode={
        input === "url" ? "url" : input === "price" ? "decimal" : undefined
      }
      autoCapitalize={isAddress ? "none" : undefined}
      spellCheck={isAddress ? false : undefined}
      className={TALL.has(input) ? "sm:col-span-2" : undefined}
    />
  );
};

/** Builds structured data for a page from a form, checks it and writes the script tag. */
const SchemaMarkupGenerator = () => {
  const [kindValue, setKindValue] = useState(KINDS[0].value);
  // Each type keeps its own entries, so switching back and forth loses nothing.
  const [forms, setForms] = useState<Record<string, Record<string, string>>>(
    () => Object.fromEntries(KINDS.map((kind) => [kind.value, kind.example])),
  );
  const kind = KINDS.find(({ value }) => value === kindValue) ?? KINDS[0];
  const values = forms[kind.value];
  const schema = buildSchema(kind, values);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label="What is the page about?"
          options={KIND_OPTIONS}
          value={kind.value}
          onChange={setKindValue}
          className="w-full sm:w-64"
        />
        <Button
          variant="ghost"
          onClick={() => setForms({ ...forms, [kind.value]: {} })}
        >
          Clear
        </Button>
        <Button
          variant="ghost"
          onClick={() => setForms({ ...forms, [kind.value]: kind.example })}
        >
          Example
        </Button>
      </div>
      <p className="text-sm text-muted">{kind.about}</p>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="grid min-w-0 content-start gap-4 sm:grid-cols-2">
          {kind.fields.map((field) => (
            <FormField
              key={`${kind.value}-${field.key}`}
              field={field}
              value={values[field.key] ?? ""}
              onChange={(value) =>
                setForms({
                  ...forms,
                  [kind.value]: { ...values, [field.key]: value },
                })
              }
            />
          ))}
        </div>
        <div className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:self-start">
          <CheckList checks={checkSchema(kind, values)} />
          <TextOutput
            label="Markup for the page"
            value={schema ? writeScript(schema) : ""}
            placeholder="Fill in the form to see the markup"
            filename={`${kind.value}-schema.html`}
            mono
          />
        </div>
      </div>
    </div>
  );
};

export default SchemaMarkupGenerator;
