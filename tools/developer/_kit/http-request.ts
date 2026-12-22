export type FormPart = {
  name: string;
  /** Text of the field; unset for a file. */
  value?: string;
  /** Path of the file to send. */
  file?: string;
  filename?: string;
  type?: string;
};

export type RequestBody =
  | { type: "text"; text: string }
  | { type: "file"; path: string }
  | { type: "form"; parts: FormPart[] };

/** An HTTP request that can be read from cURL and written as cURL or code. */
export type HttpRequest = {
  method: string;
  url: string;
  headers: [name: string, value: string][];
  body?: RequestBody;
  auth?: { user: string; password: string };
  /** Accept certificates that can't be checked. */
  insecure?: boolean;
  follow?: boolean;
  /** Seconds. */
  timeout?: number;
  proxy?: string;
};

/** Returns the value of a header, ignoring capitals in its name. */
export const getHeader = (
  headers: readonly (readonly [string, string])[],
  name: string,
): string | undefined =>
  headers.find(([key]) => key.toLowerCase() === name.toLowerCase())?.[1];
