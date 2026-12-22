/** Writes one entry of the sample; times are in milliseconds from the start. */
const entry = (
  at: number,
  time: number,
  method: string,
  url: string,
  status: number,
  mimeType: string,
  size: number,
  text = "",
) => ({
  startedDateTime: new Date(Date.UTC(2026, 11, 22, 10) + at).toISOString(),
  time,
  timings: {
    blocked: 2,
    dns: -1,
    connect: -1,
    send: 1,
    wait: Math.round(time * 0.8),
    receive: Math.round(time * 0.2) - 3,
  },
  request: {
    method,
    url,
    headers: [
      { name: "Accept", value: "*/*" },
      { name: "Cookie", value: "session=example-only" },
    ],
    cookies: [{ name: "session", value: "example-only" }],
    queryString: [],
    ...(method === "POST" && {
      postData: {
        mimeType: "application/json",
        text: '{"email":"asha@example.com","password":"example-only"}',
      },
    }),
  },
  response: {
    status,
    statusText: "",
    headers: [{ name: "Content-Type", value: mimeType }],
    content: { size, mimeType, text },
    bodySize: size,
  },
});

const SITE = "https://shop.example";

/** A small made-up HAR file with a slow, a failed and a missing request. */
export const SAMPLE = {
  log: {
    version: "1.2",
    creator: { name: "Sample", version: "1" },
    entries: [
      entry(0, 320, "GET", `${SITE}/`, 200, "text/html", 18_400),
      entry(330, 90, "GET", `${SITE}/app.css`, 200, "text/css", 24_100),
      entry(335, 210, "GET", `${SITE}/app.js`, 200, "text/javascript", 181_000),
      entry(
        340,
        640,
        "GET",
        `${SITE}/banner.jpg`,
        200,
        "image/jpeg",
        1_240_000,
      ),
      entry(345, 60, "GET", `${SITE}/logo.svg`, 404, "text/html", 900),
      entry(
        560,
        1840,
        "GET",
        `${SITE}/api/products?page=1`,
        200,
        "application/json",
        42_000,
        '{"products": [{"id": 1, "name": "Tea"}]}',
      ),
      entry(
        2450,
        130,
        "POST",
        `${SITE}/api/login`,
        401,
        "application/json",
        80,
        '{"error": "Wrong password"}',
      ),
    ],
  },
};
