"use client";

import { useState } from "react";

import { Textarea } from "@/components/ui/textarea";

import { jsonFormatter } from "./logic";

/** Interactive UI for JSON Formatter; all processing stays in the browser. */
const Tool = () => {
  const [input, setInput] = useState("");

  return (
    <div className="space-y-4">
      <Textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste or type here…"
        aria-label="Input"
      />
      <output className="block font-mono text-sm">
        {jsonFormatter(input)}
      </output>
    </div>
  );
};

export default Tool;
