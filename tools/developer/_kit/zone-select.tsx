"use client";

import { useMemo } from "react";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";

/** Native list of every time zone the browser knows. */
export const ZoneSelect = ({
  id,
  zone,
  onChange,
}: {
  id: string;
  zone: string;
  onChange: (zone: string) => void;
}) => {
  const zones = useMemo(
    () => [...new Set(["UTC", zone, ...Intl.supportedValuesOf("timeZone")])],
    [zone],
  );
  return (
    <Field id={id} label="Time zone">
      <Select
        id={id}
        value={zone}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full"
      >
        {zones.map((name) => (
          <option key={name} value={name}>
            {name.replaceAll("_", " ")}
          </option>
        ))}
      </Select>
    </Field>
  );
};
