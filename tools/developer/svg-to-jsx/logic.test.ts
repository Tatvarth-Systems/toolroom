import { createElement, type ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { componentName, svgToJsx, type SvgOptions } from "./logic";

const DEFAULTS: SvgOptions = {
  output: "component",
  name: "Icon",
  typescript: true,
  currentColor: false,
  removeSize: false,
};

/** Converts an SVG and returns the result, or an error in the same shape. */
const convert = (svg: string, options: Partial<SvgOptions> = {}) => {
  const result = svgToJsx(svg, { ...DEFAULTS, ...options });
  return result.ok ? result.value : { code: result.error.message, notes: [] };
};

/** Compiles the component and renders it with React, collecting React's warnings. */
const render = (svg: string, options: Partial<SvgOptions> = {}) => {
  const { outputText, diagnostics } = ts.transpileModule(
    convert(svg, options).code,
    {
      reportDiagnostics: true,
      fileName: "icon.tsx",
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  );
  expect(diagnostics).toEqual([]);
  const loaded = { exports: {} as { default: ComponentType } };
  new Function("module", "exports", "require", outputText)(
    loaded,
    loaded.exports,
    () => runtime,
  );
  const warnings = vi.spyOn(console, "error").mockImplementation(() => {});
  const html = renderToStaticMarkup(createElement(loaded.exports.default));
  const messages = warnings.mock.calls.map((call) => String(call[0]));
  warnings.mockRestore();
  return { html, messages };
};

const ICON =
  '<?xml version="1.0"?><!-- Generator --><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" class="icon" stroke-width="2"><path fill-rule="evenodd" d="M0 0h24" fill="#f00"/></svg>';

describe("svgToJsx", () => {
  it("writes a typed component", () => {
    expect(convert(ICON).code).toBe(`import type { SVGProps } from "react";

const Icon = (props: SVGProps<SVGSVGElement>) => (
  <svg width="24" height="24" className="icon" strokeWidth="2" {...props}>
    <path fillRule="evenodd" d="M0 0h24" fill="#f00" />
  </svg>
);

export default Icon;
`);
  });

  it("writes plain JSX that can take its size and colour from CSS", () => {
    expect(
      convert(ICON, { output: "jsx", currentColor: true, removeSize: true })
        .code,
    )
      .toBe(`<svg className="icon" strokeWidth="2" viewBox="0 0 24 24" fill="currentColor">
  <path fillRule="evenodd" d="M0 0h24" fill="currentColor" />
</svg>
`);
  });

  it("renders the same markup in React, without warnings", () => {
    const svg =
      '<svg viewBox="0 0 10 10" xmlns:xlink="http://www.w3.org/1999/xlink"><defs><linearGradient id="g"><stop offset="0" stop-color="red"></stop></linearGradient></defs><g clip-path="url(#c)" style="fill: red; mix-blend-mode: multiply; --x: 1"><text x="1" text-anchor="middle">a {b} <tspan font-weight="700">₹ &amp; c</tspan> d</text></g><use xlink:href="#g"></use><title>Two  spaces</title></svg>';
    const { html, messages } = render(svg);
    expect(messages).toEqual([]);
    expect(html).toBe(
      svg
        .replace(' xmlns:xlink="http://www.w3.org/1999/xlink"', "")
        .replace("xlink:href", "href")
        .replace(
          "fill: red; mix-blend-mode: multiply; --x: 1",
          "fill:red;mix-blend-mode:multiply;--x:1",
        ),
    );
  });

  it("keeps style blocks and awkward values", () => {
    const { html, messages } = render(
      '<svg><style><![CDATA[.a{content:"`${x}\\2014"}]]></style><path data-a-b="say &quot;hi&quot; \\n" aria-label="x" tabindex="0" d="M0 0\n  L1 1"/></svg>',
    );
    expect(messages).toEqual([]);
    expect(html).toContain("`${x}\\2014");
    expect(html).toContain('data-a-b="say &quot;hi&quot; \\n"');
  });

  it("keeps a second gradient colour, spaces between words and sizes it can't replace", () => {
    const options = { output: "jsx", currentColor: true } as const;
    expect(
      convert('<svg><stop stop-color="#f00"/></svg>', options).code,
    ).toContain('stopColor="#f00"');
    const { html } = render(
      '<svg viewBox="0 0 9 9"><text><tspan>a</tspan> <tspan>b</tspan></text></svg>',
    );
    expect(html).toContain("</tspan> <tspan>");
    const kept = convert('<svg width="50%" height="50%"><path/></svg>', {
      output: "jsx",
      removeSize: true,
    });
    expect(kept.code).toContain('width="50%"');
    expect(kept.notes.join()).toContain("The size was kept");
    expect(
      convert('<svg><a href="java&#10;script:x()"><path/></a></svg>', options)
        .code,
    ).not.toContain("script");
  });

  it("removes scripts, handlers and data from drawing programs, and says so", () => {
    const { code, notes } = convert(
      '<svg xmlns:inkscape="u" inkscape:version="1" onload="x()"><script>y()</script><metadata>m</metadata><inkscape:grid/><a href="javascript:z()"><path style="fill:red !important" id="p"/></a></svg>',
      { output: "jsx" },
    );
    expect(code).toBe(
      '<svg>\n  <a>\n    <path style={{ fill: "red" }} id="p" />\n  </a>\n</svg>\n',
    );
    expect(notes).toHaveLength(3);
  });

  it("reads Illustrator entities", () => {
    expect(
      convert(
        '<!DOCTYPE svg [<!ENTITY ns_svg "http://x">]><svg xmlns="&ns_svg;"><desc>&ns_svg;</desc></svg>',
        { output: "jsx" },
      ).code,
    ).toContain("<desc>http://x</desc>");
  });

  it("leaves none, gradients and currentColor alone", () => {
    const { code, notes } = convert(
      '<svg fill="none"><path fill="url(#a)" stroke="#000"/><path stroke="#FFF"/></svg>',
      { output: "jsx", currentColor: true },
    );
    expect(code).toContain('<svg fill="none">');
    expect(code).toContain('<path fill="url(#a)" stroke="currentColor" />');
    expect(notes[0]).toContain("2 different colours");
  });

  it("explains input that isn't an SVG", () => {
    expect(convert("<div/>").code).toBe("This is <div>, not <svg>");
    expect(convert("<svg><path></svg>").code).toContain("Expected </path>");
  });
});

describe("componentName", () => {
  it("turns file names into component names", () => {
    expect(["arrow-left.svg", "24px", "", "नाम"].map(componentName)).toEqual([
      "ArrowLeft",
      "Icon24px",
      "Icon",
      "Iconनाम",
    ]);
  });
});
