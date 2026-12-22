"use client";

import { useMemo, useState } from "react";
import { Download, Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { qrGrid, qrPath, qrSvg, type QrStrength } from "@/lib/qr";

import {
  colourProblem,
  contactPayload,
  linkPayload,
  wifiPayload,
  type Contact,
  type Payload,
  type Wifi,
} from "./logic";
import { qrPng } from "./png";

const KINDS = [
  { value: "link", label: "Link" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "contact", label: "Contact" },
  { value: "text", label: "Text" },
] as const;
type Kind = (typeof KINDS)[number]["value"];

const SECURITY = [
  { value: "WPA", label: "WPA, WPA2 or WPA3" },
  { value: "WEP", label: "WEP (old routers)" },
  { value: "nopass", label: "No password" },
];

const STRENGTHS = [
  { value: "M", label: "Normal, up to 15% damage" },
  { value: "Q", label: "Strong, up to 25% damage" },
  { value: "H", label: "Strongest, up to 30% damage" },
];

const HINTS: Record<Kind, string> = {
  link: "Enter a web address",
  wifi: "Enter the network's name",
  contact: "Enter a name",
  text: "Type some text",
};

const NO_WIFI: Wifi = {
  name: "",
  password: "",
  security: "WPA",
  hidden: false,
};
const NO_CONTACT: Contact = {
  first: "",
  last: "",
  company: "",
  title: "",
  phone: "",
  email: "",
  website: "",
  address: "",
};

/** More squares across than this, and a code printed small is hard to scan. */
const BUSY = 65;

/** A colour swatch that opens the device's own colour picker. */
const ColourField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
    <input
      type="color"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="size-9 cursor-pointer rounded-md border border-border bg-surface p-1"
    />
    {label}
  </label>
);

/** QR code generator for links, Wi-Fi, contacts and text. */
const QrCodeGenerator = () => {
  const [kind, setKind] = useState<Kind>("link");
  const [link, setLink] = useState("https://example.com/menu");
  const [text, setText] = useState("");
  const [wifi, setWifi] = useState(NO_WIFI);
  const [contact, setContact] = useState(NO_CONTACT);
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [strength, setStrength] = useState<QrStrength>("M");
  const [failed, setFailed] = useState(false);

  const payloads: Record<Kind, () => Payload> = {
    link: () => linkPayload(link),
    wifi: () => wifiPayload(wifi),
    contact: () => contactPayload(contact),
    text: () => (text.trim() ? { text } : {}),
  };
  const { text: payload, error } = payloads[kind]();
  const grid = useMemo(() => {
    if (!payload) return undefined;
    try {
      return qrGrid(payload, strength);
    } catch {
      // The library throws when the text is longer than the largest code can hold.
      return undefined;
    }
  }, [payload, strength]);
  const problem = colourProblem(dark, light);

  /** Prepares the props for one box of the contact form. */
  const card = (key: keyof Contact) => ({
    value: contact[key],
    onChange: (value: string) => setContact({ ...contact, [key]: value }),
  });

  /** Blanks the form in view and puts the colours back. */
  const clear = () => {
    setLink("");
    setText("");
    setWifi(NO_WIFI);
    setContact(NO_CONTACT);
    setDark("#000000");
    setLight("#ffffff");
  };

  /** Saves the code as a picture, or says so if the browser can't make one. */
  const savePng = async () => {
    if (!grid) return;
    try {
      downloadBlob(await qrPng(grid, dark, light), `qr-${kind}.png`);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-8">
      <div className="space-y-5">
        <SegmentedControl
          label="What the code holds"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        {kind === "link" && (
          <TextField
            label="Web address"
            placeholder="example.com/menu"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            value={link}
            onChange={setLink}
            error={error}
            hint="The code opens this address for as long as the page exists"
          />
        )}
        {kind === "text" && (
          <TextField
            label="Text"
            rows={5}
            value={text}
            onChange={setText}
            hint="Shorter text gives a code that is easier to scan"
          />
        )}
        {kind === "wifi" && (
          <div className="space-y-4">
            <TextField
              label="Network name"
              autoCapitalize="none"
              spellCheck={false}
              value={wifi.name}
              onChange={(name) => setWifi({ ...wifi, name })}
              hint="Exactly as your phone shows it, with capital letters"
            />
            <SelectField
              label="Security"
              options={SECURITY}
              value={wifi.security}
              onChange={(security) =>
                setWifi({ ...wifi, security: security as Wifi["security"] })
              }
            />
            {wifi.security !== "nopass" && (
              <TextField
                label="Password"
                autoCapitalize="none"
                spellCheck={false}
                value={wifi.password}
                onChange={(password) => setWifi({ ...wifi, password })}
                error={error}
                hint="Anyone who scans the code can read it"
              />
            )}
            <Checkbox
              label="Hidden network"
              checked={wifi.hidden}
              onChange={(event) =>
                setWifi({ ...wifi, hidden: event.target.checked })
              }
            />
          </div>
        )}
        {kind === "contact" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="First name" {...card("first")} />
            <TextField label="Last name" {...card("last")} />
            <TextField label="Company" {...card("company")} />
            <TextField label="Job title" {...card("title")} />
            <TextField
              label="Phone"
              inputMode="tel"
              placeholder="+91 98765 43210"
              {...card("phone")}
            />
            <TextField label="Email" inputMode="email" {...card("email")} />
            <TextField label="Website" inputMode="url" {...card("website")} />
            <TextField label="Address" {...card("address")} />
            {error && (
              <p role="alert" className="text-sm text-danger sm:col-span-2">
                {error}
              </p>
            )}
          </div>
        )}
        <div className="space-y-4 border-t border-dashed border-border-strong pt-5">
          <SelectField
            label="Protection against damage"
            options={STRENGTHS}
            value={strength}
            onChange={(value) => setStrength(value as QrStrength)}
            hint="Choose a stronger one for stickers and outdoor signs"
          />
          <div className="flex flex-wrap items-center gap-5">
            <ColourField label="Squares" value={dark} onChange={setDark} />
            <ColourField label="Background" value={light} onChange={setLight} />
          </div>
          {problem && (
            <p role="alert" className="text-sm text-danger">
              {problem}
            </p>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={clear}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <div className="min-w-0 space-y-4">
        {payload && grid ? (
          <>
            <div className="overflow-hidden rounded-card border border-border-strong">
              <svg
                viewBox={`0 0 ${grid.length} ${grid.length}`}
                role="img"
                aria-label="Your QR code"
                shapeRendering="crispEdges"
                className="block w-full"
              >
                <rect width={grid.length} height={grid.length} fill={light} />
                <path d={qrPath(grid)} fill={dark} />
              </svg>
            </div>
            {grid.length > BUSY && (
              <p className="text-sm text-muted">
                This code holds a lot, so its squares are small. Print it at
                least 5 cm wide, or shorten the content.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={savePng}>
                <Download aria-hidden="true" />
                Download PNG
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  downloadText(
                    qrSvg(grid, dark, light),
                    `qr-${kind}.svg`,
                    "image/svg+xml",
                  )
                }
              >
                <Download aria-hidden="true" />
                SVG for print
              </Button>
            </div>
            {failed && (
              <p role="alert" className="text-sm text-danger">
                Your browser couldn’t make the picture. Try the SVG instead.
              </p>
            )}
            <details className="text-sm">
              <summary className="cursor-pointer text-muted">
                What the code says
              </summary>
              <pre className="mt-2 mb-2 max-h-48 overflow-auto rounded-md bg-surface-muted p-3 text-xs break-all whitespace-pre-wrap">
                {payload}
              </pre>
              <CopyButton value={payload} />
            </details>
            <p className="text-xs text-muted">
              Scan it with your own phone before you print it.
            </p>
          </>
        ) : (
          <ResultEmpty>
            {payload
              ? "This is too long for a QR code. Shorten it, or use a link."
              : (error ?? HINTS[kind])}
          </ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default QrCodeGenerator;
