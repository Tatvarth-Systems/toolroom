"use client";

import { InlineSelect } from "@/tools/data/_table/controls";

/** Lets the visitor choose between several microphones or cameras. */
export const DeviceSelect = ({
  label,
  list,
  value,
  onChange,
}: {
  label: string;
  list: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) =>
  list.length > 1 && (
    <InlineSelect
      label={label}
      value={
        list.some((device) => device.value === value) ? value : list[0].value
      }
      options={list}
      onChange={onChange}
    />
  );
