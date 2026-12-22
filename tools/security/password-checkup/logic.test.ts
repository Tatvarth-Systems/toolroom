import { describe, expect, it } from "vitest";

import {
  findReused,
  findSimilar,
  findWeak,
  readLogins,
  SAMPLE,
  siteOf,
  stemOf,
  writeTodo,
  type Login,
} from "./logic";

/** Reads an export that must be valid. */
const read = (text: string) => {
  const result = readLogins(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

/** Makes a login with only the fields a test needs. */
const login = (site: string, password: string): Login => ({
  site,
  password,
  username: "",
  insecure: false,
});

describe("readLogins", () => {
  it.each([
    ["Chrome", "name,url,username,password,note\nA,https://a.com/x,me,pw,"],
    [
      "Safari",
      "Title,URL,Username,Password,Notes,OTPAuth\nA,https://a.com/,me,pw,,",
    ],
    [
      "Firefox",
      '"url","username","password","httpRealm"\n"https://a.com","me","pw",""',
    ],
    [
      "Bitwarden",
      "folder,favorite,type,name,notes,fields,reprompt,login_uri,login_username,login_password,login_totp\n,,login,A,,,0,https://www.a.com,me,pw,",
    ],
  ])("reads a %s export", (_, text) => {
    expect(read(text).logins).toEqual([
      { site: "a.com", username: "me", password: "pw", insecure: false },
    ]);
  });

  it("reads apps, plain names and entries without a password", () => {
    const { logins, skipped } = read(
      "name,url,username,password\nApp,android://k3y==@com.example.app/,a,x\nRouter,,admin,y\nPasskey,https://b.com,c,",
    );
    expect(logins.map(({ site }) => site)).toEqual([
      "com.example.app",
      "Router",
    ]);
    expect(skipped).toBe(1);
  });

  it("explains files it can't use", () => {
    expect(readLogins("")).toMatchObject({ ok: false });
    expect(readLogins("a,b\n1,2")).toMatchObject({
      ok: false,
      error: expect.stringContaining("no password column"),
    });
  });
});

it("shortens hosts to the part one company owns", () => {
  expect(siteOf("accounts.google.com")).toBe("google.com");
  expect(siteOf("netbanking.example.co.in")).toBe("example.co.in");
  expect(siteOf("192.168.1.1")).toBe("192.168.1.1");
  expect(siteOf("localhost")).toBe("localhost");
});

it("finds the same password on different websites only", () => {
  const logins = [
    login("a.com", "one"),
    login("a.com", "one"),
    login("b.com", "two"),
    login("c.com", "two"),
  ];
  expect(findReused(logins)).toEqual([[logins[2], logins[3]]]);
});

it("finds passwords built on the same word", () => {
  expect(["Bruno@123", "bruno2024", "Br0no!"].map(stemOf)).toEqual([
    "bruno",
    "bruno",
    "brono",
  ]);
  const logins = [
    login("a.com", "Bruno@123"),
    login("b.com", "bruno2024"),
    login("c.com", "h7#Vq2!mZx9$"),
    login("d.com", "123456"),
    login("e.com", "987654"),
  ];
  expect(findSimilar(logins)).toEqual([[logins[0], logins[1]]]);
});

it("sorts weak passwords first and never writes passwords to the list", () => {
  const { logins } = read(SAMPLE);
  const weak = findWeak(
    logins,
    new Map([
      ["Bruno@123", 1],
      ["qwerty123", 0],
    ]),
  );
  expect(weak[0].password).toBe("qwerty123");
  const todo = writeTodo({
    reused: findReused(logins),
    similar: findSimilar(logins),
    weak,
    insecure: logins.filter(({ insecure }) => insecure),
  });
  expect(todo[1][2]).toContain("; ");
  const text = JSON.stringify(todo);
  for (const { password } of logins) expect(text).not.toContain(password);
  expect(text).not.toContain("bank");
  expect(text).toContain("http://");
});
