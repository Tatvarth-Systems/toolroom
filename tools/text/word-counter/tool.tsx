"use client";

import { useState } from "react";

import { Textarea } from "@/components/ui/textarea";

import { wordCounter } from "./logic";

/** Interactive UI for Word Counter; all processing stays in the browser. */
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
      <output className="block font-mono text-sm">{wordCounter(input)}</output>
    </div>
  );
};

export default Tool;
