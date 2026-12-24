"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

import { LinkQr } from "../_kit/link-qr";
import { LinkRow, LinkRows } from "../_kit/link-row";
import { COUNTRIES } from "./countries";
import { chatHtml, chatLink, readPhone } from "./logic";

const COUNTRY_OPTIONS = COUNTRIES.map(({ name, code }) => ({
  value: name,
  label: `${name} (+${code})`,
}));

const STARTERS = [
  { label: "Order", text: "Hello! I'd like to order: " },
  { label: "Booking", text: "Hello! I'd like to book a table for " },
  { label: "Question", text: "Hello! I have a question about " },
  { label: "Price", text: "Hello! What does this cost? " },
] as const;

/** Makes wa.me links with a message and a QR code. */
const WhatsappLinkGenerator = () => {
  const [countryName, setCountryName] = useState(COUNTRIES[0].name);
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const country =
    COUNTRIES.find(({ name }) => name === countryName) ?? COUNTRIES[0];
  const { number, error, warning } = readPhone(phone, country);
  const link =
    !error && (number || message.trim())
      ? chatLink(number ?? "", message)
      : undefined;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Country"
            options={COUNTRY_OPTIONS}
            value={countryName}
            onChange={setCountryName}
            hint="Not in the list? Type the number with + and its code"
          />
          <TextField
            label="WhatsApp number"
            inputMode="tel"
            placeholder="98765 43210"
            value={phone}
            onChange={setPhone}
            error={error}
            hint="Leave empty to let people choose whom to send the message to"
          />
        </div>
        <TextField
          label="Message, if you like"
          rows={5}
          value={message}
          onChange={setMessage}
          placeholder="Hello! I'd like to order…"
          hint="It waits in the chat box. Nothing is sent until the person taps Send."
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Start with</span>
          {STARTERS.map(({ label, text }) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => setMessage(text)}
            >
              {label}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPhone("");
              setMessage("");
            }}
            disabled={!phone && !message}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div className="min-w-0 space-y-4">
        {link ? (
          <>
            <LinkRows>
              <LinkRow
                name={number ? "Your chat link" : "Link with a message only"}
                link={link}
                note={
                  number
                    ? `Opens a chat with +${number}`
                    : "Opens a list of chats to choose from"
                }
                warning={warning}
              />
            </LinkRows>
            <LinkQr
              value={link}
              label="QR code that opens the WhatsApp chat"
              filename="whatsapp-qr"
            />
            <details className="text-sm">
              <summary className="cursor-pointer text-muted">
                HTML for a website
              </summary>
              <pre className="mt-2 mb-2 max-h-48 overflow-auto rounded-md bg-surface-muted p-3 text-xs break-all whitespace-pre-wrap">
                {chatHtml(link)}
              </pre>
              <CopyButton value={chatHtml(link)} />
            </details>
          </>
        ) : (
          <ResultEmpty>{error ?? "Enter a number or a message"}</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default WhatsappLinkGenerator;
