"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { useDataSource } from "@/tools/data/_table/data-input";

import { CodeTool } from "../_kit/code-tool";
import { componentName, svgToJsx, type SvgOptions } from "./logic";

const OUTPUTS = [
  { value: "component", label: "Component" },
  { value: "jsx", label: "JSX only" },
] as const satisfies readonly {
  value: SvgOptions["output"];
  label: string;
}[];

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Exported from a drawing program -->
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1f2937" stroke-width="2" stroke-linecap="round" class="icon">
  <circle cx="12" cy="12" r="9"/>
  <path d="M12 7v5l3 2" style="stroke-linejoin: round"/>
</svg>`;

/** Returns an address that shows the SVG as a picture, where its scripts can't run. */
const previewAddress = (svg: string): string => {
  const markup = /<svg[^>]*\sxmlns\s*=/i.test(svg)
    ? svg.trim()
    : svg.trim().replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
};

/** SVG to JSX converter that cleans the file and can write a typed React component. */
const SvgToJsx = () => {
  const source = useDataSource();
  const [output, setOutput] = useState<SvgOptions["output"]>("component");
  const [typedName, setTypedName] = useState("");
  const [typescript, setTypescript] = useState(true);
  const [currentColor, setCurrentColor] = useState(false);
  const [removeSize, setRemoveSize] = useState(false);

  // An opened file names the component until the visitor types a name.
  const name = typedName || (source.file?.name ?? "Icon");
  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      text.trim()
        ? svgToJsx(text, { output, name, typescript, currentColor, removeSize })
        : undefined,
    [text, output, name, typescript, currentColor, removeSize],
  );

  return (
    <CodeTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Output"
            options={OUTPUTS}
            value={output}
            onChange={setOutput}
          />
          {output === "component" && (
            <Checkbox
              label="TypeScript"
              checked={typescript}
              onChange={(event) => setTypescript(event.target.checked)}
            />
          )}
          <Checkbox
            label="Use text colour (currentColor)"
            checked={currentColor}
            onChange={(event) => setCurrentColor(event.target.checked)}
          />
          <Checkbox
            label="Remove width and height"
            checked={removeSize}
            onChange={(event) => setRemoveSize(event.target.checked)}
          />
          {output === "component" && (
            <TextField
              label="Component name"
              value={typedName}
              onChange={setTypedName}
              placeholder={componentName(source.file?.name ?? "")}
              spellCheck={false}
              autoCapitalize="off"
            />
          )}
        </>
      }
      input={{
        label: "SVG input",
        accept: ".svg,image/svg+xml",
        placeholder: "Paste SVG code here or drop an .svg file",
        sample: SAMPLE,
      }}
      output={{
        label: typescript && output === "component" ? "TSX" : "JSX",
        value: result?.ok ? result.value.code : "",
        extension: typescript && output === "component" ? "tsx" : "jsx",
        mime: "text/plain",
        placeholder: "The component appears here",
        name: "icon",
      }}
      error={result && !result.ok ? result.error : undefined}
      notes={result?.ok ? result.value.notes : undefined}
    >
      {result?.ok && (
        <figure className="flex flex-wrap items-center gap-4">
          {/* A white tile, because many icons are black and would vanish in dark mode. */}
          <div className="flex size-28 items-center justify-center rounded-lg border border-border bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- a data address, nothing to optimise */}
            <img
              src={previewAddress(text)}
              alt="The SVG you pasted"
              className="size-full object-contain"
            />
          </div>
          <figcaption className="text-sm text-muted">
            Your original SVG
          </figcaption>
        </figure>
      )}
    </CodeTool>
  );
};

export default SvgToJsx;
