export type StatusCode = {
  code: number;
  name: string;
  /** What it means, in one or two sentences. */
  meaning: string;
  /** Common reasons for seeing it. */
  causes: string[];
  /** What to do about it. */
  fix: string;
  /** Software that made it up, when it isn't an official code. */
  source?: string;
};

export const CLASSES = [
  { value: "all", label: "All" },
  { value: "1", label: "1xx Information" },
  { value: "2", label: "2xx Success" },
  { value: "3", label: "3xx Redirect" },
  { value: "4", label: "4xx Your request" },
  { value: "5", label: "5xx The server" },
] as const;
export type StatusClass = (typeof CLASSES)[number]["value"];

/** Codes from the official IANA list, with the best-known unofficial ones. */
export const STATUS_CODES: readonly StatusCode[] = [
  {
    code: 100,
    name: "Continue",
    meaning:
      "The server has seen the headers and the client may send the body.",
    causes: [],
    fix: "Nothing to do. Clients handle this by themselves.",
  },
  {
    code: 101,
    name: "Switching Protocols",
    meaning: "The connection changes to another protocol, usually WebSocket.",
    causes: [],
    fix: "This is the expected answer when a WebSocket opens.",
  },
  {
    code: 102,
    name: "Processing",
    meaning: "The request was accepted and is still being worked on.",
    causes: [],
    fix: "Rarely used. Newer versions of WebDAV dropped it.",
  },
  {
    code: 103,
    name: "Early Hints",
    meaning:
      "Tells the browser which files to start loading while the page is still being made.",
    causes: [],
    fix: "Send it with Link headers to make slow pages feel faster.",
  },
  {
    code: 200,
    name: "OK",
    meaning: "The request worked.",
    causes: [],
    fix: "Nothing to do. If the page is still wrong, look at the body, because some APIs report errors with a 200.",
  },
  {
    code: 201,
    name: "Created",
    meaning: "The request worked and something new was made.",
    causes: [],
    fix: "Send the address of the new item in the Location header.",
  },
  {
    code: 202,
    name: "Accepted",
    meaning: "The request was accepted, but the work isn't finished yet.",
    causes: ["A job was put in a queue"],
    fix: "Check the result later, usually at an address given in the answer.",
  },
  {
    code: 203,
    name: "Non-Authoritative Information",
    meaning: "The answer was changed on the way by a proxy.",
    causes: [],
    fix: "Rare. Ask the original server directly if you need the exact answer.",
  },
  {
    code: 204,
    name: "No Content",
    meaning: "The request worked and there is nothing to send back.",
    causes: ["A delete or save without a result"],
    fix: "Don't try to read the body as JSON, because it is empty.",
  },
  {
    code: 205,
    name: "Reset Content",
    meaning: "The request worked and the form should be cleared.",
    causes: [],
    fix: "Rarely used. Browsers don't act on it.",
  },
  {
    code: 206,
    name: "Partial Content",
    meaning: "Only part of the file is sent, as asked for with a Range header.",
    causes: ["Video playback", "Resumed downloads"],
    fix: "This is normal for media. Join the parts by their Content-Range.",
  },
  {
    code: 207,
    name: "Multi-Status",
    meaning: "The body holds a separate result for each of several actions.",
    causes: ["WebDAV", "Batch requests"],
    fix: "Read the body. Single actions may have failed.",
  },
  {
    code: 208,
    name: "Already Reported",
    meaning: "This item was already listed earlier in the same WebDAV answer.",
    causes: [],
    fix: "Only WebDAV clients see it.",
  },
  {
    code: 226,
    name: "IM Used",
    meaning: "The answer holds only the changes since an earlier version.",
    causes: [],
    fix: "Very rare.",
  },
  {
    code: 300,
    name: "Multiple Choices",
    meaning: "There are several versions to choose from.",
    causes: [],
    fix: "Rare. Pick one of the addresses in the answer.",
  },
  {
    code: 301,
    name: "Moved Permanently",
    meaning: "The page has a new address for good.",
    causes: ["A changed address", "http to https", "www to no www"],
    fix: "Update your links. Browsers remember this for a long time, so test with 302 first. A POST may turn into a GET; use 308 to prevent that.",
  },
  {
    code: 302,
    name: "Found",
    meaning: "The page is at another address for now.",
    causes: ["Login pages", "Short links", "Temporary moves"],
    fix: "Keep using the old address. Use 301 or 308 when the move is permanent, so that search engines pass it on.",
  },
  {
    code: 303,
    name: "See Other",
    meaning: "The result is at another address, to be opened with GET.",
    causes: ["After sending a form"],
    fix: "Use it after a POST, so that reloading the page doesn't send the form again.",
  },
  {
    code: 304,
    name: "Not Modified",
    meaning: "The copy in the browser's cache is still current.",
    causes: ["The file hasn't changed"],
    fix: "This saves traffic. If you see an old version, clear the cache or change the file name.",
  },
  {
    code: 305,
    name: "Use Proxy",
    meaning: "The page could only be reached through a proxy.",
    causes: [],
    fix: "No longer used. Browsers ignore it for safety.",
  },
  {
    code: 307,
    name: "Temporary Redirect",
    meaning:
      "The page is at another address for now, and the method stays the same.",
    causes: [
      "HSTS in the browser, shown as 307 Internal Redirect",
      "Temporary moves of an API",
    ],
    fix: "Use it instead of 302 when a POST has to stay a POST.",
  },
  {
    code: 308,
    name: "Permanent Redirect",
    meaning:
      "The page has a new address for good, and the method stays the same.",
    causes: ["Moved APIs", "Trailing slash rules of web frameworks"],
    fix: "Use it instead of 301 when a POST has to stay a POST.",
  },
  {
    code: 400,
    name: "Bad Request",
    meaning: "The server can't understand the request.",
    causes: [
      "Broken JSON",
      "A missing or wrong field",
      "A damaged or oversized cookie",
      "http sent to an https port",
    ],
    fix: "Read the body for details and validate the JSON. In a browser, delete the cookies of the site.",
  },
  {
    code: 401,
    name: "Unauthorized",
    meaning: "You aren't signed in, or the token isn't valid.",
    causes: [
      "A missing Authorization header",
      "An expired token",
      "A wrong password",
    ],
    fix: "Sign in again or renew the token. Check that the header starts with the right word, such as Bearer.",
  },
  {
    code: 402,
    name: "Payment Required",
    meaning:
      "Reserved for payments. Services use it for unpaid bills and used-up credit.",
    causes: ["A failed payment", "A used-up plan"],
    fix: "Check the billing page of the service.",
  },
  {
    code: 403,
    name: "Forbidden",
    meaning: "The server knows what you want and refuses it.",
    causes: [
      "Missing rights",
      "A firewall or bot protection",
      "Wrong file permissions",
      "No index file in a folder",
    ],
    fix: "Signing in again rarely helps. Check the rights of the account, then the firewall and the file permissions.",
  },
  {
    code: 404,
    name: "Not Found",
    meaning: "There is nothing at this address.",
    causes: [
      "A typing mistake",
      "A deleted or moved page",
      "A missing route on the server",
    ],
    fix: "Check the address, including capitals. If the page has moved, redirect the old address with 301.",
  },
  {
    code: 405,
    name: "Method Not Allowed",
    meaning: "The address exists, but not for this method.",
    causes: [
      "POST to a page that only takes GET",
      "A redirect that turned POST into GET",
    ],
    fix: "Look at the Allow header, which lists the methods that work.",
  },
  {
    code: 406,
    name: "Not Acceptable",
    meaning: "The server has no version that fits the Accept headers.",
    causes: [
      "A too narrow Accept header",
      "A security module on shared hosting",
    ],
    fix: "Send Accept: */* to test.",
  },
  {
    code: 407,
    name: "Proxy Authentication Required",
    meaning: "A proxy between you and the server wants a login.",
    causes: ["A company network"],
    fix: "Enter the login of the proxy in your system or tool.",
  },
  {
    code: 408,
    name: "Request Timeout",
    meaning: "The client took too long to send its request.",
    causes: ["A slow connection", "An idle connection being closed"],
    fix: "Try again. For large uploads, raise the limit on the server.",
  },
  {
    code: 409,
    name: "Conflict",
    meaning: "The request clashes with the current state.",
    causes: [
      "The name or email already exists",
      "Somebody else changed the item first",
    ],
    fix: "Load the current version, then try again.",
  },
  {
    code: 410,
    name: "Gone",
    meaning: "The page was removed on purpose and won't come back.",
    causes: [],
    fix: "Use it instead of 404 to have search engines drop a page a little sooner.",
  },
  {
    code: 411,
    name: "Length Required",
    meaning: "The Content-Length header is missing.",
    causes: [],
    fix: "Send the length of the body.",
  },
  {
    code: 412,
    name: "Precondition Failed",
    meaning: "A condition in the headers wasn't met.",
    causes: ["An If-Match value that is out of date"],
    fix: "Load the item again and use its new ETag.",
  },
  {
    code: 413,
    name: "Content Too Large",
    meaning: "The body is larger than the server allows.",
    causes: ["A large upload", "The nginx limit of 1 MB"],
    fix: "Raise client_max_body_size in nginx or the limit of your framework, or send the file in parts. Formerly called Payload Too Large.",
  },
  {
    code: 414,
    name: "URI Too Long",
    meaning: "The address is too long.",
    causes: [
      "Too much data in the query",
      "A redirect that keeps adding to itself",
    ],
    fix: "Send the data in the body with POST.",
  },
  {
    code: 415,
    name: "Unsupported Media Type",
    meaning: "The server doesn't accept this kind of body.",
    causes: ["A missing or wrong Content-Type header"],
    fix: "For JSON, send Content-Type: application/json.",
  },
  {
    code: 416,
    name: "Range Not Satisfiable",
    meaning: "The part asked for lies outside the file.",
    causes: ["Resuming a download after the file changed"],
    fix: "Delete the partial file and start again.",
  },
  {
    code: 417,
    name: "Expectation Failed",
    meaning: "The server can't do what the Expect header asks.",
    causes: [],
    fix: "Send the request without the Expect header.",
  },
  {
    code: 418,
    name: "I'm a teapot",
    meaning: "An April Fools' joke from 1998. A teapot can't brew coffee.",
    causes: ["Some sites use it to turn away bots"],
    fix: "Nothing to repair. The official list only marks the number as unused.",
  },
  {
    code: 419,
    name: "Page Expired",
    meaning: "The security token of the form is no longer valid.",
    causes: ["A form left open too long", "A missing CSRF token"],
    fix: "Reload the page and send the form again. As a developer, add the @csrf field.",
    source: "Laravel",
  },
  {
    code: 421,
    name: "Misdirected Request",
    meaning:
      "The request reached a server that isn't responsible for this domain.",
    causes: ["A reused HTTP/2 connection", "A wrong certificate or host setup"],
    fix: "Check which host names the certificate and the server cover.",
  },
  {
    code: 422,
    name: "Unprocessable Content",
    meaning: "The format is right, but the contents don't make sense.",
    causes: ["A form field that fails validation"],
    fix: "Read the body, which usually names the field. Formerly called Unprocessable Entity.",
  },
  {
    code: 423,
    name: "Locked",
    meaning: "The item is locked.",
    causes: ["A WebDAV file open somewhere else"],
    fix: "Wait, or remove the lock.",
  },
  {
    code: 424,
    name: "Failed Dependency",
    meaning: "This action failed because an earlier one did.",
    causes: [],
    fix: "Repair the first error in the list.",
  },
  {
    code: 425,
    name: "Too Early",
    meaning:
      "The server won't risk a request that could be repeated by an attacker.",
    causes: ["TLS early data"],
    fix: "Clients try again by themselves once the connection is complete.",
  },
  {
    code: 426,
    name: "Upgrade Required",
    meaning: "The server wants another protocol.",
    causes: [
      "A normal request to a WebSocket address",
      "An outdated TLS or HTTP version",
    ],
    fix: "Look at the Upgrade header for the protocol.",
  },
  {
    code: 428,
    name: "Precondition Required",
    meaning: "The request must say which version it wants to change.",
    causes: [],
    fix: "Send If-Match with the ETag of the version you loaded.",
  },
  {
    code: 429,
    name: "Too Many Requests",
    meaning: "You sent too many requests in a short time.",
    causes: ["A rate limit", "A loop in your code", "A shared IP address"],
    fix: "Wait as long as the Retry-After header says, then send fewer requests. Increase the pause after each failure.",
  },
  {
    code: 431,
    name: "Request Header Fields Too Large",
    meaning: "The headers are too large.",
    causes: ["Too many or too large cookies"],
    fix: "Delete the cookies of the site.",
  },
  {
    code: 444,
    name: "No Response",
    meaning: "nginx closed the connection without an answer.",
    causes: ["A rule that turns away unwanted requests"],
    fix: 'Look for "return 444" in the configuration. It appears only in the log.',
    source: "nginx",
  },
  {
    code: 451,
    name: "Unavailable For Legal Reasons",
    meaning: "The page is blocked for legal reasons.",
    causes: ["A court order", "Rules of a country"],
    fix: "Only the operator can change this.",
  },
  {
    code: 494,
    name: "Request Header Too Large",
    meaning: "The headers are larger than nginx allows.",
    causes: ["Large cookies"],
    fix: "Visitors see a 400. Delete cookies or raise large_client_header_buffers.",
    source: "nginx",
  },
  {
    code: 495,
    name: "SSL Certificate Error",
    meaning: "The certificate sent by the client isn't valid.",
    causes: [],
    fix: "Check the client certificate.",
    source: "nginx",
  },
  {
    code: 496,
    name: "SSL Certificate Required",
    meaning: "The client didn't send a certificate.",
    causes: [],
    fix: "Choose a client certificate in the browser or tool.",
    source: "nginx",
  },
  {
    code: 497,
    name: "HTTP Request Sent to HTTPS Port",
    meaning: "A plain http request reached an https port.",
    causes: [],
    fix: "Use https:// in the address.",
    source: "nginx",
  },
  {
    code: 499,
    name: "Client Closed Request",
    meaning: "The client gave up before the answer was ready.",
    causes: [
      "A visitor closed the page",
      "A load balancer with a shorter timeout",
    ],
    fix: "Look for slow requests. It appears only in the log.",
    source: "nginx",
  },
  {
    code: 500,
    name: "Internal Server Error",
    meaning: "Something went wrong on the server, and it can't say more.",
    causes: [
      "A bug in the code",
      "A wrong setting",
      "A failed database connection",
    ],
    fix: "As a visitor, try later. As the operator, look in the error log at the time of the request.",
  },
  {
    code: 501,
    name: "Not Implemented",
    meaning: "The server doesn't know this method at all.",
    causes: [],
    fix: "Check the method. For a known one that isn't allowed here, 405 is right.",
  },
  {
    code: 502,
    name: "Bad Gateway",
    meaning:
      "A server in between got an unusable answer from the one behind it.",
    causes: [
      "The app crashed or isn't running",
      "A wrong port or address in the proxy",
    ],
    fix: "Check that the app is running and listens on the port the proxy uses.",
  },
  {
    code: 503,
    name: "Service Unavailable",
    meaning: "The server can't answer right now.",
    causes: [
      "Overload",
      "Maintenance",
      "No healthy server behind the load balancer",
    ],
    fix: "Try again later. During maintenance, send Retry-After so that search engines come back.",
  },
  {
    code: 504,
    name: "Gateway Timeout",
    meaning: "A server in between waited too long for the one behind it.",
    causes: ["A slow database query", "A blocked connection"],
    fix: "Find the slow part first. Raise proxy_read_timeout in nginx only if the work really takes that long.",
  },
  {
    code: 505,
    name: "HTTP Version Not Supported",
    meaning: "The server doesn't support this version of HTTP.",
    causes: [],
    fix: "Try HTTP/1.1.",
  },
  {
    code: 506,
    name: "Variant Also Negotiates",
    meaning:
      "The server is set up so that choosing a version leads in a circle.",
    causes: [],
    fix: "Only the operator can repair it.",
  },
  {
    code: 507,
    name: "Insufficient Storage",
    meaning: "There is no space left to save the item.",
    causes: ["A full disk or quota"],
    fix: "Free some space.",
  },
  {
    code: 508,
    name: "Loop Detected",
    meaning: "The server found an endless loop.",
    causes: [
      "WebDAV folders that contain each other",
      "Some hosts use it when an account hits its limits",
    ],
    fix: "Ask your host whether a limit was reached.",
  },
  {
    code: 510,
    name: "Not Extended",
    meaning: "The request lacks an extension the server needs.",
    causes: [],
    fix: "No longer in use.",
  },
  {
    code: 511,
    name: "Network Authentication Required",
    meaning: "The network wants you to sign in first.",
    causes: ["Wi-Fi in a hotel or airport"],
    fix: "Open any page in the browser and sign in to the network.",
  },
  {
    code: 520,
    name: "Web Server Returns an Unknown Error",
    meaning:
      "Cloudflare got an empty or unexpected answer from the website's server.",
    causes: ["A crash of the server", "Too large headers"],
    fix: "Look in the log of the website's server at that time.",
    source: "Cloudflare",
  },
  {
    code: 521,
    name: "Web Server Is Down",
    meaning: "The website's server refused the connection from Cloudflare.",
    causes: ["The web server isn't running", "A firewall blocks Cloudflare"],
    fix: "Start the server, and allow Cloudflare's IP addresses.",
    source: "Cloudflare",
  },
  {
    code: 522,
    name: "Connection Timed Out",
    meaning: "Cloudflare couldn't connect to the website's server in time.",
    causes: [
      "An overloaded server",
      "A firewall that drops packets",
      "A wrong IP address in DNS",
    ],
    fix: "Check the A record, the firewall and the load of the server.",
    source: "Cloudflare",
  },
  {
    code: 523,
    name: "Origin Is Unreachable",
    meaning: "Cloudflare can't find a way to the website's server.",
    causes: ["A changed IP address"],
    fix: "Correct the DNS record.",
    source: "Cloudflare",
  },
  {
    code: 524,
    name: "A Timeout Occurred",
    meaning: "Cloudflare connected, but the answer took too long.",
    causes: ["A long report or import"],
    fix: "Run long work in the background and let the page ask for the result.",
    source: "Cloudflare",
  },
  {
    code: 525,
    name: "SSL Handshake Failed",
    meaning:
      "Cloudflare and the website's server couldn't agree on an encrypted connection.",
    causes: ["No certificate on the server", "Port 443 closed"],
    fix: "Install a certificate on the server.",
    source: "Cloudflare",
  },
  {
    code: 526,
    name: "Invalid SSL Certificate",
    meaning:
      "Cloudflare doesn't accept the certificate of the website's server.",
    causes: ["An expired or self-signed certificate"],
    fix: "Renew the certificate, or use a Cloudflare origin certificate.",
    source: "Cloudflare",
  },
  {
    code: 530,
    name: "Origin Error",
    meaning: "Shown together with a second error number, starting with 1.",
    causes: ["A DNS problem"],
    fix: "Look up the 1xxx number on the page.",
    source: "Cloudflare",
  },
];

/** Finds codes by number, such as 404 or 5xx, or by words from their name and description. */
export const findCodes = (
  query: string,
  group: StatusClass,
): readonly StatusCode[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return STATUS_CODES.filter((item) => {
    if (group !== "all" && !String(item.code).startsWith(group)) return false;
    const text = [
      item.name,
      item.meaning,
      ...item.causes,
      item.fix,
      item.source,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) =>
      /^\d[\dx]{0,2}$/.test(word)
        ? String(item.code).startsWith(word.replace(/x+$/, ""))
        : text.includes(word),
    );
  });
};
