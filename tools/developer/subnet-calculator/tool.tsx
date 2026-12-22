"use client";

import { useState } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";

import { BITS, writeAddress, writeLongIpv6 } from "../_kit/ip";
import { ValueList } from "../_kit/value-list";
import {
  contains,
  describeKind,
  parseRange,
  parseSubnet,
  rangeToSubnets,
  splitSubnet,
  subnetSize,
  usableRange,
  writeCount,
  writeMask,
  writeSubnet,
  type Subnet,
} from "./logic";

/** Networks shown when one is split; more would only slow the page down. */
const LIMIT = 256;

/** Everything about one network. */
const Details = ({ subnet }: { subnet: Subnet }) => {
  const { version, prefix, first, last } = subnet;
  const { from, to, count } = usableRange(subnet);
  /** Writes an address of this network's family. */
  const write = (value: bigint) => writeAddress({ version, value });
  const v4 = version === 4;
  return (
    <ValueList
      items={[
        { label: "Network", value: writeSubnet(subnet), highlighted: true },
        ...(v4
          ? [
              { label: "Subnet mask", value: writeMask(prefix) },
              { label: "Wildcard mask", value: writeMask(prefix, true) },
            ]
          : [{ label: "Written in full", value: writeLongIpv6(first) }]),
        {
          label: v4 && prefix < 31 ? "First usable" : "First address",
          value: write(from),
        },
        {
          label: v4 && prefix < 31 ? "Last usable" : "Last address",
          value: write(to),
        },
        ...(v4 && prefix < 31
          ? [{ label: "Broadcast", value: write(last) }]
          : []),
        {
          label: v4 ? "Usable addresses" : "Addresses",
          value: writeCount(count),
        },
        ...(v4 && prefix < 31
          ? [
              {
                label: "All addresses",
                value: writeCount(subnetSize(4, prefix)),
              },
            ]
          : []),
        { label: "Kind", value: describeKind(subnet) },
      ]}
    />
  );
};

/** Checks whether an address or a smaller network lies inside. */
const InsideCheck = ({ subnet }: { subnet: Subnet }) => {
  const [text, setText] = useState("");
  const other = text.trim() ? parseSubnet(text) : undefined;
  const inside = other?.ok && contains(subnet, other.value);
  return (
    <section className="space-y-3" aria-labelledby="inside">
      <h3 id="inside" className="font-display text-lg font-semibold">
        Is this address inside?
      </h3>
      <TextField
        label="Address or network"
        value={text}
        onChange={setText}
        placeholder={subnet.version === 4 ? "192.168.1.50" : "2001:db8::1"}
        error={other && !other.ok ? other.error : undefined}
        spellCheck={false}
        className="max-w-md"
      />
      {other?.ok && (
        <p
          role="status"
          className={`text-sm font-medium ${inside ? "text-success" : "text-danger"}`}
        >
          {inside
            ? `Yes, ${text.trim()} is inside ${writeSubnet(subnet)}.`
            : contains(other.value, subnet)
              ? `No, it is the other way round: ${text.trim()} contains ${writeSubnet(subnet)}.`
              : `No, ${text.trim()} is outside ${writeSubnet(subnet)}.`}
        </p>
      )}
    </section>
  );
};

/** List of networks with a button that copies them all. */
const SubnetTable = ({
  subnets,
  total,
}: {
  subnets: readonly Subnet[];
  total: bigint;
}) => (
  <div className="space-y-2">
    <div className="relative max-h-96 overflow-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-surface-muted text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Network</th>
            <th className="px-3 py-2 font-medium">From</th>
            <th className="px-3 py-2 font-medium">To</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border font-mono text-[13px]">
          {subnets.map((item) => (
            <tr key={writeSubnet(item)}>
              <td className="px-3 py-1.5 whitespace-nowrap">
                {writeSubnet(item)}
              </td>
              <td className="px-3 py-1.5 whitespace-nowrap">
                {writeAddress({ version: item.version, value: item.first })}
              </td>
              <td className="px-3 py-1.5 whitespace-nowrap">
                {writeAddress({ version: item.version, value: item.last })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
      <span>
        {total > BigInt(subnets.length)
          ? `The first ${subnets.length} of ${writeCount(total)} networks`
          : `${subnets.length} ${subnets.length === 1 ? "network" : "networks"}`}
      </span>
      <CopyButton
        value={subnets.map(writeSubnet).join("\n")}
        label="Copy list"
      />
    </div>
  </div>
);

/** Splits a network into equal parts. */
const Split = ({ subnet }: { subnet: Subnet }) => {
  const [chosen, setChosen] = useState(0);
  const max = BITS[subnet.version];
  const start = subnet.prefix + 1;
  const prefix =
    chosen >= start && chosen <= max
      ? chosen
      : Math.min(
          max,
          subnet.version === 6 && subnet.prefix < 64 ? 64 : subnet.prefix + 2,
        );
  const { subnets, total } = splitSubnet(subnet, subnet.prefix, prefix, LIMIT);
  return (
    <section className="space-y-3" aria-labelledby="split">
      <h3 id="split" className="font-display text-lg font-semibold">
        Split it into smaller networks
      </h3>
      <InlineSelect
        label="Size of each"
        value={String(prefix)}
        options={Array.from({ length: max - start + 1 }, (_, index) => {
          const value = start + index;
          return {
            value: String(value),
            label: `/${value}, ${writeCount(subnetSize(subnet.version, value))} addresses`,
          };
        })}
        onChange={(value) => setChosen(Number(value))}
      />
      <SubnetTable subnets={subnets} total={total} />
    </section>
  );
};

/** Subnet calculator for IPv4 and IPv6. */
const SubnetCalculator = () => {
  const [text, setText] = useState("192.168.1.0/24");
  const range = parseRange(text);
  const joined = range && rangeToSubnets(...range);
  const parsed = text.trim() && !range ? parseSubnet(text) : undefined;
  const error =
    joined && !joined.ok
      ? joined.error
      : parsed && !parsed.ok
        ? parsed.error
        : undefined;

  return (
    <div className="space-y-6">
      <TextField
        label="Address and size, or a range"
        value={text}
        onChange={setText}
        placeholder="10.0.0.0/16"
        hint="10.0.0.5/24, 10.0.0.5 255.255.255.0, 2001:db8::/48, or 10.0.0.5 - 10.0.0.90"
        spellCheck={false}
        autoCapitalize="off"
      />
      {error && <StatusLine error={error} />}
      {joined?.ok && (
        <section className="space-y-3" aria-labelledby="range">
          <h3 id="range" className="font-display text-lg font-semibold">
            Networks that cover this range exactly
          </h3>
          <SubnetTable
            subnets={joined.value}
            total={BigInt(joined.value.length)}
          />
        </section>
      )}
      {parsed?.ok && (
        <>
          <Details subnet={parsed.value} />
          <InsideCheck subnet={parsed.value} />
          {parsed.value.prefix < BITS[parsed.value.version] && (
            <Split subnet={parsed.value} />
          )}
        </>
      )}
    </div>
  );
};

export default SubnetCalculator;
