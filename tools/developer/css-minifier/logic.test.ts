import { describe, expect, it } from "vitest";

import { beautifyCss } from "./beautify";
import { minifyCss } from "./logic";

/** Minifies CSS and returns the result, or the error with its position. */
const minify = (css: string, keepLicences = true) => {
  const result = minifyCss(css, keepLicences);
  return result.ok
    ? result.value
    : `${result.error.message} @${result.error.line}:${result.error.column}`;
};

describe("minifyCss", () => {
  it("removes comments, spacing and the last semicolon", () => {
    expect(
      minify(
        "/* x */\n.a ,\n.b > .c {\n  color : red ;\n  margin: 0 auto;\n}\n",
      ),
    ).toBe(".a,.b>.c{color:red;margin:0 auto}");
    expect(minify("a{}b{c{}}d{e:f}")).toBe("d{e:f}");
  });

  it("shortens colours and decimals only where that is safe", () => {
    expect(
      minify(
        "a{color:#AABBCC;background:#aabbccdd;margin:-0.5em 0.25em 10.50px}",
      ),
    ).toBe("a{color:#ABC;background:#abcd;margin:-.5em .25em 10.50px}");
    expect(
      minify("a{color:#aabbcd;filter:progid:X(startColorstr=#ffaabbcc)}"),
    ).toBe("a{color:#aabbcd;filter:progid:X(startColorstr=#ffaabbcc)}");
    expect(minify("#aabbcc{--c: #aabbcc;fill:url(#aabbcc)}")).toBe(
      "#aabbcc{--c:#aabbcc;fill:url(#aabbcc)}",
    );
  });

  it("keeps spaces that carry meaning", () => {
    expect(minify("a{width:calc( 100% - (2 * 1rem) + 1px )}")).toBe(
      "a{width:calc(100% - (2 * 1rem) + 1px)}",
    );
    expect(
      minify("@media  screen and (min-width : 600px) , print{a :hover{b:c}}"),
    ).toBe("@media screen and (min-width:600px),print{a :hover{b:c}}");
    expect(minify("a{margin:1px/**/2px;--empty: ;--x:1}")).toBe(
      "a{margin:1px 2px;--empty: ;--x:1}",
    );
    expect(minify("[a = 'b  c' i] .d{e:f}")).toBe("[a = 'b  c' i] .d{e:f}");
  });

  it("doesn't change what a selector matches", () => {
    expect(minify(".a/**/.b{c:d}")).toBe(".a.b{c:d}");
    expect(minify("a /* x */ .b{c:d}")).toBe("a .b{c:d}");
    expect(minify("@scope (.a :hover){b{c:d}}")).toBe(
      "@scope (.a :hover){b{c:d}}",
    );
    expect(minify("@supports selector(a :hover){b{c:d}}")).toBe(
      "@supports selector(a :hover){b{c:d}}",
    );
  });

  it("leaves strings, addresses and escapes alone", () => {
    expect(
      minify(
        `a{content:"/* x */  ; }";background:url( data:image/png;base64,AA== )}`,
      ),
    ).toBe(
      `a{content:"/* x */  ; }";background:url(data:image/png;base64,AA==)}`,
    );
    expect(minify(".sm\\:w-1\\/2 .x\\> .y{a:b}")).toBe(
      ".sm\\:w-1\\/2 .x\\> .y{a:b}",
    );
  });

  it("handles nesting, at-rules and custom property blocks", () => {
    expect(
      minify('@charset "utf-8";\n@import url(a.css) screen;\n@layer a , b;'),
    ).toBe('@charset "utf-8";@import url(a.css) screen;@layer a,b;');
    expect(
      minify(".a{ color:red; &:hover{ color:blue; } > b { c:d } e:f; }"),
    ).toBe(".a{color:red;&:hover{color:blue}>b{c:d}e:f}");
    expect(
      minify("@layer x{}@keyframes k{from{}to{a:b}}a{--m:{ b:c };d:e}"),
    ).toBe("@layer x{}@keyframes k{from{}to{a:b}}a{--m:{ b:c };d:e}");
  });

  it("keeps licence comments when asked", () => {
    const css = "/*! MIT */\na{b:c;/*! d */}";
    expect(minify(css)).toBe("/*! MIT */a{b:c;/*! d */}");
    expect(minify(css, false)).toBe("a{b:c}");
  });

  it("points at mistakes", () => {
    expect(minify("a{b:c}\n/* long */ d{\n")).toBe(
      "This { is never closed @2:13",
    );
    expect(minify("a{b:c}}")).toBe("This } has no matching { @1:7");
    expect(minify("a{\n b:calc(1px;\n}")).toBe("This ( is never closed @2:8");
    expect(minify('a{b:"c\n}')).toBe("This text is missing its end quote @1:5");
    expect(minify("a{b:c}\n// d\ne{f:g}")).toMatch(/no \/\/ comments.* @2:1$/);
    expect(minify("a{/* b }")).toBe("This comment is never closed @1:3");
  });
});

describe("beautifyCss", () => {
  it("puts one declaration on each line", () => {
    expect(
      beautifyCss("a>b{color:red;margin:0}@media print{c{d:e}}", "2"),
    ).toBe(
      "a > b {\n  color: red;\n  margin: 0\n}\n\n@media print {\n  c {\n    d: e\n  }\n}\n",
    );
  });
});
