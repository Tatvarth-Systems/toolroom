import { describe, expect, it } from "vitest";

import { jsonToToml, tomlToJson } from "./logic";

/** Unwraps a result into its output and notes, or the error with its position. */
const read = (result: ReturnType<typeof tomlToJson>) =>
  result.ok
    ? [result.value.output, ...result.value.notes]
    : [`${result.error.message} @${result.error.line}:${result.error.column}`];

describe("tomlToJson", () => {
  it("refuses dates that don't exist", () => {
    expect(read(tomlToJson('x = 1\na = 2026-02-30 # "', "2"))[0]).toBe(
      "2026-02-30 isn't a date in the calendar @2:5",
    );
    expect(read(tomlToJson("a = [2026-04-31]", "2"))[0]).toContain(
      "2026-04-31",
    );
    expect(
      read(
        tomlToJson(
          'a = "= 2026-02-30"\n2026-02-30 = 1\nb = 2024-02-29T10:00:00Z',
          "none",
        ),
      )[0],
    ).toBe('{"a":"= 2026-02-30","2026-02-30":1,"b":"2024-02-29T10:00:00Z"}');
  });

  it("converts tables, lists of tables and dotted keys", () => {
    expect(
      JSON.parse(
        read(
          tomlToJson(
            'title = "x"\na.b = 1\n[server]\nports = [1, 2]\n[[user]]\nname = "A"\n[[user]]\nname = "B"\n',
            "2",
          ),
        )[0],
      ),
    ).toEqual({
      title: "x",
      a: { b: 1 },
      server: { ports: [1, 2] },
      user: [{ name: "A" }, { name: "B" }],
    });
  });

  it("writes dates as text and keeps large numbers exact", () => {
    expect(
      read(
        tomlToJson(
          "a = 1979-05-27T07:32:00Z\nb = 1979-05-27\nc = 07:32:00.5\nd = 9223372036854775807\ne = 0xff\nf = 1_000",
          "none",
        ),
      )[0],
    ).toBe(
      '{"a":"1979-05-27T07:32:00Z","b":"1979-05-27","c":"07:32:00.500","d":9223372036854775807,"e":255,"f":1000}',
    );
  });

  it("says when a number has no JSON form", () => {
    expect(read(tomlToJson("[a]\nb = inf\nc = [nan]", "none"))).toEqual([
      '{"a":{"b":null,"c":[null]}}',
      'JSON has no infinity or "not a number", so this became null: a.b, a.c[0].',
    ]);
  });

  it("reports errors with a line", () => {
    expect(read(tomlToJson("a = 1\nb = hello\n", "2"))[0]).toMatch(
      /^[A-Z].* @2:\d+$/,
    );
    expect(read(tomlToJson("a = 1\na = 2", "2"))[0]).toMatch(/@2:\d+$/);
  });
});

describe("jsonToToml", () => {
  it("writes long and decimal numbers as they are", () => {
    const [output, ...notes] = read(
      jsonToToml(
        '{"m":9007199254740993,"v":0.30000000000000004,"p":1.0,"s":"1.0"}',
      ),
    );
    expect(output).toBe(
      'm = 9007199254740993\nv = 0.30000000000000004\np = 1.0\ns = "1.0"\n',
    );
    expect(notes).toEqual([]);
    expect(read(jsonToToml('{"a":12345678901234567890}'))[1]).toContain(
      "64-bit",
    );
    expect(read(jsonToToml('{"a":1,"a":2}'))[1]).toContain("“a”");
  });

  it("writes tables that read back the same", () => {
    const data = {
      name: "x",
      "odd key": true,
      server: { port: 80, hosts: ["a", "b"] },
      users: [{ id: 1 }, { id: 2.5 }],
    };
    const [output] = read(jsonToToml(JSON.stringify(data)));
    expect(output).toContain("[server]");
    expect(output).toContain("[[users]]");
    expect(JSON.parse(read(tomlToJson(output, "2"))[0])).toEqual(data);
  });

  it("leaves out null and says so", () => {
    expect(read(jsonToToml('{"a":1,"b":{"c":null}}'))[1]).toBe(
      "TOML has no null, so this was left out: b.c.",
    );
    expect(read(jsonToToml('{"a":[1,null]}'))[0]).toContain("replace a[1]");
  });

  it("refuses a list at the top and keeps a 64-bit number", () => {
    expect(read(jsonToToml("[1]"))[0]).toContain("must be an object");
    expect(
      read(jsonToToml('{"a":9223372036854775807,"b":"9223372036854775807"}')),
    ).toEqual(['a = 9223372036854775807\nb = "9223372036854775807"\n']);
    expect(read(jsonToToml('{"b":"9223372036854775807"}'))).toHaveLength(1);
  });
});
