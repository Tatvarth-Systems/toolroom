import { describe, expect, it } from "vitest";

import { mergeFile, readLogins, userProblem, writeConfig } from "./logic";

describe("readLogins", () => {
  it("skips empty rows", () => {
    const row = { id: 1, user: "asha", password: "x" };
    expect(readLogins([row, { id: 2, user: "", password: "" }])).toEqual({
      ok: true,
      value: [row],
    });
  });

  it.each([
    [[], "Add a user"],
    [[["a:b", "x"]], "colon"],
    [[["", "x"]], "no user name"],
    [[["asha", ""]], "Set a password for asha"],
    [
      [
        ["asha", "x"],
        ["asha", "y"],
      ],
      "twice",
    ],
  ])("explains what is missing in %j", (rows, message) => {
    const result = readLogins(
      rows.map(([user, password], id) => ({ id, user, password })),
    );
    expect(result.ok ? "" : result.error).toContain(message);
  });

  it("refuses names a server would misread", () => {
    expect(userProblem("#asha")).toContain("comment");
    expect(userProblem(" asha")).toContain("spaces");
    expect(userProblem("é".repeat(128))).toContain("255");
    expect(userProblem("asha.p@example.com")).toBeUndefined();
  });
});

it("adds users to an existing file and replaces those it knows", () => {
  const file = "# staff\r\nasha:$apr1$old$x\r\nravi:$apr1$keep$x\r\n\r\n";
  expect(
    mergeFile(file, [
      { user: "asha", hash: "$2y$new" },
      { user: "meena", hash: "$2y$third" },
    ]),
  ).toBe("# staff\nasha:$2y$new\nravi:$apr1$keep$x\nmeena:$2y$third\n");
  expect(mergeFile("", [{ user: "a", hash: "b" }])).toBe("a:b\n");
});

it("writes configuration that a strange path or name can't break", () => {
  expect(writeConfig("nginx", "/etc/nginx/.htpasswd", "Staff only")).toBe(
    'location / {\n    auth_basic           "Staff only";\n    auth_basic_user_file /etc/nginx/.htpasswd;\n}',
  );
  expect(writeConfig("nginx", "/srv/my files/x", 'A "B"')).toContain(
    'auth_basic_user_file "/srv/my files/x"',
  );
  expect(writeConfig("apache", "/etc/apache2/.htpasswd", 'A "B"')).toContain(
    'AuthName "A \\"B\\""',
  );
});
