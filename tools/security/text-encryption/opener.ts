import { siteConfig } from "@/lib/site-config";

import { HEADER_SIZE, RECORD_SIZE } from "../_kit/encryption";

/** Where the message can be opened when the saved page can't run. */
const PAGE = `${siteConfig.url}/tools/text-encryption`;

/**
 * Runs inside the saved page. It reads the format described in _kit/encryption.ts with nothing but
 * the browser's own cryptography, so a page saved today still opens if this site is gone.
 */
const SCRIPT = `
const $ = (id) => document.getElementById(id);
const say = (text) => { $("status").textContent = text; };
$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!globalThis.crypto || !crypto.subtle) {
    say("This browser can't open the message from a file. Use the web page named below.");
    return;
  }
  say("Opening…");
  $("message").hidden = true;
  try {
    const all = Uint8Array.from(atob($("data").value), (c) => c.charCodeAt(0));
    const header = all.slice(0, ${HEADER_SIZE});
    const view = new DataView(header.buffer);
    const secret = await crypto.subtle.importKey("raw",
      new TextEncoder().encode($("password").value.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", salt: header.slice(9, 25), iterations: view.getUint32(5) },
      secret, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const size = ${RECORD_SIZE + 16};
    const count = Math.ceil((all.length - ${HEADER_SIZE}) / size);
    const parts = [];
    for (let i = 0; i < count; i++) {
      const iv = new Uint8Array(12);
      iv.set(header.slice(25));
      new DataView(iv.buffer).setUint32(7, i);
      iv[11] = i === count - 1 ? 1 : 0;
      const start = ${HEADER_SIZE} + i * size;
      parts.push(await crypto.subtle.decrypt(
        { name: "AES-GCM", iv, additionalData: header }, key, all.slice(start, start + size)));
    }
    $("message").textContent = await new Blob(parts).text();
    $("message").hidden = false;
    say("");
  } catch {
    say("That password doesn't open the message. Check capital letters and spaces.");
  }
});`;

const STYLE = `
:root{color-scheme:light dark;font:16px/1.6 system-ui,sans-serif}
body{margin:0;padding:2rem 1.25rem}
main{max-width:38rem;margin:0 auto}
h1{font-size:1.5rem;margin:0 0 .5rem}
label{display:block;font-weight:600;margin:1.25rem 0 .35rem}
input,button,textarea{font:inherit;padding:.6rem .8rem;border-radius:.5rem;border:1px solid #888}
input,textarea{width:100%;box-sizing:border-box}
button{margin-top:.75rem;background:#c2410c;border-color:#c2410c;color:#fff;font-weight:600;cursor:pointer}
#message{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;border:1px solid #888;border-radius:.5rem;padding:1rem}
details{margin-top:2rem;font-size:.9rem}
textarea{font:.75rem/1.4 ui-monospace,monospace;height:8rem}`;

/** Makes text safe to place in HTML. */
const escapeHtml = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** Writes a web page that holds an encrypted message and opens it with the password, without any connection. */
export const writeOpener = (encrypted: string, note: string): string =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>Encrypted message</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<h1>Encrypted message</h1>
${note.trim() && `<p>${escapeHtml(note.trim())}</p>\n`}<form id="form">
<label for="password">Password</label>
<input id="password" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus>
<button>Open the message</button>
</form>
<p id="status" role="status"></p>
<pre id="message" hidden></pre>
<details>
<summary>Nothing happens?</summary>
<p>Previews in mail and chat apps don't run this page. Save the file and open it in a browser, or paste the text below at <a href="${PAGE}">${PAGE.replace("https://", "")}</a>.</p>
<textarea id="data" readonly aria-label="Encrypted text">${encrypted}</textarea>
</details>
</main>
<script>${SCRIPT}
</script>
</body>
</html>
`;
