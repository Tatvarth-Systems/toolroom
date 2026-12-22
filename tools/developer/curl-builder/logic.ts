import {
  getHeader,
  type FormPart,
  type HttpRequest,
} from "../_kit/http-request";

export const METHODS = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
].map((value) => ({ value, label: value }));

export const BODY_TYPES = [
  { value: "none", label: "None" },
  { value: "json", label: "JSON" },
  { value: "form", label: "Web form" },
  { value: "multipart", label: "Form with files" },
  { value: "text", label: "Other text" },
  { value: "file", label: "A file" },
] as const;
export type BodyType = (typeof BODY_TYPES)[number]["value"];

export const LOGINS = [
  { value: "none", label: "None" },
  { value: "bearer", label: "Bearer token" },
  { value: "basic", label: "User and password" },
  { value: "key", label: "API key in a header" },
] as const;
export type Login = (typeof LOGINS)[number]["value"];

type Row = { key: string; value: string };

export type Form = {
  method: string;
  url: string;
  headers: Row[];
  login: Login;
  /** Token, user name or header name. */
  user: string;
  secret: string;
  bodyType: BodyType;
  /** JSON or other text, or the path of a file. */
  text: string;
  fields: Row[];
  follow: boolean;
  insecure: boolean;
  timeout: string;
};

export type Built = { request: HttpRequest; notes: string[] };

/** Turns the form into a request, with notes about likely mistakes. */
export const buildRequest = (form: Form): Built => {
  const notes: string[] = [];
  const headers = form.headers
    .map(({ key, value }): [string, string] => [key.trim(), value.trim()])
    .filter(([key]) => key);
  /** Adds a header unless the visitor wrote it already. */
  const add = (name: string, value: string) => {
    if (getHeader(headers, name) === undefined) headers.push([name, value]);
  };
  const { login, user, secret, bodyType, text } = form;
  if (login === "bearer" && secret)
    add("Authorization", `Bearer ${secret.trim().replace(/^bearer\s+/i, "")}`);
  if (login === "key" && user.trim() && secret) add(user.trim(), secret.trim());

  const fields = form.fields.filter(({ key }) => key.trim());
  let body: HttpRequest["body"];
  if (bodyType === "json" && text.trim()) {
    add("Content-Type", "application/json");
    body = { type: "text", text };
    try {
      JSON.parse(text);
    } catch {
      notes.push(
        "The JSON isn't valid yet. Check for missing quotes and extra commas.",
      );
    }
  }
  if (bodyType === "text" && text) {
    add("Content-Type", "text/plain");
    body = { type: "text", text };
  }
  if (bodyType === "file" && text.trim()) {
    add("Content-Type", "application/octet-stream");
    body = { type: "file", path: text.trim() };
  }
  if (bodyType === "form" && fields.length) {
    add("Content-Type", "application/x-www-form-urlencoded");
    body = {
      type: "text",
      text: new URLSearchParams(
        fields.map(({ key, value }) => [key, value]),
      ).toString(),
    };
  }
  if (bodyType === "multipart" && fields.length) {
    const parts = fields.map(({ key, value }): FormPart =>
      value.startsWith("@")
        ? { name: key, file: value.slice(1) }
        : { name: key, value },
    );
    body = { type: "form", parts };
    if (getHeader(headers, "Content-Type") !== undefined)
      notes.push(
        "Remove the Content-Type header. curl has to write it, because it names the marker between the fields.",
      );
  }
  if (body && /^(?:GET|HEAD)$/.test(form.method))
    notes.push(
      `Servers usually ignore a body sent with ${form.method}. Choose POST, PUT or PATCH.`,
    );
  if (
    login !== "none" &&
    secret &&
    /^http:\/\/(?!localhost|127\.)/i.test(form.url)
  )
    notes.push("The address uses http, so the login is sent unencrypted.");
  if (form.insecure)
    notes.push(
      "-k accepts any certificate, so nobody checks who answers. Use it only for tests.",
    );
  // Spaces would end the address, everything else is left as it was typed.
  const url = form.url.trim().replace(/\s/g, "%20");
  const seconds = Number(form.timeout);
  return {
    request: {
      method: form.method,
      url: /^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : `https://${url}`,
      headers,
      body,
      ...(login === "basic" && user && { auth: { user, password: secret } }),
      ...(form.follow && { follow: true }),
      ...(form.insecure && { insecure: true }),
      ...(seconds > 0 && { timeout: seconds }),
    },
    notes,
  };
};
