"use client";

import { useId } from "react";

import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { useHydrated } from "@/lib/use-hydrated";

import { currentName, placeName, PLACES, type ClockStyle } from "./zones";

/** Returns the visitor's own time zone; India's while rendering on the server, which can't know it. */
export const useLocalZone = (): string =>
  useHydrated()
    ? currentName(Intl.DateTimeFormat().resolvedOptions().timeZone)
    : "Asia/Kolkata";

/** Dropdown of time zones, with well-known places first and every other zone after them. */
export const ZonePicker = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (zone: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
}) => {
  const id = useId();
  // Servers and browsers know slightly different lists, so the full one waits for the browser.
  const hydrated = useHydrated();
  const known = new Set<string>(PLACES.map(({ zone }) => zone));
  const others = hydrated
    ? [
        ...new Set(
          [...Intl.supportedValuesOf("timeZone"), ...(value ? [value] : [])]
            .map(currentName)
            .filter((zone) => !known.has(zone)),
        ),
      ].sort()
    : [];

  return (
    <Field id={id} label={label}>
      <Select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full"
      >
        {placeholder && <option value="">{placeholder}</option>}
        <optgroup label="Common places">
          {PLACES.map(({ zone, label: name }) => (
            <option key={zone} value={zone}>
              {name}
            </option>
          ))}
        </optgroup>
        {others.length > 0 && (
          <optgroup label="All other time zones">
            {others.map((zone) => (
              <option key={zone} value={zone}>
                {zone.includes("/")
                  ? `${placeName(zone)} (${zone.split("/")[0]})`
                  : zone}
              </option>
            ))}
          </optgroup>
        )}
      </Select>
    </Field>
  );
};

const STYLES = [
  { value: "12", label: "12-hour" },
  { value: "24", label: "24-hour" },
] as const;

/** Switches between 12-hour and 24-hour times. */
export const ClockStylePicker = ({
  value,
  onChange,
}: {
  value: ClockStyle;
  onChange: (style: ClockStyle) => void;
}) => (
  <SegmentedControl
    label="Clock style"
    options={STYLES}
    value={value}
    onChange={onChange}
  />
);
