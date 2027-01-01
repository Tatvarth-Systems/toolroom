import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  Calculator,
  Clapperboard,
  Clock,
  CodeXml,
  FileText,
  FlaskConical,
  Folders,
  Fuel,
  Globe2,
  Image as ImageIcon,
  Megaphone,
  MonitorCheck,
  Palette,
  SearchCheck,
  Sheet,
  ShieldCheck,
  Type,
} from "lucide-react";

import type { Category } from "./types";

/**
 * Every category ToolRoom covers, in display order, each split into groups.
 * Every category and group has a page from day one: live tools are listed,
 * planned ones (catalog/planned.ts) show as "Coming soon".
 * Category and group slugs are URLs: never rename one.
 */
export const categories = [
  {
    slug: "text",
    title: "Free text tools",
    name: "Text tools",
    shortName: "Text",
    description:
      "Free text tools to count words, change case, clean up, sort and extract text, convert Markdown and Kruti Dev Hindi, and more. All in your browser, kept private.",
    intro: [
      "Count words, characters and SMS segments, score how readable a draft is, fix letter case, strip extra spaces and line breaks, sort and deduplicate lists, and pull email addresses, links and amounts out of a page. Write and convert Markdown, make placeholder text and URL slugs, turn old Kruti Dev Hindi into Unicode that works on every phone, translate Morse code, spell names with the NATO alphabet and have text read aloud by your own device. Every tool works on whatever you paste in and gives you the result instantly.",
      "Nothing you type is uploaded. Each tool runs entirely in your browser, which makes them safe for unpublished drafts, client documents, customer lists and anything else you would rather keep to yourself.",
    ],
    icon: Type,
    tone: "amber",
    faq: [
      {
        question: "Is the text I paste into these tools uploaded anywhere?",
        answer:
          "No. Text tools do their work inside your browser tab, so drafts, client documents and personal notes are never sent to a server. Closing the tab discards whatever you entered.",
      },
      {
        question: "Do the text tools handle languages other than English?",
        answer:
          "Yes. They are built on your browser's Unicode support, so accented letters, emoji and scripts such as Devanagari, Chinese and Arabic are treated as the characters you see rather than as raw bytes. A few tools, such as the readability checker, are for English only and say so.",
      },
      {
        question: "How much text can I paste?",
        answer:
          "ToolRoom sets no limit of its own. The work happens on your device, so the practical limit is its memory: very large pastes may feel slower on older phones, but everyday documents are handled instantly.",
      },
      {
        question: "Can I open a file instead of pasting?",
        answer:
          "Yes. Most text tools have an Open file button and accept a file dropped on the text box. The file is read on your device, and text in UTF-8, UTF-16 or the older Western Windows encoding is detected and shown correctly.",
      },
      {
        question: "Can you build a text-processing tool for my team?",
        answer:
          "Yes. If your team cleans, checks or reformats the same kind of text every day, Tatvarth Systems, the company behind ToolRoom, builds custom tools and automations for that. Tell us about it through the contact page.",
      },
    ],
    groups: [
      {
        slug: "counters",
        name: "Counters",
        title: "Text counters and readability checkers",
        description:
          "Free word, character, line and SMS counters, word frequency and readability scores. Check text against any limit, privately in your browser.",
        intro: [
          "Count words, characters, sentences and lines, see how many SMS a message takes, find the words you repeat most and score how easy a draft is to read. Useful for essays with word limits, meta descriptions, ad copy, bulk SMS and anything else that has to fit.",
        ],
        faq: [
          {
            question: "What counts as a word?",
            answer:
              "A run of letters or numbers, found using your browser's language rules. Punctuation on its own is not a word, and contractions such as don't count once.",
          },
          {
            question: "Do spaces count as characters?",
            answer:
              "Counters show both: characters with spaces, which is how most platforms and forms count, and characters without spaces.",
          },
          {
            question: "How is reading time worked out?",
            answer:
              "From the word count, at an average silent reading speed of 238 words per minute. Speaking time uses a slower 140 words per minute.",
          },
          {
            question: "Why does my SMS count as two messages?",
            answer:
              "A plain SMS holds 160 characters, but one character outside the basic GSM alphabet, such as a curly quote, ₹ or any Hindi letter, cuts that to 70. The SMS counter shows which characters did it.",
          },
        ],
      },
      {
        slug: "case-and-cleanup",
        name: "Case and cleanup",
        title: "Case converters and text cleanup",
        description:
          "Change text to upper, lower, title or sentence case, remove extra spaces and line breaks, and tidy pasted text. Free and private in your browser.",
        intro: [
          "Fix letter case, strip double spaces, remove line breaks and clean up text pasted from PDFs, emails, web pages and AI chat tools so it is ready to use.",
          "Each tool shows the result beside your text as you type, with a line saying what changed. Use as input passes the result back in, so you can chain steps: join the lines of a PDF, then clean it, then fix its case.",
        ],
        faq: [
          {
            question: "Which tool fixes text copied from a PDF?",
            answer:
              "Start with Remove Line Breaks, which joins the broken lines back into paragraphs and mends words split by a hyphen. Then run the Text Cleaner if quotes, spaces or hidden characters still look wrong.",
          },
          {
            question: "How do I remove the asterisks from ChatGPT answers?",
            answer:
              "Paste the answer into the Text Cleaner with Remove Markdown ticked. Bold marks, heading hashes, backticks and link syntax go, and the words stay.",
          },
          {
            question:
              "What is the difference between Title Case and Capitalized Case?",
            answer:
              "Capitalized Case gives every word a capital. Title Case follows a style guide and keeps short words such as of, the and and in lower case, unless they start or end the title.",
          },
        ],
      },
      {
        slug: "compare-and-sort",
        name: "Compare and sort",
        title: "Sort, deduplicate and compare lists",
        description:
          "Sort lines, remove duplicate lines, compare two lists and find and replace text. Fast, free text utilities that run in your browser, with nothing uploaded.",
        intro: [
          "Put lists in order, remove repeated lines, see which entries two lists share and replace words across a whole document. To see what changed between two drafts, use the Diff Checker in the developer tools; it works for ordinary text too.",
          "The list tools read one item per line and agree on what counts as the same item: spaces at the ends are ignored, and an option decides whether capitals count. Sorting is natural, so item 2 comes before item 10, and Hindi and other scripts sort in their own alphabetical order.",
        ],
        faq: [
          {
            question:
              "How do I sort a list and remove duplicates at the same time?",
            answer:
              "Use Sort Lines with Remove duplicates ticked. To keep the original order instead, or to see which lines repeated, use Remove Duplicate Lines.",
          },
          {
            question:
              "What is the difference between Compare Two Lists and the Diff Checker?",
            answer:
              "Compare Two Lists matches items wherever they appear, like sets. The Diff Checker compares two texts line by line in order and shows what was added, removed or changed.",
          },
          {
            question: "Can these tools handle very long lists?",
            answer:
              "Yes. Lists of hundreds of thousands of lines work, because everything runs on your own device. The only limit is your browser's memory.",
          },
        ],
      },
      {
        slug: "lines-and-lists",
        name: "Lines and lists",
        title: "Line and list tools",
        description:
          "Turn a column into a comma-separated list, add text to every line, split long text into parts and wrap or reverse lines. Free, in your browser.",
        intro: [
          "Reshape text one line at a time: join a column of values with commas or quotes for SQL and spreadsheets, add a prefix or suffix to every line, split a long text into chunks that fit a limit, and wrap lines to a fixed width.",
          "Most of these tools keep the line endings of your original text, and all pass their result straight back in with Use as input, so you can chain steps: remove bullets from a pasted list, then turn it into an SQL IN list.",
        ],
        faq: [
          {
            question:
              "How do I turn a spreadsheet column into a comma-separated list?",
            answer:
              "Copy the column, paste it into the List Converter and keep Comma-separated selected. Choose SQL IN list or JSON array for quoted values.",
          },
          {
            question: "How do I split a long post into a thread?",
            answer:
              "Use the Text Splitter with Characters and choose the platform. Every part fits as that platform counts, numbering such as (1/4) included, and each has its own Copy button.",
          },
          {
            question:
              "What is the difference between the Text Wrapper and Remove Line Breaks?",
            answer:
              "The Text Wrapper adds line breaks so no line is longer than a set width. Remove Line Breaks does the opposite and joins short lines back into paragraphs.",
          },
        ],
      },
      {
        slug: "extractors",
        name: "Extractors",
        title: "Extract emails, links and numbers from text",
        description:
          "Pull every email address, link or number out of a page, a document or an export, remove duplicates and download the list. Free and private.",
        intro: [
          "Paste a web page, an email thread, a PDF's text or a messy export and get a clean list of the email addresses, links or numbers in it, with duplicates removed and ready to copy or save as CSV.",
          "Copy part of a web page or an email and paste it straight in: the extractors read the HTML behind it, so addresses and links hidden behind linked words are found too. Nothing you paste leaves your browser.",
        ],
        faq: [
          {
            question: "Can I extract emails or links from a whole web page?",
            answer:
              "Select the page content, copy it and paste it into the Email Extractor or URL Extractor. The HTML is read, so addresses behind links are found as well.",
          },
          {
            question: "Can I download the results as a spreadsheet?",
            answer:
              "Yes. Every extractor has a CSV download that lists each item with extra detail, such as its domain or the line it was on, and how many times it appeared when repeats are removed.",
          },
          {
            question: "Is it legal to email addresses I extract?",
            answer:
              "Extracting an address doesn't give you permission to market to it. Only email people who agreed to hear from you, and follow the data protection rules that apply to you.",
          },
        ],
      },
      {
        slug: "generators",
        name: "Generators",
        title: "Text generators",
        description:
          "Generate placeholder text in Latin or Hindi, turn titles into URL slugs and repeat text up to any length. Free text generators in your browser.",
        intro: [
          "Create lorem ipsum for a layout, a clean URL slug for a page, or repeated text to test a field's limit.",
          "Placeholder text comes in Latin or Hindi, slugs turn Hindi and accented titles into plain English letters, and the repeater stops at the exact number of characters you ask for. Nothing you type leaves your device.",
          "To draw names from a list, use the Random Picker among the calculators for random numbers and chance.",
        ],
        faq: [
          {
            question: "How do I test the character limit of a form field?",
            answer:
              "Give the Text Repeater a short text and the number of characters you need. It repeats the text and stops at exactly that length, ready to paste into the field.",
          },
          {
            question: "Can I make URL slugs for many pages at once?",
            answer:
              "Yes. Paste one title per line into the Slug Generator and you get one slug per line in the same order, with repeats numbered so every address is unique.",
          },
          {
            question: "Is there placeholder text in Hindi?",
            answer:
              "Yes. The Lorem Ipsum Generator can make placeholder sentences from everyday Hindi words in Devanagari, for testing fonts and layouts before translations arrive.",
          },
        ],
      },
      {
        slug: "markdown",
        name: "Markdown",
        title: "Markdown editor and converters",
        description:
          "Write Markdown with a live preview, convert Markdown to HTML and HTML to Markdown. Free tools that run in your browser, with nothing uploaded.",
        intro: [
          "Draft README files, notes and documentation in Markdown and see the result as you type, or convert between Markdown and HTML for a blog, a CMS or an email.",
          "The tools follow GitHub Flavored Markdown, with tables, task lists and heading anchors. HTML made from Markdown is cleaned of scripts and other unsafe code, and formatted text copied from a web page or Google Docs can be pasted straight in to become Markdown.",
        ],
        faq: [
          {
            question: "Which kind of Markdown do these tools use?",
            answer:
              "GitHub Flavored Markdown, the version most sites and editors use. It adds tables, task lists, strikethrough and automatic links to the original Markdown.",
          },
          {
            question: "Can I turn a Google Doc into Markdown?",
            answer:
              "Yes. Copy the text in Google Docs and paste it into HTML to Markdown. The formatting comes from the clipboard, so headings, bold, lists, links and tables are kept.",
          },
          {
            question: "Is the HTML these tools make safe?",
            answer:
              "By default, scripts, event handlers, javascript: links and frames written into the Markdown are removed, and the preview is always cleaned before it is shown.",
          },
        ],
      },
      {
        slug: "codes-and-scripts",
        name: "Codes and scripts",
        title: "Morse code, NATO alphabet and Hindi fonts",
        description:
          "Translate Morse code, spell names with the NATO alphabet, convert Kruti Dev Hindi to Unicode and listen to text read aloud. Free, in your browser.",
        intro: [
          "Translate to and from Morse code, spell out names and booking codes clearly over the phone, convert old Kruti Dev Hindi text to Unicode that works everywhere, and hear your text read aloud by your device.",
          "These tools deal with text written in a form other than plain letters: dots and dashes, code words for a noisy phone line, Hindi stored as English keys for an old font, or sound. Each one works both ways where that makes sense, and all of them run in your browser, including the voices, which come from your own device rather than an online service.",
        ],
        faq: [
          {
            question: "Why does my Hindi text look like Hkkjr?",
            answer:
              "It was typed in the Kruti Dev font, which stores English letters and only looks like Hindi with that font installed. Convert it to Unicode and it will show correctly everywhere.",
          },
          {
            question: "Does the text to speech tool upload my text?",
            answer:
              "No. It uses only the voices built into your phone or computer and hides the browser's online voices, so the text you paste is never sent anywhere.",
          },
          {
            question: "Can I hear Morse code, not just read it?",
            answer:
              "Yes. The Morse Code Translator plays it at the speed and tone you choose, with wider gaps for learners, and can save it as a WAV file.",
          },
        ],
      },
    ],
  },
  {
    slug: "developer",
    title: "Free developer tools",
    name: "Developer tools",
    shortName: "Developer",
    description:
      "Free developer tools to format JSON, decode JWTs, encode Base64 and URLs, escape strings and more. Runs locally in your browser with no uploads or sign-ups.",
    intro: [
      "Format and validate JSON, encode Base64 and URLs, decode and sign JWTs, generate UUIDs and SSH keys, test a regular expression, compare two files, convert a cURL command, open a HAR file and turn a Docker command into a Compose file. These are the small utilities developers reach for a dozen times a day.",
      "Because every tool runs locally in your browser, you can paste API responses, tokens and config files without sending them to someone else's server.",
    ],
    icon: CodeXml,
    tone: "indigo",
    faq: [
      {
        question: "Is it safe to paste API responses, tokens or keys?",
        answer:
          "The tools run entirely in your browser and never send what you paste anywhere, so the data stays on your machine. You can confirm this in your browser's Network tab. As with any tool, follow your organisation's rules for handling secrets.",
      },
      {
        question: "Do I need an account, an extension or an install?",
        answer:
          "No. Every developer tool opens in a normal browser tab on any operating system. There is nothing to install and no sign-up.",
      },
      {
        question: "What happens when my input is invalid?",
        answer:
          "Tools validate input as they work and tell you what is wrong and where, such as the line and column of a JSON syntax error, instead of failing silently or guessing.",
      },
      {
        question: "Can I get an internal tool built for my team?",
        answer:
          "Yes. ToolRoom is made by Tatvarth Systems, a software company that also builds internal tools, integrations and web apps for clients. If your team needs something these pages don't cover, tell us through the contact page.",
      },
    ],
    groups: [
      {
        slug: "formatters",
        name: "Formatters and validators",
        title: "Code formatters and validators",
        description:
          "Format JSON, XML, SQL, HTML and CSS, find errors and minify code. Free tools that run locally, so your code never leaves your browser.",
        intro: [
          "Beautify unreadable payloads, validate syntax with errors pinned to the line, and minify code for production. Paste in API responses and config files without sending them to a server.",
          "To turn TOML, YAML or XML into JSON, use the format converters in the data tools.",
        ],
        faq: [
          {
            question:
              "What is the difference between formatting and minifying?",
            answer:
              "Formatting adds indentation and line breaks so code is easy to read. Minifying removes them so the file is as small as possible for production.",
          },
          {
            question: "Does formatting change my data?",
            answer:
              "No. Formatting changes the spacing around your code, not the values in it. A few options go further, such as sorting JSON keys or writing SQL keywords in capitals, and you can see and switch off each one.",
          },
          {
            question: "Why does my JSON fail to validate?",
            answer:
              "Common causes are trailing commas, single quotes, unquoted keys and comments, which JavaScript allows but JSON does not. The formatter points to the line and column of the first error.",
          },
        ],
      },
      {
        slug: "encoders",
        name: "Encoders and decoders",
        title: "Encoders and decoders",
        description:
          "Encode and decode Base64, URLs, HTML entities and JWTs. Free developer encoders that run in your browser, so tokens and secrets stay private.",
        intro: [
          "Convert text and files to Base64, encode values for URLs and HTML, inspect and sign JSON Web Tokens, and escape strings for JSON, SQL, Bash and more. Tokens and keys you paste are handled on your device and never transmitted.",
          "Most tools work in both directions, so there is no separate page to find for decoding. JWTs have two, one to read and one to sign. All of them handle Unicode properly: ₹, Hindi and emoji come back exactly as they went in.",
        ],
        faq: [
          {
            question: "What is the difference between encoding and encryption?",
            answer:
              "Encoding rewrites data so it fits somewhere, and anyone can reverse it. Encryption hides data and needs a key to read it. Base64, URL encoding and the contents of a JWT are all encoding, so none of them keeps a secret.",
          },
          {
            question: "Which encoding do I need?",
            answer:
              "Use URL encoding for values in a link, HTML entities for text on a web page, Base64 for binary data inside JSON or email, and string escaping for text inside code, SQL or a shell command.",
          },
          {
            question: "Is it safe to paste tokens and keys?",
            answer:
              "Nothing you enter is uploaded or stored; the work is done by your browser. For keys that protect a live service, still follow your team's rules and prefer test keys.",
          },
        ],
      },
      {
        slug: "generators",
        name: "Generators",
        title: "Developer generators",
        description:
          "Generate UUIDs, random strings, secret keys, SSH key pairs, TypeScript types and React icons. Free generators that run in your browser.",
        intro: [
          "Create IDs for a database, a secret for an environment file or a key pair for a server, or turn a JSON sample into TypeScript types and an SVG into a React component. IDs and secrets come from your browser's built-in cryptography, and nothing is stored or sent anywhere.",
          "For names, addresses, orders and other sample records, use the test data generators in the data tools.",
        ],
        faq: [
          {
            question: "Are the generated values really random?",
            answer:
              "Yes. They come from the browser's cryptographic random generator, which is seeded by your operating system. It is the same source browsers use for encryption, not the predictable Math.random.",
          },
          {
            question: "Can I use a generated key or secret in production?",
            answer:
              "Technically yes, because it is made on your device and isn't sent anywhere. For important systems, many teams prefer to create secrets directly in their secret manager, so that nobody ever sees or copies them.",
          },
          {
            question: "Are generated values saved?",
            answer:
              "No. They exist only on the open page and are gone when you close or reload it, so copy or download what you need first.",
          },
        ],
      },
      {
        slug: "testers",
        name: "Testers and debuggers",
        title: "Regex testers, diff and code checkers",
        description:
          "Test regular expressions, compare files, check version ranges, find invisible characters and try out HTML. Free developer testers that run in your browser.",
        intro: [
          "Try a regular expression against sample text, compare two versions of a file, try out a piece of HTML, or find out which versions an npm range allows.",
          "These tools are for the moment when something almost works. They don't only say what is wrong but also why: which part of a pattern matches what, which word changed between two versions, or which invisible character sits in a line that looks perfect.",
        ],
        faq: [
          {
            question: "Is my code or text uploaded for testing?",
            answer:
              "No. Patterns, comparisons and previews all run in your browser on your own device, so you can use real logs, private code and unpublished drafts.",
          },
          {
            question: "Why does my code fail when it looks correct?",
            answer:
              "If you copied it from a website, PDF or chat, it may contain a no-break space, curly quotes or an invisible character. The Unicode Inspector shows them at their exact place and removes them.",
          },
          {
            question: "Will a regex work the same in my own language?",
            answer:
              "Regular expressions run as JavaScript here. Other languages differ in a few details, and the Regex Tester points out the ones that most often cause trouble.",
          },
        ],
      },
      {
        slug: "web",
        name: "Web and HTTP",
        title: "Web and HTTP developer tools",
        description:
          "Parse URLs, convert cURL to code, look up status codes and MIME types, build a CSP and open HAR files. Free web tools that run in your browser.",
        intro: [
          "Take a link apart, turn a cURL command into code, look up what a status code means, find out what a file really is, or see which request makes a page slow.",
          "Requests and recordings from a real website often contain a login. These tools never send what you paste, and several of them point out cookies, tokens and passwords before you share the result.",
        ],
        faq: [
          {
            question: "Do these tools send requests to other websites?",
            answer:
              "No. They read and write text, such as links, commands and recordings, on your own device. A cURL command runs only when you paste it into your terminal.",
          },
          {
            question:
              "Is it safe to paste a command or file with cookies in it?",
            answer:
              "Nothing you enter leaves your browser. The risk begins when you share the result, so the cURL Converter names private values, and the HAR Viewer can save a copy with the ones it recognises removed.",
          },
          {
            question: "How do I find out why a request fails?",
            answer:
              "Start with the status code: 4 at the beginning points to the request, 5 to the server. Then repeat the request with cURL and show the response headers, or record a HAR file and look at the failed entries.",
          },
        ],
      },
      {
        slug: "devops",
        name: "DevOps and config",
        title: "Free DevOps and config file tools",
        description:
          "Convert docker run to Compose, read cron schedules, compare .env files, calculate subnets and chmod, and read certificates. Free, in your browser.",
        intro: [
          "The small jobs around running software: turn a Docker command into a file, find the setting that is missing on the server, plan a network, read a certificate, check when a cron job runs next or move it to a systemd timer.",
          "Config files and logs are where passwords live. Everything here works on your own device, and the tools warn you when a result contains something private.",
        ],
        faq: [
          {
            question: "Is it safe to paste server configuration here?",
            answer:
              "Nothing you paste is sent or stored. The tools work in the browser and have no connection to your servers. For production passwords, still follow the rules of your team.",
          },
          {
            question: "Do these tools change anything on my server?",
            answer:
              "No. They write files and commands for you to copy. Nothing runs until you use them yourself, so read a result before you run it as an administrator.",
          },
          {
            question: "Will a cron line run the same on my own system?",
            answer:
              "The Cron Expression Parser follows standard Linux rules. Other schedulers differ in a few details, and the tool points out the ones that most often cause trouble.",
          },
          {
            question: "Which tool helps before I share a log or config file?",
            answer:
              "The Secret Redactor hides passwords, tokens, email addresses and IP addresses. For an .env file, Env File Compare writes a copy that has the names but not the values.",
          },
        ],
      },
    ],
  },
  {
    slug: "data",
    title: "Free data tools",
    name: "Data tools",
    shortName: "Data",
    description:
      "Free data tools to convert CSV, Excel and JSON, clean exports, pivot, join, compare and chart data, and make test data. All in your browser, no uploads.",
    intro: [
      "Turn a CSV export into JSON for an API, open an Excel sheet as CSV, tidy a customer list before you import it, or look inside a JSON file that is too big to read. Total a sales export by city, match two lists like VLOOKUP, chart the result, or generate realistic test records. These tools cover the small data jobs that come up between the real work.",
      "Your files are opened by your browser and processed on your own device. Nothing is uploaded, so customer lists, bank exports and HR sheets stay with you, and there are no file-size paywalls or sign-ups in the way.",
      "Each tool tells you what it changed and what it couldn't read, such as a row with too many cells or a quote that was never closed, so you aren't left guessing why an import failed.",
    ],
    icon: Sheet,
    tone: "emerald",
    faq: [
      {
        question: "Are my CSV, Excel or JSON files uploaded?",
        answer:
          "No. Files you open are read by your browser and processed on your device. Nothing is sent to a server, so the tools are safe to use with customer lists, payroll exports and other sensitive data. You can check this in your browser's Network tab.",
      },
      {
        question: "Which formats do the data tools handle?",
        answer:
          "CSV and other delimited text such as TSV, Excel workbooks (.xlsx, .xls and .ods), JSON and JSON Lines, XML, YAML, TOML, HTML tables and vCard contact files. Some tools also write SQL, Markdown and HTML, and the chart maker saves PNG and SVG images.",
      },
      {
        question: "How large a file can I work with?",
        answer:
          "There is no upload limit, because nothing is uploaded. The practical limit is your device's memory. Files of tens of megabytes are fine on a laptop; on a phone, keep to smaller files.",
      },
      {
        question: "Why does my CSV look wrong when I open it in Excel?",
        answer:
          "Usually one of two things: Excel expected semicolons instead of commas because of your region settings, or the file isn't marked as UTF-8, so ₹ and non-English letters turn into odd symbols. The converters here can write a semicolon file or add the UTF-8 marker Excel looks for.",
      },
      {
        question: "Can I get a data tool built for my own business?",
        answer:
          "Yes. If you repeat the same import, cleanup or report every week, Tatvarth Systems, the team behind ToolRoom, builds custom software for exactly that. Use the contact page to tell us about it.",
      },
    ],
    groups: [
      {
        slug: "converters",
        name: "Format converters",
        title: "CSV, Excel, JSON, SQL and contact converters",
        description:
          "Convert CSV, Excel, JSON, XML, YAML, TOML, SQL, HTML tables and VCF contacts in your browser. Free data converters; files stay on your device.",
        intro: [
          "Move data between formats for imports, APIs, configs and spreadsheets. Convert CSV to JSON and back, open an Excel workbook as CSV or build one from CSV files, switch a file's separator for Excel, turn YAML or TOML into JSON, or read an XML feed as JSON.",
          "Some converters write data for a particular destination: SQL statements for a database, Markdown or HTML tables for documents and web pages, and vCard files for moving contacts between a spreadsheet and a phone.",
          "Files are read locally by your browser, which makes these converters safe for exports that contain personal data. Each one shows what it couldn't read instead of silently dropping it.",
        ],
        faq: [
          {
            question: "Will converting change my data?",
            answer:
              "Only the way it is written. Values stay as they are unless you turn on an option that changes them, such as turning number-like text into JSON numbers. Codes with leading zeros, such as `007` or a phone number like 0120 456 7890, are always kept as text.",
          },
          {
            question:
              "Can I convert a file I downloaded from Excel or Google Sheets?",
            answer:
              "Yes. Open an .xlsx, .xls or .ods file in Excel to CSV to get any sheet out, or download the sheet as CSV and open it in a converter. The separator, whether comma, semicolon or tab, is detected for you.",
          },
          {
            question: "Do the converters work offline?",
            answer:
              "Once the page has loaded, yes. The conversion runs on your device with no round trip to a server.",
          },
        ],
      },
      {
        slug: "cleanup",
        name: "Cleanup",
        title: "CSV cleanup tools",
        description:
          "Remove duplicates, fix spaces, dates and encoding, format phone numbers, split and merge CSV files, and check them for errors. Free, in your browser.",
        intro: [
          "Tidy messy exports before you import them elsewhere: remove duplicate rows, trim spaces and hidden characters, standardise dates and amounts, fix ₹, é or Hindi text that Excel garbles, and bring phone numbers from any country into one format.",
          "Reshape files without a spreadsheet program: split or join columns, reorder and rename them, flip rows and columns, combine many files into one or break a big one into parts. When you're done, the validator checks the file before you import it.",
        ],
        faq: [
          {
            question: "In what order should I use the cleanup tools?",
            answer:
              "Fix the encoding first if characters look garbled, then run the CSV Cleaner, then remove duplicates, which finds more once spaces and case are tidy. Finish with the CSV Validator before importing.",
          },
          {
            question: "Do these tools change my original file?",
            answer:
              "No. Each tool reads your file in the browser and gives you a new version to copy or download. The original on your device stays exactly as it was.",
          },
          {
            question: "Can I undo a cleanup step?",
            answer:
              "Yes. Every option applies live, so unticking it restores the data. Nothing is final until you download, and the original file is never touched.",
          },
        ],
      },
      {
        slug: "viewers",
        name: "Viewers",
        title: "CSV and spreadsheet viewers",
        description:
          "Open and explore CSV and TSV files as sortable, searchable tables. Free data viewers that work in your browser without uploading your files.",
        intro: [
          "Inspect large CSV files as sortable, searchable tables, so you can understand a dataset before you work with it. Files open on your device, which also means there is no wait for an upload.",
          "For JSON, the JSON tools group has a tree viewer that opens nested data branch by branch.",
        ],
        faq: [
          {
            question: "Can I open a CSV file without Excel?",
            answer:
              "Yes. The CSV viewer shows any CSV or TSV file as a table in your browser, with sorting and search, on any computer or phone and without installing a spreadsheet program.",
          },
          {
            question: "Can the viewer change my file?",
            answer:
              "No. It only reads the file. If you sort or filter and want to keep the result, you download it as a new CSV; the original on your device is untouched.",
          },
          {
            question: "How many rows can it show?",
            answer:
              "It draws only the rows on screen, so files with hundreds of thousands of rows scroll smoothly on a laptop. Reading the file is limited by your device's memory.",
          },
        ],
      },
      {
        slug: "json",
        name: "JSON tools",
        title: "JSON viewer, diff and schema tools",
        description:
          "Explore, compare, flatten and query JSON, and generate a JSON Schema from samples. Free JSON tools that run in your browser with no uploads.",
        intro: [
          "Find your way around large API responses, see exactly what changed between two payloads, flatten nested objects for a spreadsheet and write a schema from real data.",
          "Paste production responses without worry: the JSON is parsed on your device and never sent anywhere.",
        ],
        faq: [
          {
            question: "Which JSON tool should I start with?",
            answer:
              "Open the file in the JSON Tree Viewer to see its structure and copy paths. Then use JSONPath Tester to pull values out, JSON Diff to compare two versions, or the Schema Generator to describe it.",
          },
          {
            question: "Are my JSON files uploaded?",
            answer:
              "No. JSON is parsed and processed by your browser on your device. That makes the tools safe for API responses that contain tokens, customer details or other production data.",
          },
          {
            question: "What if my JSON has an error?",
            answer:
              "Each tool shows the first syntax error with its line and column. Trailing commas, single quotes and comments are the usual causes. The JSON Formatter shows the error in context.",
          },
        ],
      },
      {
        slug: "analysis",
        name: "Analyse and compare",
        title: "CSV analysis and comparison tools",
        description:
          "Profile columns, build pivot tables, join two files like VLOOKUP, compare versions and chart CSV data. Free and private in your browser.",
        intro: [
          "Answer quick questions about a dataset without a spreadsheet or a database: what each column holds, totals by group, which rows changed since last month, and how two files match up.",
          "Start with the profiler to learn a new file, then pivot, chart, join or compare it. Every tool reads amounts with rupee signs and Indian digit grouping correctly.",
        ],
        faq: [
          {
            question: "Can I do VLOOKUP and pivot tables without Excel?",
            answer:
              "Yes. CSV Join matches two files on a shared column the way VLOOKUP does, and the CSV Pivot Table groups rows and totals, counts or averages them. Both download the result as CSV.",
          },
          {
            question:
              "What is the difference between CSV Join and CSV Compare?",
            answer:
              "Join combines two different files, such as orders and customers, by a shared ID. Compare takes two versions of the same file and lists the rows and cells that changed.",
          },
          {
            question: "Is it safe to analyse sales or payroll files here?",
            answer:
              "Yes. Files are read and analysed by your browser on your device and are never uploaded, so confidential figures stay with you.",
          },
        ],
      },
      {
        slug: "generators",
        name: "Test data",
        title: "Mock and test data generators",
        description:
          "Generate realistic fake names, phone numbers and orders, also with PAN and GSTIN, as CSV, JSON or SQL, or make dummy files of an exact size.",
        intro: [
          "Fill a demo, a test database or a spreadsheet template with realistic records instead of real customer data. Values are random and generated in your browser.",
          "To test an upload form instead of a table, make a dummy file of exactly the size you need and see whether the limit holds.",
        ],
        faq: [
          {
            question: "Why use fake data instead of a copy of real data?",
            answer:
              "Copies of real customer data in test systems, demos and training files are a common cause of leaks. Generated data behaves the same in forms and imports without exposing anyone.",
          },
          {
            question: "Do generated PANs and GSTINs belong to anyone?",
            answer:
              "They are random values in the official format, with correct check digits, and are not looked up or registered. A match with a real taxpayer would be chance, so use them only for testing.",
          },
          {
            question: "Which formats can I export?",
            answer:
              "CSV for spreadsheets, JSON and JSON Lines for APIs and fixtures, and SQL INSERT statements for MySQL, PostgreSQL, SQLite or SQL Server.",
          },
        ],
      },
    ],
  },
  {
    slug: "image",
    title: "Free image tools",
    name: "Image tools",
    shortName: "Image",
    description:
      "Free image tools to resize, compress, convert and edit photos, remove backgrounds and make GIFs. All in your browser, with no uploads or watermarks.",
    intro: [
      "Bring a photo to the size a form asks for, open HEIC pictures from an iPhone, cut out a person, mark up a screenshot or join several pictures into one. Most tools take a whole batch and save it as a ZIP.",
      "Images are processed by your own browser, not uploaded to a server, so personal photos and confidential screenshots stay on your device.",
    ],
    icon: ImageIcon,
    tone: "sky",
    faq: [
      {
        question: "Are my photos uploaded when I resize or compress them?",
        answer:
          "No. Images are processed by your browser on your device, so personal photos, ID scans and client artwork never leave it.",
      },
      {
        question: "Will the image tools reduce quality?",
        answer:
          "A PNG file keeps every pixel when you crop or rotate it. Saving as JPG or WebP trades some quality for a smaller file, which is usually invisible at sensible settings.",
      },
      {
        question: "Which image formats are supported?",
        answer:
          "You can open JPG, PNG, WebP, AVIF, HEIC, TIFF, GIF and BMP files, and save as JPG, PNG, WebP or AVIF. HEIC and TIFF work in every current browser, because these tools bring their own readers.",
      },
      {
        question: "Is there a limit on size or number?",
        answer:
          "Nobody counts your pictures. The limit is the memory of your device, so very large photos may fail on an older phone. The tool then says so.",
      },
      {
        question:
          "Do the new files still contain the place where a photo was taken?",
        answer:
          "No. The new files hold the picture without the hidden details of the old one, such as place, time and camera. Only the Image DPI Changer leaves them in, as it copies the file and changes one number.",
      },
    ],
    groups: [
      {
        slug: "resize-and-crop",
        name: "Resize and crop",
        title: "Resize and crop images online",
        description:
          "Resize images to exact pixels, crop to a ratio or a circle, fit photos to any shape without cropping, and set the DPI. Free and in your browser.",
        intro: [
          "Get an image to the exact dimensions a form, website or platform asks for, or crop it to a standard ratio or a circle, without installing an editor.",
          "When nothing may be cut off, add space around the photo until the shape is right. For a print shop that insists on 300 DPI, change that number without touching the pixels.",
        ],
      },
      {
        slug: "compress",
        name: "Compress",
        title: "Compress images online",
        description:
          "Make JPG, PNG, WebP and AVIF files smaller, or get a photo below an exact limit such as 50 KB. Free image compression in your browser, with no uploads.",
        intro: [
          "Shrink images for faster web pages, email attachments and upload limits. Compression happens on your device, so private photos are never sent anywhere.",
        ],
      },
      {
        slug: "convert",
        name: "Convert",
        title: "Image format converters",
        description:
          "Convert HEIC, PNG, JPG, WebP, AVIF and TIFF pictures in your browser. Free image converters with no uploads, no sign-up and no watermarks.",
        intro: [
          "Change a picture's format because a program refuses it, because it needs see-through parts, or because it should be smaller. Convert one picture or a whole folder without sending anything to a server.",
          "HEIC photos from an iPhone and TIFF scans with several pages open in every browser, since these tools bring their own readers.",
        ],
        faq: [
          {
            question: "Which format opens everywhere?",
            answer:
              "JPG for photos and PNG for graphics. Phones, office programs, print shops and web forms have accepted both for decades.",
          },
          {
            question: "Do I need the page for my pair, or the Image Converter?",
            answer:
              "Both use the same engine. The pages for one pair start with settings that suit it. The Image Converter opens everything and lets you choose the target.",
          },
          {
            question: "Are the converted pictures as good as the originals?",
            answer:
              "PNG keeps every pixel, and so does WebP with the lossless option. JPG, AVIF and normal WebP leave out a little, which is hard to see at the quality set here.",
          },
        ],
      },
      {
        slug: "forms",
        name: "Forms and ID photos",
        title: "Photo and signature tools for forms",
        description:
          "Make passport photos, fit photos and signatures to exam forms, join both in one file, and add a name and date. Free, and your documents stay on your device.",
        intro: [
          "Online forms are picky: a photo of 200 × 230 pixels, a signature between 10 and 20 KB, both in a single file. These tools bring a picture from your phone to exactly those numbers.",
          "Sizes for exams and passports come from official notices, each with a link and the day it was checked. When your form asks for something else, type its numbers yourself.",
        ],
        faq: [
          {
            question: "Is it safe to use these tools with ID photos?",
            answer:
              "The pictures are opened and changed by your own browser and are never sent anywhere. That also holds for signatures, which are worth protecting as much as the photo.",
          },
          {
            question: "Which tool do I need for an online application?",
            answer:
              "Start with the Exam Photo Resizer if your exam is listed there. For any other form, use the Signature Resizer for the signature and type the size of the photo in the Exam Photo Resizer under My own sizes.",
          },
          {
            question: "Will the form accept my file?",
            answer:
              "Its pixels, format and file size will fit the numbers you chose. Whether the face, background and light are right is decided by the authority, so read its notice as well.",
          },
        ],
      },
      {
        slug: "edit",
        name: "Edit and mark",
        title: "Edit photos and remove backgrounds online",
        description:
          "Edit photos, remove backgrounds, blur faces, add text, watermarks and borders, and annotate screenshots in your browser. Free, with no uploads.",
        intro: [
          "Brighten a dark photo, cut out a person, blur a face in the background, write on it, sign it with your logo or put a border around it. For screenshots there are arrows, numbered steps and covers for private parts.",
          "What you see is what you save: the preview and the file are made by the same steps, at the full size of your picture.",
        ],
        faq: [
          {
            question: "Which tool do I need to hide something in a picture?",
            answer:
              "Blur Image if that is all you want to do. The Screenshot Annotator can cover and pixelate too, beside its arrows and steps. For text and numbers, always use a solid cover.",
          },
          {
            question: "Can I edit many pictures at once?",
            answer:
              "Watermarks, borders, turning and removed backgrounds work on a whole batch, which you download as a ZIP. The other tools here take one picture at a time, since each one needs its own touch.",
          },
          {
            question: "Can I go on editing a saved picture later?",
            answer:
              "You can open it again, but text, arrows and marks have become part of the picture by then. Keep the original file if you may want to change them.",
          },
        ],
      },
      {
        slug: "combine",
        name: "Combine and split",
        title: "Combine, split and arrange pictures",
        description:
          "Join pictures and screenshots, make collages, and cut one image into a grid or strips. Free, without a watermark, and nothing is uploaded.",
        intro: [
          "Turn several pictures into one, or one into several. Join screenshots of a long page, arrange holiday photos in a collage, or cut a panorama into slides to swipe through.",
          "Every tool draws the preview with the same steps as the file. Pictures come out at full size, without a watermark, and never leave your device.",
        ],
        faq: [
          {
            question: "Should I combine pictures or make a collage?",
            answer:
              "Combine Images puts whole pictures in one row or column and cuts nothing off. The Collage Maker fills a fixed shape, such as a square or a print, and shows a part of each photo.",
          },
          {
            question: "How do I bring photos of different shapes to one shape?",
            answer:
              "Fit Image Without Cropping adds space around each photo until the shape is right, for a whole batch at once. If the edges can go, the Image Cropper is the tool to take.",
          },
          {
            question: "Is one long picture better than a PDF?",
            answer:
              "For a chat or a post, yes, because it opens right there. For many pages, printing or official papers, choose Images to PDF.",
          },
        ],
      },
      {
        slug: "effects",
        name: "Effects and GIFs",
        title: "Photo effects, memes, mockups and GIFs",
        description:
          "Turn photos into sketches, make memes and GIFs, take a GIF apart and put screenshots into a browser or phone. Free, no watermark and no upload.",
        intro: [
          "Pictures that should be noticed: a photo as a pencil sketch, a meme for the team chat, a moving GIF from a few photos, or a screenshot in a neat browser window.",
          "You see the effect on your own picture while you choose. Results have no watermark, and your files stay on your device.",
        ],
        faq: [
          {
            question: "Do these tools use AI?",
            answer:
              "No. Effects are calculated from the pixels of your photo, and memes, mockups and GIFs are put together from what you add. Nothing is invented or sent to a service.",
          },
          {
            question: "Which tools work on many pictures at once?",
            answer:
              "Photo Effects and Screenshot Mockup give a whole batch the same look and save it as a ZIP. The GIF Maker turns many pictures into one file.",
          },
          {
            question: "Can I use the results for my business?",
            answer:
              "The tools don't limit that and add no mark of their own. What counts are the rights to the pictures you put in, so use your own photos or ones with a suitable license.",
          },
        ],
      },
    ],
  },
  {
    slug: "pdf",
    title: "Free PDF tools",
    name: "PDF tools",
    shortName: "PDF",
    description:
      "Free PDF tools to merge, split, compress, convert, edit, sign and redact files in your browser. Your documents are never uploaded.",
    intro: [
      "Everything a PDF needs between receiving it and sending it on: put pages in order, get a file below an upload limit, fill in and sign a form, make a scan searchable, or turn a document into Word, Excel or pictures.",
      "Many PDF sites ask you to upload the file first. Here your browser opens it and does the work on your own device, so payslips, contracts and ID copies aren't sent to anyone. You see the pages while you work and get a new file, while your original stays as it is.",
    ],
    icon: FileText,
    tone: "rose",
    faq: [
      {
        question: "Are my PDF files uploaded to a server?",
        answer:
          "No. PDFs are opened and edited in your browser, so contracts, statements and other private documents never leave your device. To see it for yourself, open the Network tab of your browser's developer tools: no request carries your file.",
      },
      {
        question: "Do I need Adobe Acrobat or other software?",
        answer:
          "No. The PDF tools work in any modern browser on Windows, macOS, Linux, Android and iOS, with nothing to install.",
      },
      {
        question: "Is there a limit on file size or the number of files?",
        answer:
          "The tools set no limit and there is no daily quota. Files are handled in the memory of your device, so a computer copes with larger ones than a phone.",
      },
      {
        question: "Do the tools add a watermark or change my original?",
        answer:
          "Neither. There is no watermark, and every tool saves a new file. Your original stays where it is, unchanged.",
      },
      {
        question: "My PDF is a scan. Which tools work with it?",
        answer:
          "All that treat pages as a whole: merging, splitting, compressing, printing, signing and protecting. Tools that read words need text in the file, so run a scan through OCR PDF first. It reads English and Hindi.",
      },
      {
        question: "Can I open files that have a password?",
        answer:
          "Yes, if you know it. The tool asks for the password and uses it on your device only. A password that nobody remembers can't be recovered here.",
      },
    ],
    groups: [
      {
        slug: "organize",
        name: "Merge and organise",
        title: "Merge, split and organise PDFs",
        description:
          "Merge PDFs, split them, and extract, delete, reorder or rotate pages in your browser. Free page tools that never upload your documents.",
        intro: [
          "Combine documents into one file, cut a long one into parts, pull out the pages you need and put the rest in the right order. You see every page while you work, so there is no guessing by number.",
          "Pages are copied, not redrawn, so text stays sharp and searchable. Pages you leave out are really gone from the new file, and your original never changes.",
        ],
        faq: [
          {
            question: "Should I extract, delete or split?",
            answer:
              "Extract when you want a few pages out of many, delete when you want nearly all of them, and split when every page should end up in one of several files. For a file full of payslips or invoices, Split PDF by Text finds where each one begins and names the files.",
          },
          {
            question: "Do links, bookmarks and form fields survive?",
            answer:
              "Yes, as long as the pages they belong to are in the new file. Links to pages you left out are removed, and a digital signature ends because the document has changed.",
          },
          {
            question: "Is there a limit on pages or file size?",
            answer:
              "The tools set none. Files are handled in your device's memory, so a computer copes with larger ones than a phone.",
          },
        ],
      },
      {
        slug: "compress",
        name: "Compress",
        title: "Compress PDF files online",
        description:
          "Make PDF files smaller for email and upload limits, or find out why they are so large. Free PDF compression that runs in your browser.",
        intro: [
          "Get a PDF below the limit of a form or a mailbox. Pictures are fitted to the size they are shown at, while text stays sharp, selectable and searchable.",
          "You see the new page beside the old one before you save anything. Documents are processed on your own device and are never uploaded.",
        ],
        faq: [
          {
            question: "Which tool should I start with?",
            answer:
              "If a form names a limit such as 200 KB, use Compress PDF to Size. If the file is just too heavy, use Compress PDF. If you wonder why it is so large, let the PDF Size Analyzer look inside.",
          },
          {
            question: "Does compressing make text blurry?",
            answer:
              "Not text that you can select, because only pictures are changed. In a scan the text is part of the picture, so compare the result with the original before you save it.",
          },
          {
            question: "Why can some PDFs not be made smaller?",
            answer:
              "Their pictures are already small, or the space goes to fonts and drawings. The tools say so when a setting saves next to nothing.",
          },
        ],
      },
      {
        slug: "print",
        name: "Print and scan",
        title: "PDF tools for scans and printing",
        description:
          "Make booklets, print several pages per sheet, crop, resize and cut labels, or put scans in order. Free PDF print tools that run in your browser.",
        intro: [
          "Get a PDF ready for paper: fold it into a booklet, put several pages on a sheet, change the paper size, cut off margins or print labels and ID copies at the right size. You see every sheet before you waste one.",
          "For the way back from paper, put the pages of a one-sided scanner in order, take out empty backs and turn scans of an open book into single pages. Contracts, labels and IDs are private, so no page is sent anywhere.",
        ],
        faq: [
          {
            question: "Which print setting should I use for these files?",
            answer:
              "Choose Actual size or 100% and the same paper as in the tool. Fit to page would shrink the sheet once more, and cards or labels would come out too small.",
          },
          {
            question: "Booklet or pages per sheet: what is the difference?",
            answer:
              "Pages per sheet puts pages next to each other in reading order. A booklet puts them in an order that is only right once the sheets are printed on both sides, folded and put together.",
          },
          {
            question: "Do pages lose quality?",
            answer:
              "Text and drawings don't, because pages are placed as they are and not turned into pictures. Photos of ID cards are straightened once and saved in high quality.",
          },
        ],
      },
      {
        slug: "convert",
        name: "Convert",
        title: "PDF converters",
        description:
          "Convert PDF to Word, Excel, text or pictures, turn Word files and photos into PDF, and make scans searchable. Free, in your browser, no uploads.",
        intro: [
          "Turn Word files, photos or Markdown into a PDF, or go the other way: edit the text in Word, save pages as JPG or PNG, take out the original photos, or bring the table of a bank statement into Excel.",
          "Most converters work from the text that is really in the file, so words and numbers are copied and not guessed. When a page is only a picture, OCR PDF reads the words from it first, in English and Hindi.",
        ],
        faq: [
          {
            question: "PDF to Images or Extract Images: which one do I need?",
            answer:
              "PDF to Images saves whole pages as you see them, with text and drawings. Extract Images takes out only the photos and logos placed on the pages, in their original size.",
          },
          {
            question: "Can I get text or tables out of a scanned PDF?",
            answer:
              "Yes, in two steps. A scan holds only a photo of the page, so run it through OCR PDF first, which puts text behind the picture. Then open the new file in PDF to Word, Text or Excel. Check names and numbers, because text recognition makes mistakes.",
          },
          {
            question: "Will a converted Word file look exactly like the PDF?",
            answer:
              "Close for letters, contracts and reports, less so for flyers and forms. A PDF only knows where words are printed, so headings, lists and tables have to be worked out. PDF to Word shows the result before you save it.",
          },
          {
            question: "Why does the table look different in Excel?",
            answer:
              "A PDF stores words and positions, not rows and columns. The table is worked out from the gaps between them. You can move, add or remove column lines before saving.",
          },
        ],
      },
      {
        slug: "edit",
        name: "Edit",
        title: "Edit PDF files online",
        description:
          "Edit and sign PDFs, fill in forms, and add page numbers, headers or watermarks in your browser. Free tools that keep documents on your device.",
        intro: [
          "Write on a page, sign a contract, fill in a form, or put a number, a date or a watermark on every page. Each tool shows the finished page while you work, so nothing has to be guessed or printed first.",
          "Pages aren't turned into pictures. Text stays sharp and searchable, and links, bookmarks and form fields stay where they are. What you add becomes part of the page once you save.",
        ],
        faq: [
          {
            question: "Which tool do I need to fill in a form?",
            answer:
              "If you can click into the fields, use Fill PDF Form. If the form is a scan or was made for printing, use the PDF Editor and place text and ticks yourself.",
          },
          {
            question: "Can I change what I added after saving?",
            answer:
              "No. Text, signatures and numbers become part of the page. Your original file is never changed, so keep it for a new version. Form fields are the exception, unless you lock them.",
          },
          {
            question: "Can I edit a PDF that is protected?",
            answer:
              "If it needs a password to open, you have to type it. If its author limited changes, the tool asks you to confirm that you may edit the file.",
          },
          {
            question: "What happens to a digital signature in the file?",
            answer:
              "It becomes invalid, because any change to a signed PDF breaks it. The tools warn you before you start.",
          },
        ],
      },
      {
        slug: "security",
        name: "Protect and redact",
        title: "Protect, unlock and redact PDFs",
        description:
          "Put a password on a PDF, take off one you know, black out private details for good and remove hidden data. Free tools that run in your browser.",
        intro: [
          "Decide who can open a document and what it gives away. Lock it with a password before you send it, take the password off your own statements, black out names and numbers, or remove the author and other hidden details.",
          "These are the files you least want to hand to a stranger's server, so nothing is sent to one. Documents and passwords stay in your browser, and each tool checks its result before it offers the new file.",
        ],
        faq: [
          {
            question: "Should I redact a file or protect it with a password?",
            answer:
              "A password keeps others out of the whole file. Redacting takes single details out for everyone. If the reader may see most of the document but not all of it, redact it. You can do both.",
          },
          {
            question: "Is covering text with a black box in an editor enough?",
            answer:
              "No. The text stays below the box and can be copied out. Redact PDF replaces the page with a picture in which the covered part no longer exists.",
          },
          {
            question: "Can you recover a forgotten password?",
            answer:
              "No. Unlock PDF only takes off a password that you can type. Without it, the content of an encrypted file can't be read.",
          },
        ],
      },
      {
        slug: "inspect",
        name: "Check and compare",
        title: "Check and compare PDF files",
        description:
          "Compare two versions of a PDF word by word or by looks, and check fonts, page sizes, limits, links and attachments. Free, in your browser.",
        intro: [
          "Find out what a file really contains before you sign, print or pass it on. Put two versions next to each other to see every changed word, or read a full report on one file, from its fonts to the addresses behind its links.",
          "These tools only read. Your files stay unchanged and on your device, which makes them fit for drafts and contracts that aren't public yet.",
        ],
        faq: [
          {
            question: "Which differences does a comparison find?",
            answer:
              "Added, removed and changed words, and in a second view everything that looks different, such as stamps, pictures and moved lines. The second view also works for scans.",
          },
          {
            question: "Can I check if a PDF is dangerous?",
            answer:
              "You can see whether it holds scripts, attached files or links that start something, which is a good first look. It doesn't replace a virus scanner or asking the sender.",
          },
          {
            question: "Can I check a digital signature here?",
            answer:
              "The report shows who a signature names and when it was made, but not whether it is valid. Open the file in Adobe Reader for that.",
          },
        ],
      },
    ],
  },
  {
    slug: "files",
    title: "Free file, archive and email file tools",
    name: "File tools",
    shortName: "Files",
    description:
      "Free file tools: open ZIP, RAR, 7z, MSG and winmail.dat, rename and compare files, find duplicates and shrink Office files. In your browser, no upload.",
    intro: [
      "Someone sent a RAR or a winmail.dat and nothing opens it. A folder is too large to email. A thousand photos have names like IMG_4711. These are small jobs that usually end with installing a program or uploading private files to a stranger's server.",
      "Here your browser does the work on your own device. You can drop whole folders, look into archives, emails and unknown files, bring order to a messy disk, and check that a backup is complete. Your originals are never changed: every tool saves a new copy or a list.",
    ],
    icon: Folders,
    tone: "cyan",
    faq: [
      {
        question: "Are my files uploaded?",
        answer:
          "No. Your browser reads and writes them on your device. Load a tool, disconnect from the internet and try it: it still works.",
      },
      {
        question: "Can a website open a whole folder?",
        answer:
          "Only when you drop or choose it, and only that folder. The page can read those files while the tab is open. It can't look anywhere else on your disk.",
      },
      {
        question: "Is there a limit on size?",
        answer:
          "Hardly any: a single email can have up to 500 MB, and the details of photos and documents are read up to the same size. Otherwise your device sets it: a computer handles archives of several gigabytes, while phones close tabs that use too much memory.",
      },
      {
        question: "I don't know what a file is. Where do I start?",
        answer:
          "With the File Metadata Viewer. It goes by the content and not by the name, and names the tool that opens the file. If you don't trust the file, use the File Type Checker first.",
      },
      {
        question: "Where are checksums, encryption and file type checks?",
        answer:
          "With the security tools, since that is what they are for: File Checksum Calculator, File Encryption and File Type Checker. They also work without uploading anything.",
      },
    ],
    groups: [
      {
        slug: "archives",
        name: "ZIP and archives",
        title: "ZIP and archive tools online",
        description:
          "Open ZIP, RAR and 7z files, pack folders, convert or repair archives, add or remove a password, or split a ZIP for email. Free, no upload.",
        intro: [
          "An archive puts many files into one, usually smaller, and keeps their folders. That is handy for sending, but it raises questions: what is in it, can I get at one file, who can open it, and will it fit into an email?",
          "Each tool here answers one of them. Some open what your device may not, such as RAR, 7z and TAR.GZ files. New archives are standard ZIP files that Windows, macOS, Android and iPhone open without extra software, unless you choose another kind. The exception is a strong password, which needs a program such as 7-Zip on Windows.",
        ],
        faq: [
          {
            question: "Why use these instead of the ZIP support in my system?",
            answer:
              "For plain ZIPs your system is fine. These tools help where it stops: RAR and 7z files, passwords, single files out of a large ZIP on a phone, garbled file names, and parts that fit into an email.",
          },
          {
            question: "Does a ZIP make photos and videos smaller?",
            answer:
              "Hardly. JPG, HEIC and MP4 files are compressed already. Text, spreadsheets and databases shrink a lot. To make photos smaller, use the Image Compressor.",
          },
          {
            question: "Can you open a ZIP whose password I forgot?",
            answer:
              "No. The tools need the password, and there is no way around a strong one. Ask the person who sent the ZIP.",
          },
        ],
      },
      {
        slug: "organize",
        name: "Organise files",
        title: "Tools to organise files and folders",
        description:
          "Rename many files at once, find duplicates, sort photos by date, see what fills a folder and list its contents. Free folder tools that run in your browser.",
        intro: [
          "Folders grow until nobody knows what is in them. These tools show what is there and help you tidy up: names, duplicates, sizes and lists.",
          "You always see the result before anything is saved, and the files on your disk stay as they are.",
        ],
        faq: [
          {
            question: "Why does my browser ask whether to upload the folder?",
            answer:
              "Browsers use the word upload whenever a page may read a folder. Here the page reads it on your device and sends nothing. You can go offline first to be sure.",
          },
          {
            question: "Can these tools delete or rename files on my disk?",
            answer:
              "No. They read the folder you choose and save a new copy or a list. You decide yourself what happens to the originals, so a mistake never costs you a file.",
          },
          {
            question: "Where do I start with a messy folder?",
            answer:
              "Look at the sizes first, since a few large files often fill most of the space. Then search for duplicates, and give the files that remain good names.",
          },
        ],
      },
      {
        slug: "split-and-compare",
        name: "Split and compare",
        title: "Split, join and compare files",
        description:
          "Cut a large file into parts and put it together again, or check whether two files or two folders are the same. Free tools that work without uploading.",
        intro: [
          "Some files are too large for a USB stick, a mailbox or an upload form. Cut them into parts here, and put parts that you received together again. The result is checked, so you know that nothing got lost on the way.",
          "Other tools answer questions of their own: are these two files really the same, and is the backup of a folder complete? They never change your originals.",
        ],
        faq: [
          {
            question: "Should I split a file or pack it into a ZIP?",
            answer:
              "Try a ZIP first if it is a document, a table or a database, because they shrink a lot. Videos, photos and archives hardly do, so splitting is the way for them.",
          },
          {
            question: "Can split parts be joined without this site?",
            answer:
              "Yes. The parts are plain pieces of the file. A single command that every computer knows puts them together, and the File Splitter writes it for you.",
          },
          {
            question: "How do I compare two folders instead of two files?",
            answer:
              "Use Compare Folders. It lists what is missing, different or moved, which also tells you whether a backup is complete.",
          },
        ],
      },
      {
        slug: "office",
        name: "Word, Excel and PowerPoint",
        title: "Tools for Word, Excel and PowerPoint files",
        description:
          "Make presentations and documents smaller, take pictures out of them and remove hidden details. Free Office file tools without uploading.",
        intro: [
          "Office files hold more than you see: full-size photos behind small pictures, names of authors, comments and earlier edits. These tools deal with that, and you don't need Microsoft Office for it.",
          "They work with the formats that Office has used since 2007, such as .docx, .xlsx and .pptx. Only what has to change is changed. Everything else in the file is copied bit for bit, so it opens and looks as before.",
        ],
        faq: [
          {
            question: "Do I need Microsoft Office?",
            answer:
              "No. The tools read and write the files themselves, in your browser. That also works on a phone or a Chromebook.",
          },
          {
            question: "My file ends in .doc, .xls or .ppt. What now?",
            answer:
              "These formats are from before 2007 and are built differently. Open the file in Office, LibreOffice or Google Docs, save it in the new format, and use that.",
          },
          {
            question: "Can these tools open a file with a password?",
            answer:
              "Not if the password is needed to open it, because the content is encrypted then. Protection against changes in Excel can be removed.",
          },
        ],
      },
      {
        slug: "open-and-inspect",
        name: "Open and inspect",
        title: "Open unusual files and look inside",
        description:
          "Open MSG, EML, MBOX and winmail.dat files without Outlook, and see the details and raw bytes of any file. Free, private and in your browser.",
        intro: [
          "For the attachment that no program on your computer wants to open, and for looking behind a file's name. Two tools work with any file: one shows its details in plain words, from the author to the video codec, and the other its bare bytes.",
          "Saved emails come in several formats. An MSG file is from Outlook, an EML file from almost any other program, an MBOX file is a whole mailbox, and a winmail.dat is a parcel with the real attachments in it. The viewers for single emails look at the content and not at the ending, so a file opens even if you picked the wrong one.",
        ],
        faq: [
          {
            question: "Does the sender find out that I opened an email here?",
            answer:
              "No. Pictures and other content from the internet are never loaded, and those are what reports back to senders.",
          },
          {
            question: "Can these tools open password-protected emails?",
            answer:
              "Encrypted emails need the key of the recipient, which only their mail program has. Most signed emails open normally.",
          },
          {
            question:
              "What is the difference between the metadata and the hex viewer?",
            answer:
              "The File Metadata Viewer explains what a file says about itself, such as dates, names and formats. The Hex Viewer shows every byte as it is, which helps with unknown or damaged files.",
          },
          {
            question: "Can I look at a suspicious attachment safely?",
            answer:
              "Emails, pictures and text are only shown and never run. Don't open a program or an unexpected document on your computer just because it was unpacked here.",
          },
        ],
      },
    ],
  },
  {
    slug: "design",
    title: "Free design tools",
    name: "Design tools",
    shortName: "Design",
    description:
      "Free design tools for colors, gradients, CSS effects, type, layouts, SVG and icons. See the result, copy the code or save a file. Runs in your browser.",
    intro: [
      "Find colors that work together and can be read, shape shadows, gradients and backgrounds, set type and layouts, and prepare SVG files, favicons and app icons.",
      "Every tool shows the result while you change it. When it looks right, copy the code or save the file and carry on in your design program or project.",
    ],
    icon: Palette,
    tone: "fuchsia",
    faq: [
      {
        question: "What do the design tools give me?",
        answer:
          "Finished code and files. You get color codes, palettes and CSS to copy, and patterns, waves, icons and placeholder pictures to save as SVG or PNG.",
      },
      {
        question: "Is my client work kept private?",
        answer:
          "Yes. Colors, images and values you enter are processed in your browser and never uploaded, so unreleased brand work stays confidential.",
      },
      {
        question: "Do I need a design app or a plugin?",
        answer:
          "No. Everything runs in a browser tab, so you can use the tools next to your design app or code editor without installing anything.",
      },
      {
        question: "Can I use the results in client projects?",
        answer:
          "Yes. The code and graphics you make are yours to use, also commercially, and need no credit. Logos, photos and fonts that you bring along keep their own licenses.",
      },
      {
        question: "Does the CSS work in every browser?",
        answer:
          "It is standard CSS for current versions of Chrome, Edge, Firefox and Safari. Where a feature is newer, the page of the tool says so.",
      },
    ],
    groups: [
      {
        slug: "color",
        name: "Color",
        title: "Color pickers, converters and palettes",
        description:
          "Convert HEX, RGB and HSL, build color palettes and check contrast for accessibility. Free color tools with copy-ready values for designers.",
        intro: [
          "Pick colors, convert between formats, generate harmonious palettes and make sure text meets WCAG contrast guidelines.",
        ],
      },
      {
        slug: "css",
        name: "CSS generators",
        title: "CSS generators",
        description:
          "Make gradients, shadows, glass effects, buttons, shapes, easing curves and loaders with a live preview, then copy the CSS. Free and in your browser.",
        intro: [
          "Adjust gradients, shadows, corners, buttons and animations until they look right, then copy the CSS straight into your stylesheet.",
        ],
      },
      {
        slug: "backgrounds",
        name: "Backgrounds",
        title: "Background, pattern and texture generators",
        description:
          "Make mesh gradients, repeating patterns, grain textures and wave dividers for websites and slides. Copy the CSS or save an image, free.",
        intro: [
          "Give a flat page or slide some depth with a soft gradient, a quiet pattern, a little grain or a curved divider, then copy the code or save it as an image.",
        ],
      },
      {
        slug: "typography",
        name: "Typography",
        title: "Typography tools",
        description:
          "Build type scales, convert px to rem and preview font pairings. Free typography tools for designers and front-end developers.",
        intro: [
          "Set up consistent type scales, convert units for responsive CSS and try font combinations before committing to them.",
        ],
      },
      {
        slug: "layout",
        name: "Layout and sizing",
        title: "Layout, aspect ratio and print size tools",
        description:
          "Build CSS grid and flexbox layouts visually, work out aspect ratios and find the pixels a print needs. Free layout tools in your browser.",
        intro: [
          "Plan a layout on screen and copy the CSS, scale a picture or video without stretching it, and check that a file has enough pixels before it goes to the printer.",
        ],
      },
      {
        slug: "svg-and-icons",
        name: "SVG and icons",
        title: "SVG, favicon and app icon tools",
        description:
          "Shrink SVG files, turn SVG into PNG, and make favicons, app icons and placeholder images. Free tools that work on your files without uploading them.",
        intro: [
          "Prepare the small graphics that every site and app needs: lean SVG files, sharp PNG copies, and icons in the sizes that browsers and app stores ask for.",
          "Logos and icons are read and drawn by your browser, so work that isn't public yet stays with you.",
        ],
      },
    ],
  },
  {
    slug: "calculators",
    title: "Free online calculators",
    name: "Calculators",
    shortName: "Calculators",
    description:
      "Free online calculators for pay, loans, savings, percentages, grades, BMI, bills and home projects. The working is shown, right in your browser.",
    intro: [
      "Pay, loans, savings, percentages, GPA and CGPA, BMI, shared bills and concrete for a patio. These calculators show how the answer is worked out, not just the final number.",
      "All calculations happen in your browser, so the figures you enter, from salaries to loan amounts, stay private.",
    ],
    icon: Calculator,
    tone: "orange",
    faq: [
      {
        question: "How accurate are the calculators?",
        answer:
          "Calculators use standard published formulas, and each calculator's page explains the one it uses. Financial and health results are estimates to help you plan, not professional advice.",
      },
      {
        question: "Are the numbers I enter saved or sent anywhere?",
        answer:
          "No. Calculations happen in your browser, so salaries, loan amounts and health details are never sent to a server or stored by us.",
      },
      {
        question: "Which currency do the money calculators use?",
        answer:
          "They open in the currency of your region, which the page works out from your device's time zone without sending it anywhere. In India that is rupees, with lakhs and crores. You can switch to dollars, euros, pounds and others. This changes how amounts are shown and doesn't convert them.",
      },
      {
        question: "Can I use the calculators on my phone?",
        answer:
          "Yes. Every calculator works in a mobile browser, with layouts sized for touch and nothing to install.",
      },
    ],
    groups: [
      {
        slug: "math",
        name: "Math",
        title: "Math calculators",
        description:
          "Percentage, fraction, ratio, average, HCF and LCM, and scientific calculators with the working shown. Free, and they run in your browser.",
        intro: [
          "Work out percentages, fractions, ratios, averages, factors and longer sums, with each step shown so you can check the method as well as the answer.",
        ],
      },
      {
        slug: "finance",
        name: "Finance",
        title: "Loan, EMI and interest calculators",
        description:
          "Calculate EMIs, what a loan prepayment saves, compound interest and the effect of inflation, with clear breakdowns. Free, and your figures stay private.",
        intro: [
          "See what a loan costs in the end, how interest adds up and what inflation takes away, with the working shown. The numbers you enter stay in your browser.",
          "To plan deposits, a SIP or a pension, go to the savings and retirement calculators.",
        ],
      },
      {
        slug: "salary-and-tax",
        name: "Salary and tax",
        title: "Salary, income tax and PF calculators",
        description:
          "Compare tax regimes, turn a CTC into in-hand pay, and work out HRA, PF, gratuity and leave encashment for 2026-27. Free, and your pay stays private.",
        intro: [
          "Work out what an offer really pays, which tax regime costs you less, how much of your HRA is tax-free and what PF, gratuity and unused leave add up to.",
          "The rules for India changed a lot in 2026: a new Income-tax Act, new labour codes and a higher PF ceiling. Each page says which rules it uses and when they were last checked.",
        ],
      },
      {
        slug: "pay-and-leave",
        name: "Pay and leave",
        title: "Timesheet, overtime and PTO calculators",
        description:
          "Add up a timesheet, turn an hourly wage into a salary, work out overtime pay and see how much paid leave you will have. Free and private.",
        intro: [
          "Questions about pay come up at every new job and every long week: what an hourly wage makes in a year, how many hours the week had, what the extra ones should bring in, and how many days off you can take by summer.",
          "These calculators work in any currency and show gross pay, before tax. Where a country's law sets the rule, such as overtime in the United States, the page names the source.",
        ],
        faq: [
          {
            question: "Do these calculators work outside the United States?",
            answer:
              "Yes. You choose the currency, the hours and the rates. The overtime calculator has US federal and California rules built in, and an option for your own limit and rate.",
          },
          {
            question: "Do they show pay after tax?",
            answer:
              "No. They show gross pay. Tax and social security differ by country and by person, so they need calculators of their own.",
          },
          {
            question: "Can my employer see what I enter?",
            answer:
              "No. The figures stay in your browser and are never sent anywhere. Close the tab and they are gone.",
          },
        ],
      },
      {
        slug: "savings",
        name: "Savings and retirement",
        title: "SIP, FD, PPF, NPS and return calculators",
        description:
          "Plan a SIP, FD, RD, PPF or NPS, see how long savings last with monthly withdrawals, and find your yearly return with CAGR or XIRR. Free and private.",
        intro: [
          "Long plans hang on small things: the day a deposit arrives, a yearly raise, or tax on part of a lump sum. These calculators show what each one is worth.",
          "You can change every rate, and most plans come with a table for all years. Try a careful return as well as a hopeful one, because nobody can promise either.",
        ],
      },
      {
        slug: "study",
        name: "Study",
        title: "GPA, CGPA, marks and citation tools",
        description:
          "Work out a GPA or CGPA, find the marks you need in the final, check attendance and write APA, MLA or Harvard citations. Free, private student tools.",
        intro: [
          "Jobs students do every semester: turning grades into a GPA or CGPA, seeing how many classes can be missed, finding the marks needed to pass, and writing the reference list.",
        ],
      },
      {
        slug: "health",
        name: "Health",
        title: "Health and fitness calculators",
        description:
          "BMI, calorie, pregnancy due date and running pace calculators with plain-language results. Free health calculators that run privately in your browser.",
        intro: [
          "Get quick estimates for body mass index, daily calories, a due date or a race pace. These are general estimates, not medical advice.",
        ],
      },
      {
        slug: "everyday",
        name: "Everyday",
        title: "Everyday calculators",
        description:
          "Age, discount, tip, split bill, group expense, unit price and fuel cost calculators for daily life. Free and quick, on any device.",
        intro: [
          "The small sums that come up every day: a sale price, a shared dinner, a trip with friends, or which pack is the better buy.",
        ],
      },
      {
        slug: "home",
        name: "Home & DIY",
        title: "Home and DIY calculators",
        description:
          "Work out the paint, tiles, concrete, gravel or mulch to buy, add up square footage, and see what appliances cost to run. Free, in your browser.",
        intro: [
          "Measure the room or the yard, enter the sizes and get a shopping list with a sensible allowance for waste, in feet or metres. Concrete comes out in bags or cubic yards, gravel and mulch in yards, tons or bags.",
          "Rooms with odd corners are no problem: add up several shapes in the square footage calculator and take away what you don't need. You can also see which appliances push up the electricity bill.",
        ],
      },
      {
        slug: "random",
        name: "Random & chance",
        title: "Random number, name and dice pickers",
        description:
          "Draw random numbers, pick names from a list or split a class into teams, roll any dice and flip a coin. Fair, free and private in your browser.",
        intro: [
          "Settle a choice, draw a winner, put a class into teams or play a board game when the dice are lost. Every result is drawn on your device, and each outcome has the same chance.",
        ],
        faq: [
          {
            question: "Is the random name picker fair for giveaways?",
            answer:
              "Yes. The whole list is shuffled with your browser's cryptographic random numbers, so every entry has the same chance. Repeated names count once unless you choose otherwise.",
          },
          {
            question: "Which tool do I use for comments under a post?",
            answer:
              "The Giveaway Picker among the social tools. It reads pasted comments, applies your rules, such as a hashtag or one entry each, and gives a code that others can check.",
          },
          {
            question: "Are the names I paste stored?",
            answer:
              "No. Lists of names stay in your browser and are never sent anywhere, so you can use a real class list or customer list.",
          },
        ],
      },
    ],
  },
  {
    slug: "converters",
    title: "Free unit converters",
    name: "Unit converters",
    shortName: "Converters",
    description:
      "Free unit converters for length, weight, temperature, area, speed, data size and more. Fast, accurate conversions in your browser.",
    intro: [
      "Convert length, weight, temperature, area, volume, speed and data sizes between metric and imperial units. There are also converters for Indian land units such as bigha and guntha, and for cooking cups to grams.",
      "Conversions are worked out in your browser as you type, with no waiting on a server, which is handy in workshops, kitchens and classrooms.",
    ],
    icon: ArrowLeftRight,
    tone: "teal",
    faq: [
      {
        question: "Which units can I convert?",
        answer:
          "Everyday units such as length, weight and temperature, science and engineering units such as pressure and energy, and digital units such as data sizes and number bases. Land units, cooking measures, shoe and clothing sizes and fuel economy each have their own converter.",
      },
      {
        question: "How precise are the conversions?",
        answer:
          "Conversions use the internationally agreed definitions, such as one inch being exactly 2.54 centimetres, so results match what you would get from a reference table.",
      },
      {
        question: "Do the converters need an internet connection?",
        answer:
          "The page has to load first, but the conversion itself is done on your device, with no round trip to a server.",
      },
    ],
    groups: [
      {
        slug: "everyday",
        name: "Everyday units",
        title: "Length, weight, size and cooking converters",
        description:
          "Convert length, weight, temperature and land units, shoe and clothing sizes between countries, and whole recipes. Free, and in your browser.",
        intro: [
          "Switch between centimetres and inches, kilograms and pounds, or Celsius and Fahrenheit. There are also converters for shoe and clothing sizes, and one that resizes a recipe.",
        ],
      },
      {
        slug: "science",
        name: "Science and engineering",
        title: "Science and engineering unit converters",
        description:
          "Convert pressure, energy and power units with precise results. Free science and engineering unit converters that run in your browser.",
        intro: [
          "Precise conversions for the units used in physics, engineering and the trades, with results you can copy.",
        ],
      },
      {
        slug: "digital",
        name: "Digital",
        title: "Data size and number base converters",
        description:
          "Convert bytes, KB, MB, GB and bits, and switch numbers between binary, decimal and hex. Free digital unit converters in your browser.",
        intro: [
          "Translate file sizes and bandwidth units correctly, including the difference between KB and KiB, and convert numbers between bases.",
        ],
      },
    ],
  },
  {
    slug: "chemistry",
    title: "Free chemistry calculators and lab tools",
    name: "Chemistry tools",
    shortName: "Chemistry",
    description:
      "Chemistry calculators for labs, plants and students: molar mass, balanced equations, limiting reagent and yield, and a periodic table. No sign-up.",
    intro: [
      "Weigh the right amount, balance the reaction and know what should come out. These tools do the sums that analysts, plant chemists and students repeat every day, and show each step so that a second person can check it.",
      "Everything is worked out on your device. Formulas, recipes and results are not sent anywhere, so you can use figures from real work.",
    ],
    icon: FlaskConical,
    tone: "violet",
    faq: [
      {
        question: "Which atomic weights do the tools use?",
        answer:
          "The standard atomic weights published by IUPAC, including the changes of 2024 for gadolinium, lutetium and zirconium. For elements such as sulfur and chlorine, whose weight varies in nature, they use IUPAC's short value.",
      },
      {
        question: "Can I use the results in a lab report?",
        answer:
          "Use them to work and to check, and copy the steps shown into your record. An accredited or regulated lab has to validate the calculation it reports from, whatever tool it uses.",
      },
      {
        question: "Are my formulas and figures private?",
        answer:
          "Yes. The page does the sums in your browser. Nothing you type is uploaded or stored, and the tools go on working without a connection once a page is open.",
      },
      {
        question: "Can I type names instead of formulas?",
        answer:
          "For more than 100 common lab chemicals, yes, also by trade name such as caustic soda or blue vitriol. For anything else, type the formula from the label or the safety data sheet.",
      },
    ],
    groups: [
      {
        slug: "formulas-and-structures",
        name: "Formulas and reactions",
        title: "Molar mass, equations and periodic table",
        description:
          "Work out molar masses, balance chemical equations, find the limiting reagent and yield, and look up elements. Free tools with every step shown.",
        intro: [
          "Every recipe in chemistry starts with a formula. From it come the molar mass, the balanced equation and the amounts to weigh.",
          "Type formulas the way you would write them, with brackets, water of crystallisation and charges. The tools show how they read them, so a typing mistake doesn't slip through.",
        ],
        faq: [
          {
            question: "How do I type a hydrate such as copper sulfate?",
            answer:
              "Write CuSO4.5H2O or CuSO4*5H2O. A full stop, an asterisk and the raised dot all work, and the page shows the formula it understood.",
          },
          {
            question: "How do I type an ion?",
            answer:
              "Put the charge at the end after a ^ sign, such as SO4^2- or Fe^3+. For simple cases, NH4+ and OH- work without it.",
          },
          {
            question: "In which order should I use these tools?",
            answer:
              "Balance the equation first, because the amounts depend on it. The stoichiometry calculator does that by itself and then works out masses and yield. Use the molar mass page when you only need one substance.",
          },
        ],
      },
      {
        slug: "solutions",
        name: "Solutions and dilutions",
        title: "Molarity, dilution and buffer calculators",
        description:
          "Prepare molar and normal solutions, dilute stocks and concentrated acids, convert ppm and percent, and make buffers. Free, with bench steps.",
        intro: [
          "Most lab days start with a solution. These calculators tell you what to weigh or pipette, and in which order to mix it.",
          "They count what quick sums forget: water of crystallisation, purity, density, and the way a buffer changes with strength and temperature.",
        ],
        faq: [
          {
            question: "Which calculator do I need for an acid from the bottle?",
            answer:
              "Use the acid dilution calculator. It starts from the percent and the density on the label. If you already know the molarity of your stock, the dilution calculator is enough.",
          },
          {
            question: "Should I work with molarity or normality?",
            answer:
              "Follow your method. Normality is common in Indian labs and in water testing, molarity in newer standards. For acids and bases with one hydrogen ion, the two are equal.",
          },
          {
            question: "Do I still have to standardise the solution?",
            answer:
              "Yes, if you titrate with it. The calculators give the right weight or volume, but purity, moisture and glassware bring small errors that only a standardisation shows.",
          },
        ],
      },
      {
        slug: "titration-and-instruments",
        name: "Titration and instruments",
        title: "Titration and calibration calculators",
        description:
          "Work out titration results, calibration lines with LOD and LOQ, absorbance and Karl Fischer water content. Free, with repeats and RSD.",
        intro: [
          "The instrument or the burette gives a number, and these calculators turn it into a result you can report.",
          "Enter repeated readings to see the mean and how far they spread. Every step is shown, so a reviewer can follow the sum.",
        ],
        faq: [
          {
            question: "Can I use the results in a report?",
            answer:
              "The sums are tested against published examples and certified data. Whether you may use a web page for reported results is up to your quality system, so check a few results with your approved worksheet first.",
          },
          {
            question: "What does RSD tell me?",
            answer:
              "It is the standard deviation as a percentage of the mean. A low figure means that the readings agree. It doesn't prove that they are right, because a wrong titrant strength shifts all of them together.",
          },
          {
            question: "How do I take off a blank?",
            answer:
              "Run the test without the sample and enter that reading as the blank. The calculators subtract it from every reading. If the instrument has done so already, leave the box empty.",
          },
        ],
      },
      {
        slug: "lab-quality",
        name: "Lab quality",
        title: "Lab quality control tools",
        description:
          "Control charts with Westgard rules, measurement uncertainty, outlier tests, proficiency test scores and pass or fail against limits. Free.",
        intro: [
          "A result is only useful if you can trust it. These tools check repeats, watch a control sample over time and put a ± on your figure.",
          "They follow the published guides that labs work with, such as those of Eurachem, ILAC and ISO, and show how each number came about.",
        ],
        faq: [
          {
            question: "Are these tools enough for ISO/IEC 17025?",
            answer:
              "They do the sums, but accreditation looks at your whole system. If you use a web page for reported results, validate it like any other software: check known examples and keep a record.",
          },
          {
            question: "Which check should I start with?",
            answer:
              "Begin with a control sample and a control chart. It shows problems early, and after 20 results or so you have a good figure for the spread, which you also need for the uncertainty.",
          },
          {
            question: "Do my results leave the computer?",
            answer:
              "No. Everything is worked out in your browser, and nothing is saved or sent. That also means you should keep your own copy of the data and the printed chart.",
          },
        ],
      },
      {
        slug: "water",
        name: "Water testing",
        title: "Water testing and treatment tools",
        description:
          "Work out hardness, scaling, ion balance, BOD, COD and chlorine doses, and compare a water report with Indian, WHO, US and EU limits. Free.",
        intro: [
          "For water labs, treatment plants and anyone who holds a borewell report and wonders what it means.",
          "Begin with the check that the figures fit together. Then compare them with the limits, or see if the water will leave scale in the heater.",
        ],
        faq: [
          {
            question: "Which tests should I order for a private well?",
            answer:
              "Bacteria first, then pH, TDS, hardness, nitrate, fluoride and iron. Add arsenic, uranium or pesticides if they are known in your area. Your local water or health office can tell you.",
          },
          {
            question: "Does TDS tell me if water is clean?",
            answer:
              "No. A TDS meter counts dissolved salts and can't see germs, pesticides or a trace of lead. It is handy for watching an RO unit, but it doesn't replace a lab test.",
          },
          {
            question: "Are the limits here up to date?",
            answer:
              "The page of the checker names the edition and the day we looked. Limits change, so for permits, contracts and complaints use the official document of your country.",
          },
        ],
      },
      {
        slug: "oils-resins-and-fuels",
        name: "Oils and resins",
        title: "Oil and resin testing calculators",
        description:
          "Work out acid, saponification and hydroxyl values, epoxy mixing ratios and the viscosity index of a lubricant, with every step shown. Free.",
        intro: [
          "For oil mills, resin and coating plants, soap makers and lubricant labs. The density of petrol and diesel at 15°C is among the oil and gas tools.",
          "The wet chemistry tools take a blank and repeated readings. The mixing tools turn a value on a data sheet into kilograms for your batch.",
        ],
        faq: [
          {
            question: "Which value do I need for my oil or resin?",
            answer:
              "Acid value shows free acid, saponification value the size of the fat molecules, and hydroxyl value the OH groups that react with isocyanate. Epoxy resins are sold by their EEW.",
          },
          {
            question: "Do the results follow a standard method?",
            answer:
              "The formulas are those of the usual ISO, ASTM and Indian methods, and each page names them. How you weigh, heat and titrate is up to you, so work from your lab's own copy of the method.",
          },
          {
            question: "Can I use a value from the internet for a batch?",
            answer:
              "Only for a first estimate. Natural oils and technical resins differ from lot to lot. For production, take the figure from the supplier's certificate or measure it.",
          },
        ],
      },
      {
        slug: "pharma-and-production",
        name: "Pharma and production",
        title: "Pharma QC and batch production calculators",
        description:
          "Work out an HPLC assay, check system suitability, set nitrosamine and solvent limits, read MKT from a logger file and scale a batch. Free.",
        intro: [
          "For quality control, regulatory and production teams in pharma, cosmetics and chemicals.",
          "Everything runs in your browser. Areas, formulas and logger files are never uploaded.",
        ],
        faq: [
          {
            question: "Are these tools validated for GMP work?",
            answer:
              "No. We test them against published examples, but a regulated lab must validate software for its own use. Treat them as a second check beside your approved system.",
          },
          {
            question: "Which guidelines do the limits follow?",
            answer:
              "Solvents follow ICH Q3C, nitrosamines the EMA questions and answers with notes on FDA, and chromatography the harmonised pharmacopoeia chapter. Each page says what was read and when.",
          },
          {
            question: "Can I keep my formulas and results?",
            answer:
              "Nothing is saved, neither with us nor in your browser. Copy the result or print the page, and sign it as your quality system asks.",
          },
        ],
      },
      {
        slug: "safety-and-labels",
        name: "Safety and labels",
        title: "Chemical label and storage safety tools",
        description:
          "Print GHS hazard labels and reagent labels with use-by dates, see which chemicals to store apart, and check CAS numbers. Free, in your browser.",
        intro: [
          "For lab managers, store keepers and safety officers who need clear labels and a store without bad neighbours.",
          "Lists of chemicals can be sensitive. These tools work on your device and send nothing.",
        ],
        faq: [
          {
            question: "Do these tools replace a safety data sheet?",
            answer:
              "No. They help you use one. The hazard codes, storage advice and first aid measures of a product come from its supplier, and the sheet always has the last word.",
          },
          {
            question: "Which edition of the GHS do the labels use?",
            answer:
              "The wording of the UN's eleventh revised edition of 2025. Countries adopt editions at different times, so the text on your data sheet can differ slightly. Then use the words of the sheet.",
          },
          {
            question: "Can I print on ready-made label sheets?",
            answer:
              "Yes, on common A4 and Letter layouts from 2 to 65 labels, or on plain paper to cut. Print at a scale of 100% and try plain paper first.",
          },
        ],
      },
    ],
  },
  {
    slug: "petroleum",
    title: "Free oil and gas calculators and field tools",
    name: "Oil and gas tools",
    shortName: "Oil and gas",
    description:
      "Tools for oil and gas officers, field staff and contractors: chainage to GPS, coordinates, KML and Excel, plot areas and site photos. Nothing is uploaded.",
    intro: [
      "An alarm names a chainage, a report comes in UTM, a contractor sends a KMZ and the office wants Excel. These tools settle such jobs in a minute, for officers and staff of oil and gas companies and for the people who work with them.",
      "No tool asks for the name of a person, a pipeline, a site or a vendor. Everything is worked out on your device, and a point goes to a map service only if you press the link to it.",
    ],
    icon: Fuel,
    tone: "amber",
    faq: [
      {
        question: "Are my locations and files uploaded?",
        answer:
          "No. Files are read and sums are done in your browser. The pages show drawings without a street map, because loading a map would tell its server where the place is.",
      },
      {
        question: "Can I use these tools with restricted data?",
        answer:
          "Follow the rules of your organisation. The tools need only a few figures or markers and never a full route or the name of a site, but restricted files belong on approved computers and programs.",
      },
      {
        question: "Do the results replace the company's own systems?",
        answer:
          "No. They are for quick answers and for checking a figure by hand. Records, approvals and custody figures come from your company's systems, standards and certified instruments.",
      },
      {
        question: "Do they work outside India?",
        answer:
          "Yes. Positions, files and distances work everywhere. Where a tool follows the rules or units of one country, its page says so.",
      },
    ],
    groups: [
      {
        slug: "field-locations",
        name: "Field locations",
        title: "Free tools for chainage, coordinates and KML",
        description:
          "Convert chainage to GPS, change coordinates between DMS, decimal and UTM, turn KMZ into Excel, measure plots and map site photos.",
        intro: [
          "Offices think in chainage and sheets, phones in latitude and longitude, and Google Earth in KML. These tools translate between them, for a single point or a whole list.",
          "They use WGS 84, the system of GPS, and show the result as a plain drawing so that a slip is easy to see.",
        ],
        faq: [
          {
            question: "Which tool finds a km point on the map?",
            answer:
              "The chainage calculator. Give it the nearest known marker on each side, and it finds the position in between, along with how far the line may bend away.",
          },
          {
            question: "How exact are positions from a phone?",
            answer:
              "About 5 m in the open, and worse near buildings and under trees. That is enough to find a place, but not to mark a boundary or to decide where to dig.",
          },
          {
            question: "Can I work without internet in the field?",
            answer:
              "Yes, once the page has loaded. Open the tool before you leave and keep the tab open. Only the link to Google Maps needs a connection.",
          },
        ],
      },
      {
        slug: "pipelines",
        name: "Pipelines",
        title: "Free pipeline calculators for engineers",
        description:
          "Pipeline calculators for operations, testing and stores: pig arrival, line fill, allowed pressure, hydrotest correction, and weight and buoyancy of pipe.",
        intro: [
          "Someone has to be at the valve when the pig comes, sign a pressure test or order the trucks. These calculators give the figure and the steps behind it, so that it can go into the record.",
          "They work in bar, kg/cm² or US units, and the figures you have typed are converted when you switch. They are for checking and don't replace the design or the engineer who approves it.",
        ],
        faq: [
          {
            question: "Which standards do the pipeline calculators follow?",
            answer:
              "The usual formulas of ASME B31.4 and B31.8, with limits from India's PNGRB and the American 49 CFR. Each page names what it uses and when we read it.",
          },
          {
            question: "Is the pressure by gauge or absolute?",
            answer:
              "All fields take gauge pressure, as you read it on site. Where a formula needs absolute pressure, the page adds the air pressure at sea level.",
          },
          {
            question: "Do I need the name or route of the pipeline?",
            answer:
              "No. Size, wall, length and a few readings are enough. None of these pages asks for a name, and nothing you type is sent anywhere.",
          },
        ],
      },
      {
        slug: "integrity-and-land",
        name: "Integrity and land",
        title: "Free pipeline integrity and ROU tools",
        description:
          "Check a cathodic protection survey, work out what a corroded pipe still carries by B31G, and estimate compensation for land under the right of user.",
        intro: [
          "Keeping a pipeline sound means many small checks: potentials at the test posts, metal loss in an open pit, and a fair sum for the people whose land the line crosses. These tools do the figures and show how they were reached.",
          "They ask for no name of a line, a place or an owner. Leave such names out of files and figures that you paste.",
        ],
        faq: [
          {
            question: "Can I put the results into an official report?",
            answer:
              "You can attach them as a working. The limits of your own specification come first, and the engineer or authority in charge decides. Each page says where its method comes from.",
          },
          {
            question: "What does Beta mean here?",
            answer:
              "The sums are tested, but no specialist from the field has reviewed the page yet. Compare the result with your usual method before you rely on it, and tell us if they differ.",
          },
          {
            question: "Are survey files uploaded?",
            answer:
              "No. Excel and CSV files are opened by your browser on your own device. Follow the rules of your organisation about where such files may be opened.",
          },
        ],
      },
      {
        slug: "wells",
        name: "Wells",
        title: "Free drilling and production calculators",
        description:
          "Calculators for wells: mud pressure and weight, annular volume with strokes and bottoms-up time, and decline curves with a forecast from Excel.",
        intro: [
          "For the rig, the mud lab and the production office. Work out what the mud holds back, when cuttings from the bit reach the shaker, and how long a well will go on producing.",
          "Depths and volumes are in metres and m³ or in feet and barrels. Pages on pressure are for planning and learning and never replace a well control sheet.",
        ],
        faq: [
          {
            question: "Can I mix metres with inches?",
            answer:
              "Yes. Hole and pipe diameters are taken in inches, as on nearly every rig, while depths and volumes follow the units you choose.",
          },
          {
            question: "Is there a tool for killing a well?",
            answer:
              "No, on purpose. A mistake there can cost lives. Use the approved kill sheet of your company and people who are certified for well control.",
          },
          {
            question: "Do I have to name the well or field?",
            answer:
              "No. None of these pages asks for it. Depths, diameters and rates are enough, and they stay in your browser.",
          },
        ],
      },
      {
        slug: "fuel-stock",
        name: "Fuel stock and pumps",
        title: "Free fuel stock and petrol pump calculators",
        description:
          "Tank dip to KL at 15°C and tonnes, fuel density at 15°C, barrels to tonnes, tank lorry shortage, dip charts, and petrol pump stock and shift sheets.",
        intro: [
          "For the depot, the forecourt and the diesel tank behind the factory. Turn a dip into litres and tonnes, correct a density reading to 15°C, find out if a lorry really came short, and close a shift before the next one starts.",
          "Fuel grows and shrinks with the temperature, and most quarrels about litres begin there. Where it matters, these pages bring both sides to 15°C and show each step.",
        ],
        faq: [
          {
            question: "Which tables do these pages use for temperature?",
            answer:
              "The equations of 1980 behind ASTM tables 53 and 54, for refined products and for crude oil. The dealer guidelines in India name table 53B for the density check.",
          },
          {
            question: "Do the pages work outside India?",
            answer:
              "Dips, tonnes, barrels and lorry checks work anywhere. The stock variation page uses the limits of India's public sector oil companies, and the shift page writes amounts in rupees.",
          },
          {
            question: "Can I use the results for billing or tax?",
            answer:
              "Use them to check a figure. Billing and tax need certified charts, stamped measures and the tables named in your contract or by the authority.",
          },
        ],
      },
      {
        slug: "gas-and-safety",
        name: "Gas and safety",
        title: "Free gas, LPG and safety calculators",
        description:
          "Natural gas units and bills, fuel cost by useful heat, LPG tank stock, PESO licence limits for stored fuel, and incident rates such as LTIFR and TRIR.",
        intro: [
          "For the officer who sells gas to a factory, the plant that stores fuel, and the person who has to send the HSE report by the first of the month.",
          "Prices, taxes and contract terms are always yours to fill in. Where a rule sets a limit, the page names the rule and the date on which it was read.",
        ],
        faq: [
          {
            question: "Are gas and fuel prices kept up to date here?",
            answer:
              "No price is fetched from the internet. The prices in the fields are examples. Type in the ones from your own bill, quote or contract.",
          },
          {
            question: "Which of these pages apply only to India?",
            answer:
              "The licence check follows India's Petroleum Rules. The others work anywhere, although gas bills and fuel costs are written in rupees. Incident rates can follow IS 3786, IOGP or US OSHA.",
          },
          {
            question: "Can I send a result to an authority?",
            answer:
              "Use the pages to prepare and to check. A licence application, a statutory accident report or a tank inspection needs the official form and a responsible person.",
          },
        ],
      },
      {
        slug: "contracts-and-pay",
        name: "Contracts and pay",
        title: "Contract, tender and PSU pay calculators",
        description:
          "Contractor bills with GST, TDS and retention, damages for delay, L1 ranking with MSE preference, and PSU salary with IDA, perks and arrears.",
        intro: [
          "Half of an officer's day has nothing to do with oil or gas: a bill to pass, a delayed contract, a tender to compare. And once a quarter, everybody asks about the new IDA.",
          "No page asks for the name of a firm, a tender or a person. Bidders are called A, B and C, and pay is only a figure that stays in your browser. Leave encashment and gratuity are among the salary calculators.",
        ],
        faq: [
          {
            question: "Which country's rules do these pages follow?",
            answer:
              "India's, as read on the date shown on each page. The sheet for damages works for any contract that charges a percentage for each week of delay.",
          },
          {
            question: "My company's manual differs. What now?",
            answer:
              "Your manual and the signed contract come first. Rates, caps, retention and limits are fields, so you can enter the ones that apply to you.",
          },
          {
            question: "Will the rates be kept current?",
            answer:
              "Taxes, cess and IDA are read again on a fixed schedule. IDA changes every quarter, and its order often comes weeks late, so compare the rate with the latest one.",
          },
        ],
      },
    ],
  },
  {
    slug: "time",
    title: "Free date and time tools",
    name: "Date and time tools",
    shortName: "Date & time",
    description:
      "Free date and time tools: count days and working days, convert time zones, plan meetings, and run timers. Instant results in your browser.",
    intro: [
      "Find the days between two dates, count working days, add hours and minutes, convert time zones, plan a meeting across countries, or start a timer for a class or a study session.",
      "Every calculation uses your device's clock and runs locally, so results are instant and nothing is sent anywhere.",
    ],
    icon: Clock,
    tone: "lime",
    faq: [
      {
        question: "Which time zone do the tools use?",
        answer:
          "By default, the one your device is set to. Time zone tools use the time zone database built into your browser, which includes daylight saving rules.",
      },
      {
        question: "Do the timers ring if I switch to another tab?",
        answer:
          "Yes, as long as the tab stays open and your device stays awake. The alarm is booked with your browser's sound system when you start, so it isn't late in a background tab.",
      },
      {
        question: "Are my dates and times sent to a server?",
        answer:
          "No. Every calculation runs in your browser, using your device's clock and time zone settings.",
      },
      {
        question: "What is a Unix timestamp?",
        answer:
          "The number of seconds since 00:00:00 UTC on 1 January 1970. Many systems and APIs store time this way, and the timestamp tools convert it to and from readable dates.",
      },
    ],
    groups: [
      {
        slug: "dates",
        name: "Date calculators",
        title: "Date calculators",
        description:
          "Count the days between dates, add hours and minutes, and find working days and week numbers. Free date calculators that run in your browser.",
        intro: [
          "Plan deadlines, notice periods and schedules by counting days, weeks and working days between any two dates. To add up hours worked, use the Timesheet Calculator in the pay and leave calculators.",
        ],
      },
      {
        slug: "time-zones",
        name: "Time zones",
        title: "Time zone converters",
        description:
          "Convert times between time zones, plan meetings across cities and see the time around the world. Free tools that run in your browser.",
        intro: [
          "Find the right time for a call across continents, and see what time it is anywhere, with daylight saving handled for you.",
        ],
      },
      {
        slug: "timestamps",
        name: "Timestamps",
        title: "Unix timestamp and date format tools",
        description:
          "Convert Unix timestamps to readable dates and back, and format dates in ISO 8601 and other formats. Free developer-friendly time tools.",
        intro: [
          "Turn epoch seconds and milliseconds into human-readable dates, and produce correctly formatted date strings for code and data.",
        ],
      },
      {
        slug: "timers",
        name: "Timers",
        title: "Online timers and countdowns",
        description:
          "Countdown timer, stopwatch, Pomodoro timer and event countdown that run in your browser tab. Free, simple and with no sign-up.",
        intro: [
          "Keep time for focus sessions, classes and presentations with simple timers that work in any browser.",
        ],
      },
    ],
  },
  {
    slug: "security",
    title: "Free security and privacy tools",
    name: "Security and privacy tools",
    shortName: "Security",
    description:
      "Free security tools to make strong passwords and passphrases, encrypt files, clean photos and check suspicious links. Nothing you enter is sent.",
    intro: [
      "Make a strong password, a passphrase you can remember or a PIN nobody guesses. Check how long a password would last, and find the ones you have used twice. Lock messages and files before you send them, take the location out of your photos, and look into a link, email or file that seems wrong.",
      "Secrets shouldn't travel to a website to be made or checked. Here your own browser does the work, and nothing is transmitted, logged or stored. Most tools keep working when you go offline.",
    ],
    icon: ShieldCheck,
    tone: "violet",
    faq: [
      {
        question: "Does ToolRoom see the passwords or files I use?",
        answer:
          "No. Nothing you enter or open is sent to a server, logged or stored. You can check this in your browser's Network tab while you use a tool.",
      },
      {
        question: "How are passwords and hashes generated?",
        answer:
          "Passwords come from the secure random numbers of your browser's Web Crypto API. Hashes are worked out by an open-source library that is part of the page. Everything happens on your device.",
      },
      {
        question: "What is the difference between hashing and encryption?",
        answer:
          "Hashing turns data into a fixed-length fingerprint that cannot be reversed, which is useful for checking files. Encryption scrambles data so that it can be read again with the right key.",
      },
    ],
    groups: [
      {
        slug: "passwords",
        name: "Passwords and 2FA",
        title: "Password generators and checkers",
        description:
          "Make strong passwords, passphrases, PINs and 2FA codes, test how long a password lasts and find reused ones. Nothing you type is sent.",
        intro: [
          "Three habits stop most break-ins: a random password, a different one for every account, and a password manager to remember them. These tools help with each step.",
          "Use the generators for new passwords, the strength checker for one you already have, and the checkup to go through everything your browser has saved. The 2FA tool shows login codes on a computer when your phone isn't at hand.",
        ],
        faq: [
          {
            question: "Which password tool should I use?",
            answer:
              "Use the password generator for websites, the passphrase generator for the few passwords you must remember, and the PIN generator for cards, phones and locks.",
          },
          {
            question: "Can I use these password tools offline?",
            answer:
              "Yes. Open the tool, wait until it has loaded, then disconnect. Passwords are made and checked by your browser, so no connection is needed after that.",
          },
          {
            question: "Are the passwords I make saved anywhere?",
            answer:
              "No. They exist only in the open tab and are gone when you close it, so save a new password in your password manager before you leave.",
          },
        ],
      },
      {
        slug: "hashing",
        name: "Hashes and checksums",
        title: "Hash generators and checksum tools",
        description:
          "Hash text and files, verify checksums, create bcrypt and Argon2 password hashes or .htpasswd files, and find out what type a hash is.",
        intro: [
          "A hash is a fingerprint of data. Use the checksum tool to confirm that a download arrived intact, and the hash generator for text and signatures. Files are read on your device and never uploaded.",
          "Passwords need a different kind of hash, one that is slow on purpose. The password hash and htpasswd tools make those, and the identifier tells you which kind you have found.",
        ],
        faq: [
          {
            question: "Which hash should I use?",
            answer:
              "SHA-256 for files and data. For passwords, use Argon2id, or bcrypt where Argon2id isn't available, because fast hashes such as SHA-256 let attackers try billions of guesses a second.",
          },
          {
            question: "Can a hash be turned back into the original text?",
            answer:
              "No. A hash holds too little information for that. Sites that claim to decrypt hashes look them up in lists of known words, which works only for common or short text.",
          },
          {
            question: "Are MD5 and SHA-1 still safe?",
            answer:
              "Only against accidental damage. Different files with the same MD5 or SHA-1 can be made on purpose, so use SHA-256 whenever somebody might want to deceive you.",
          },
        ],
      },
      {
        slug: "encryption",
        name: "Encryption",
        title: "Encryption tools for text and files",
        description:
          "Encrypt messages and files with a password, or split a secret into shares for people you trust. Everything is encrypted in your browser.",
        intro: [
          "Encryption turns a message or file into something only a password can open. Lock an ID scan before you email it, or a backup before it goes to the cloud, and it doesn't matter who else gets a copy.",
          "The text and file tools use AES-256, the same cipher that protects online banking. The secret splitter solves a different problem: what happens to your passwords if something happens to you. The classic ciphers are for puzzles and lessons only.",
        ],
        faq: [
          {
            question: "What happens if I forget the password?",
            answer:
              "The data is lost. There is no reset and no back door, because nobody else ever has the password or the file. Keep the password in a password manager.",
          },
          {
            question: "How should I send the password?",
            answer:
              "In a different way from the encrypted data. If the file goes by email, say the password in a call. Whoever breaks into the mailbox then finds only half of what they need.",
          },
          {
            question: "Is AES-256 safe?",
            answer:
              "Yes. No practical way to break it is known. The weak point is the password, because attackers can try millions of common ones. Use a long random password or a passphrase.",
          },
        ],
      },
      {
        slug: "privacy",
        name: "Privacy",
        title: "Privacy tools for photos, IDs and text",
        description:
          "Mask and watermark ID copies, remove the location from photos, and take personal details out of texts and links. Nothing is uploaded.",
        intro: [
          "Every day we hand over more than we mean to. A copy of an ID goes to a hotel, a landlord and a phone shop. A photo carries the exact place it was taken. A letter pasted into an AI chat has names and account numbers in it.",
          "These tools take out what the other side doesn't need, before you send it. Mask and watermark an ID, clean photos, or replace the names in a text. To cover a face or a number in any other picture, use Blur Image in the image tools. All of it happens on your device, so private things don't have to visit a website to be made safe.",
        ],
        faq: [
          {
            question: "Do photos really contain my location?",
            answer:
              "Often, yes. Phones store the GPS position in every photo when the camera app is allowed to use the location. Anyone who gets the original file can read it.",
          },
          {
            question: "Do messaging apps remove hidden data?",
            answer:
              "Some do when you send a picture as a photo, and most don't when you send it as a file or by email. Since this can change with any update, clean the photo yourself when it matters.",
          },
          {
            question: "How do I share a copy of my ID more safely?",
            answer:
              "Cover the numbers the other side doesn't need, write across the copy whom it is for and the date, and send that file only. For Aadhaar, a masked copy that shows the last 4 digits is often enough.",
          },
          {
            question: "Is blurring enough to hide something?",
            answer:
              "Not for text and numbers. Blurred and pixelated text has been recovered by researchers. A solid box leaves nothing to recover, as long as the picture is saved as a new file.",
          },
        ],
      },
      {
        slug: "safety-checks",
        name: "Safety checks",
        title: "Scam and safety checks",
        description:
          "Look into a suspicious link, email or file before you open it, and see what your browser tells every website. Nothing is uploaded or opened.",
        intro: [
          "Most scams start with something small: a link to update your KYC, an email from the bank, a wedding invitation that is really an app. Each of them carries signs that give it away, if you know where to look.",
          "These tools look there for you and explain in plain words what they find. They never open the link or run the file. They also never tell you that something is safe, because no tool can know that. If a message puts you under pressure, call the company on a number you already have.",
        ],
        faq: [
          {
            question: "Can these tools tell me that something is safe?",
            answer:
              "No, and you should be careful with any tool that does. They list warning signs. When none are found, it only means that this kind of check found nothing.",
          },
          {
            question: "Is what I check sent to a scanner?",
            answer:
              "No. Links, emails and files are examined by your browser on your device. That keeps them private, but it also means that no list of known scam sites or viruses is asked.",
          },
          {
            question: "I have already lost money. What should I do?",
            answer:
              "In India, tell your bank at once, then call 1930 or report it at cybercrime.gov.in. Suspicious calls and messages that did no damage can be reported through Chakshu on sancharsaathi.gov.in.",
          },
        ],
      },
    ],
  },
  {
    slug: "business",
    title: "Free business tools",
    name: "Business tools",
    shortName: "Business",
    description:
      "Free business tools for invoices, GST and VAT, shipping, margins and cash planning. For freelancers and small businesses, private in your browser.",
    intro: [
      "Price a product, check a GST amount, raise an invoice or find out how long your cash will last. These are the sums and documents that come up every week when you run a shop, an agency or a one-person business.",
      "Each calculator shows its working, so you can check the method and explain the number to a client or your accountant. Your figures stay in your browser, which means you can use real prices and real customer details.",
      "Many of them follow Indian rules, such as GST, TDS and UPI. Others work anywhere: invoices and estimates in any currency, customs papers, shipping costs, QR codes and barcodes. VAT, sales tax and pay in the UK, the US, Europe, Canada and Australia have tools of their own among the tools by country.",
    ],
    icon: Briefcase,
    tone: "stone",
    faq: [
      {
        question: "Are my invoices and business figures uploaded?",
        answer:
          "No. Invoices, quotes and pricing figures are created in your browser and never sent to a server. You download the result directly.",
      },
      {
        question: "Can I rely on the GST calculations for filing?",
        answer:
          "The tax tools apply the standard GST rates to help you check amounts quickly. They are not a substitute for an accountant or the official GST portal when you file.",
      },
      {
        question: "Do I need an account to create invoices?",
        answer:
          "No. There is no sign-up. Because nothing is stored on our side, keep a copy of anything you download.",
      },
    ],
    groups: [
      {
        slug: "invoicing",
        name: "Invoices and documents",
        title: "Invoice, estimate and quotation generators",
        description:
          "Make invoices in any currency, estimates, customs invoices, GST invoices, quotations, receipts and salary slips as PDF. Free, with no sign-up.",
        intro: [
          "A small business doesn't always need billing software. Sometimes you need one correct invoice this afternoon, a quotation before the customer calls someone else, or a challan before the van leaves. These tools are for that.",
          "The invoice, estimate and commercial invoice generators work in any country, with VAT, sales tax or no tax, on A4 or US Letter. The others follow Indian practice: GSTIN checks, HSN codes, CGST and SGST or IGST, lakh and crore, and UPI.",
          "They also work together. An estimate becomes an invoice, and an invoice becomes a customs invoice. In the Indian set, a quotation can become a proforma or an invoice, and an invoice can become a receipt, a packing slip, a challan or a credit note, without typing the details again.",
          "Some jobs around the business need paper too: a claim after a work trip, a salary slip, or a year of rent receipts for payroll. Those are here as well.",
          "Documents carry your name and nobody else's. There is no watermark, no account and no limit. Your customers' details stay in your browser, and nothing is saved unless you ask for it.",
        ],
        faq: [
          {
            question: "Which invoice generator should I use?",
            answer:
              "If you are registered for GST in India, use the GST invoice generator. Everywhere else, and for bills without tax, use the invoice generator. When goods cross a border by courier or freight, add a commercial invoice for customs.",
          },
          {
            question: "Are the PDFs free, and do they have a watermark?",
            answer:
              "They are free and carry no watermark or ToolRoom logo. There is no limit on how many you make and no account to create.",
          },
          {
            question: "Can I come back and edit a document later?",
            answer:
              "Yes, if you turn on Remember on this device. It keeps your details and the current draft in that browser. Past documents aren't kept, so save each PDF.",
          },
          {
            question: "Can these tools replace billing software?",
            answer:
              "For a handful of bills a month, often yes. They don't keep a ledger, track stock, file returns or create e-invoices, so a growing business will want proper software.",
          },
        ],
      },
      {
        slug: "tax",
        name: "Tax",
        title: "GST and tax calculators",
        description:
          "Work out GST, TDS and interest on late MSME payments, and check GST numbers. Free Indian business tax tools with every step shown.",
        intro: [
          "Tax sums are simple until one detail goes wrong: GST taken off a price the wrong way, TDS missed because earlier bills weren't counted, or a GSTIN with one letter mistyped. These tools deal with those details and show the working, so you can check it or pass it to your accountant.",
          "Rates come from government sources and each page says when they were last checked. The tools help you get the figures right, but they don't replace professional advice on a disputed or unusual case.",
          "These pages are for India. VAT, GST and sales tax of other countries are among the tools by country.",
        ],
        faq: [
          {
            question: "What is the difference between GST and TDS?",
            answer:
              "GST is a tax on the sale, added to the bill and paid by the buyer through the seller. TDS is an advance on the seller's income tax, held back by the buyer and deposited in the seller's name. One bill can have both.",
          },
          {
            question: "Are the tax rates up to date?",
            answer:
              "They were last checked in December 2026 against the Act, government notifications and RBI circulars. Where a rate changes often, or your case is different, you can type in your own.",
          },
          {
            question: "Do I need to sign in or share my GST number?",
            answer:
              "No. Everything is worked out on your device. Amounts, GST numbers and vendor lists you enter are never uploaded.",
          },
        ],
      },
      {
        slug: "reconciliation",
        name: "Reconciliation",
        title: "GSTR-2B and bank reconciliation tools",
        description:
          "Match GSTR-2B with your purchase register and your bank statement with your books. Finds what is missing and why. Private, from Excel or CSV.",
        intro: [
          "Comparing two long lists is slow work, and a lookup in Excel misses everything that is written a little differently. These tools pair the entries, give a reason for each pair and leave you with the few that need a person.",
          "Your files are read in the browser and never uploaded, so you can use the real ones.",
        ],
        faq: [
          {
            question: "Which files can I use?",
            answer:
              "Excel and CSV files from any software, as long as they have headings. You can also paste rows from a spreadsheet. If a column isn't recognised, you pick it from a list.",
          },
          {
            question: "Are the matches always right?",
            answer:
              "Pairs with the same number and amount are safe in practice. Everything less certain is listed apart, with the reason, so that you can look at it before you accept it.",
          },
          {
            question: "Do these tools change my books or file anything?",
            answer:
              "No. They only read the two files and list the differences, which you can save as CSV. Corrections in your accounting software and returns on the GST portal stay with you.",
          },
        ],
      },
      {
        slug: "pricing",
        name: "Pricing and margins",
        title: "Pricing, margin and markup calculators",
        description:
          "Work out margin, break-even, discounts, marketplace profit, commission and freelance rates in rupees. Free pricing calculators with the working shown.",
        intro: [
          "Most pricing mistakes come from mixing up margin and markup, forgetting the GST inside a selling price, or not knowing how many sales it takes to cover the rent. These calculators deal with each of those directly.",
          "Then come the questions each trade has to answer. Online sellers need the profit left after fees and returns. Shops need to know what a festival offer really costs. Freelancers need a rate that pays for their holidays too.",
          "Enter your own costs in rupees and see the profit, the percentage and the steps in between.",
        ],
        faq: [
          {
            question: "Should I use margin or markup to set prices?",
            answer:
              "Either works if you are consistent. Markup is quicker at the counter because you add it to the cost. Margin is better for planning, because it tells you how much of each rupee of sales you keep.",
          },
          {
            question: "Should I include GST when I work out profit?",
            answer:
              "No. GST you collect belongs to the government, so take it out of the selling price first. If you claim input tax credit, take GST out of your cost as well.",
          },
          {
            question: "What is a good profit margin for a small business?",
            answer:
              "It depends on the trade. Grocery shops live on thin margins and fast turnover, while services and handmade goods need much higher ones. Compare with others in your line of work, and make sure your margin covers rent, salaries and other fixed costs.",
          },
        ],
      },
      {
        slug: "planning",
        name: "Planning and growth",
        title: "Cash flow, stock and marketing calculators",
        description:
          "Work out cash runway, when to reorder stock, what your ads cost and what a customer is worth. Free planning calculators for small businesses.",
        intro: [
          "Answer the questions that decide whether a business grows or stalls: how many months the bank balance will last, when to place the next stock order, and whether the money spent on ads is coming back.",
          "None of them needs an accounting system. A bank balance, last month's sales and an honest guess are enough to start, and you can change one figure at a time to see what matters most.",
        ],
        faq: [
          {
            question: "Which figure should a small business watch first?",
            answer:
              "Cash. A business can survive a poor month of sales, but not an empty bank account. Check your runway every month, and look at stock and marketing once you know you have time.",
          },
          {
            question: "How accurate are these estimates?",
            answer:
              "The sums are exact, but the answer is only as good as the figures you type. Use real numbers from the last three months where you can, and try a worse case as well as the likely one.",
          },
          {
            question: "Are my business figures stored?",
            answer:
              "No. These calculators work in your browser and keep nothing. Reload the page and the example figures come back.",
          },
        ],
      },
      {
        slug: "shipping",
        name: "Shipping and importing",
        title: "Shipping weight, CBM and import cost",
        description:
          "Work out dimensional weight, cubic meters, container loads and the landed cost of imports. Free shipping calculators with the working shown.",
        intro: [
          "Freight has its own arithmetic. A light box is charged as a heavy one, a container fills up before it reaches its limit, and goods that cost $8 abroad stand in your warehouse at more than $10. These calculators show where each of those numbers comes from.",
          "Start with the size of your cartons. The weight tool tells you what a courier will charge for, and the CBM tool shows how much of a pallet or container you need. With the freight price in hand, the landed cost tool adds duty and tax and gives you the cost of one piece.",
        ],
        faq: [
          {
            question: "Do these tools show live shipping prices?",
            answer:
              "No. Prices depend on your contract, the route and the week. The tools give you the weight, volume or value that a carrier or customs office will use, so that you can ask for the right quote.",
          },
          {
            question: "Where do the rules come from?",
            answer:
              "From the carriers and customs offices themselves, such as the USPS Domestic Mail Manual, GOV.UK and US customs law. They were checked in December 2026, and each page says what it uses.",
          },
          {
            question: "Can I use inches as well as centimeters?",
            answer:
              "Yes, in both the weight and the volume tool. They start with the units that are common where you are, and you can switch at any time.",
          },
        ],
      },
      {
        slug: "qr-and-barcodes",
        name: "QR codes and barcodes",
        title: "QR code and barcode generators",
        description:
          "Make QR codes for links, Wi-Fi, contacts, UPI payments and Google reviews, print product barcodes and read any QR code. Free, and they never expire.",
        intro: [
          "A code saves people typing: the menu on the table, the Wi-Fi in the waiting room, the UPI ID at the counter, the price label on the shelf. These tools make each of them, ready for a screen or for print.",
          "Every code holds its content itself. No service sits in between that could count scans, show ads or switch the code off after a trial, so a card printed today still works in years.",
          "The scanner goes the other way. It reads a code from your camera or a screenshot and shows where it leads before you open anything.",
        ],
        faq: [
          {
            question: "Should I use a QR code or a barcode?",
            answer:
              "A QR code for people with a phone, because it can hold a link, a contact or a payment. A barcode for products and stock, because tills and warehouse scanners read it and it only needs to hold a number.",
          },
          {
            question: "Do the codes expire?",
            answer:
              "No. The content is written into the pattern itself. A code stops being useful only if the page, number or account it leads to goes away.",
          },
          {
            question: "How large should I print a QR code?",
            answer:
              "About a tenth of the distance it is scanned from: 3 cm on a table card, 20 cm on a wall two metres away. Keep the empty margin around it, and try it with your own phone before you print many.",
          },
          {
            question: "Can I change a code after printing it?",
            answer:
              "No, the pattern is fixed. If the address may change one day, make the code for a page on your own site, and change what that page shows.",
          },
        ],
      },
    ],
  },
  {
    slug: "country-tools",
    title: "Free tools by country and region",
    name: "Tools by country",
    shortName: "By country",
    description:
      "Tools that follow the rules of one country or region, such as US paychecks, UK stamp duty, European VAT, Canadian mortgages and UAE gratuity. Free and private.",
    intro: [
      "Some questions only have an answer once you say where you are. How much VAT goes on this invoice? Is that bank number complete? How many days may I still spend in Spain? Each tool here follows the rules of one place and names them.",
      "They help people who live there as much as people who work with it from abroad, such as a freelancer with a client in Munich. Rates and limits come from official sources wherever we could read them, and each page says when they were checked.",
    ],
    icon: Globe2,
    tone: "emerald",
    faq: [
      {
        question: "Which countries are covered?",
        answer:
          "The United States, the United Kingdom, the European Union and the Schengen area, Canada, Australia and the United Arab Emirates. Tools for India are among the business tools and the calculators.",
      },
      {
        question: "Are the results official?",
        answer:
          "No. They are a careful estimate or a check of the format. For a tax return, a border crossing or a large payment, confirm with the authority or the bank. Each page links or names the right one.",
      },
      {
        question: "What is the difference between VAT, GST and sales tax?",
        answer:
          "VAT and GST are the same idea: businesses charge tax at each step and claim back what they paid. A plain sales tax, like PST in some Canadian provinces, is charged once on the final sale and can't be claimed back.",
      },
      {
        question:
          "Do I charge foreign tax when I invoice a client abroad from India?",
        answer:
          "Usually not on services to a business client. You follow Indian export rules, and the client deals with tax at their end. Selling goods or digital products to consumers abroad can be different, so check that country's rules.",
      },
      {
        question: "Is what I type sent anywhere?",
        answer:
          "No. Bank numbers, invoices and travel dates are handled in your browser. That is also why these tools can't look anything up in an official register.",
      },
    ],
    groups: [
      {
        slug: "united-states",
        name: "United States",
        title: "US calculators: paycheck, mortgage, tax",
        description:
          "Work out US take-home pay, self-employment tax, a full mortgage payment, sales tax in any state, 401(k) growth and mileage claims. Free and private.",
        intro: [
          "Money in the US comes with lines that surprise you. A salary shrinks on payday, a mortgage grows by tax and insurance, and the price on the shelf isn't the price at the register. These calculators show each line, so you can see where the difference comes from.",
          "Federal figures come from the IRS and cover 2026 and 2027. State rules differ too much to copy all of them, so where they matter, you enter your own state's or city's rate and the page tells you where to find it.",
        ],
        faq: [
          {
            question: "Are the 2027 tax figures final?",
            answer:
              "Yes. The brackets, the standard deduction, the 401(k) limits and the mileage rates were published by the IRS by the end of December 2026. If Congress changes a rule during the year, the pages have to follow.",
          },
          {
            question: "Can I use these if I don't live in the US?",
            answer:
              "Yes, for example to judge a job offer from there, to price an order for an American customer, or to count your days before you become a tax resident. Tax for nonresidents follows other rules, which the pages point out.",
          },
          {
            question: "Which one is for freelancers?",
            answer:
              "The self-employment tax calculator, together with the mileage calculator. The paycheck calculator is for employees, because nobody withholds tax from freelance income.",
          },
        ],
      },
      {
        slug: "united-kingdom",
        name: "United Kingdom",
        title: "UK calculators: salary, VAT, stamp duty",
        description:
          "Work out UK take-home pay, VAT, stamp duty, holiday entitlement, redundancy pay, the cost of an employee and interest on late invoices. Free and private.",
        intro: [
          "The UK has one payroll system but not one set of rules. Income Tax differs in Scotland, the tax on buying a home differs in Scotland and Wales, and redundancy limits differ in Northern Ireland. These calculators ask where you are and use the right figures.",
          "They answer both sides of the desk: what an employee takes home, is owed and may take off, and what the same person costs the employer. Figures come from GOV.UK and the Scottish and Welsh governments, for the tax year that ends on 5 April 2027.",
          "For businesses there are also a VAT calculator and one for the interest and fixed sum you can claim when a customer pays late.",
        ],
        faq: [
          {
            question: "Which tax year do these cover?",
            answer:
              "The year from 6 April 2026 to 5 April 2027. The redundancy calculator also has the limits of the year before, because the date your job ended decides which ones apply.",
          },
          {
            question: "Do they work for Scotland, Wales and Northern Ireland?",
            answer:
              "Yes. You choose the nation where it makes a difference. Holiday rules and National Insurance are the same everywhere, so those pages don't ask.",
          },
          {
            question: "Can a small business charge interest on a late invoice?",
            answer:
              "Yes, when the customer is a business. The law allows interest at 8% above the Bank of England base rate plus a fixed sum, unless your contract sets another substantial remedy. The late payment calculator works out both.",
          },
        ],
      },
      {
        slug: "europe",
        name: "Europe",
        title: "Tools for Europe: VAT, IBAN, e-invoices",
        description:
          "Open and create e-invoices, check IBANs and EU VAT numbers, work out VAT in all 27 countries and count your Schengen days. Free and private.",
        intro: [
          "Trading and travelling in Europe comes with its own paperwork. An XML file arrives where you expected a PDF, a customer asks for your VAT number, a bank refuses an IBAN with one digit missing. These tools read, check and explain those things.",
          "The VAT and bank tools cover every EU country, not only the large ones. The e-invoice tools handle the formats German companies now use with each other, and the Schengen calculator counts your 90 days the way a border guard does.",
        ],
        faq: [
          {
            question: "Which e-invoice formats can I open?",
            answer:
              "XRechnung, ZUGFeRD, Factur-X and Peppol BIS invoices, as an XML file or as a PDF with the XML inside. The viewer turns them into a normal page that you can read, print or save.",
          },
          {
            question:
              "Can these tools confirm that a VAT number is registered?",
            answer:
              "No. They check the format and the check digits, which finds typing errors. Whether a number is active is only known to VIES, the free search of the European Commission.",
          },
          {
            question: "Do the tools for the EU also work for the UK?",
            answer:
              "The IBAN validator does, and so does the Schengen calculator for British travellers. UK VAT has its own rates and rules, so use the UK VAT calculator for that.",
          },
        ],
      },
      {
        slug: "canada-australia-uae",
        name: "Canada, Australia and UAE",
        title: "Canada, Australia and UAE calculators",
        description:
          "Canadian mortgages, paycheques and sales tax, Australian take-home pay, GST and ABN checks, and end-of-service gratuity in the UAE. Free and private.",
        intro: [
          "Three countries where many people arrive for a job and have to learn the pay system fast. What does a $90,000 package mean once super is taken out? Which province leaves you with more? How much gratuity is due after six years in Dubai?",
          "These calculators answer with the current rules of each country, and say where a rule is unclear or not covered. Businesses find GST, HST, PST and QST for Canada, and GST and an ABN check for Australia. The figures come from the Canada Revenue Agency, Australian government sources and the UAE government portal.",
        ],
        faq: [
          {
            question: "Which years do these cover?",
            answer:
              "Canadian pay is for January to December 2027. Australian pay is for the tax year from 1 July 2026 to 30 June 2027. UAE gratuity follows the labour law in force since February 2022.",
          },
          {
            question: "Is Quebec included?",
            answer:
              "In the mortgage calculator, yes. The take-home pay calculator leaves Quebec out, because the province has its own income tax, pension plan and parental insurance.",
          },
          {
            question:
              "Can the ABN validator tell me if a supplier is registered?",
            answer:
              "No. It finds mistyped numbers, one at a time or in a whole list, by their check digits. Whether an ABN is active and who holds it is shown only by the official ABN Lookup of the Australian government.",
          },
        ],
      },
    ],
  },
  {
    slug: "social",
    title: "Free social media tools",
    name: "Social media tools",
    shortName: "Social",
    description:
      "Free social media tools: count characters, style text, build tracked links, size images and make thumbnails, banners and carousels. No account needed.",
    intro: [
      "Everything around a post: write it within the limits, style it, make the picture in the right size, add a link you can measure and see how it will look before you publish.",
      "The tools run in your browser with no account to connect, so drafts stay private until you choose to post them. Limits and sizes name their official source, or say that there is none.",
    ],
    icon: Megaphone,
    tone: "rose",
    faq: [
      {
        question: "Do the social media tools post to my accounts?",
        answer:
          "No. They never connect to your social accounts. They help you prepare posts, links and images, which you then publish yourself.",
      },
      {
        question: "What is a UTM link?",
        answer:
          "An ordinary link with extra tags, such as utm_source and utm_campaign, that tell analytics tools where a visit came from. A UTM builder adds the tags for you.",
      },
      {
        question: "Is my content uploaded?",
        answer:
          "No. Drafts, links and images stay in your browser while you work on them.",
      },
      {
        question: "Do these tools promise more reach?",
        answer:
          "No, and nobody honestly can. They help you avoid cut-off text, wrong sizes and broken links. What people think of a post is up to them.",
      },
    ],
    groups: [
      {
        slug: "writing",
        name: "Post writing",
        title: "Social media post writing tools",
        description:
          "Check character limits for every platform, add line breaks and format posts before publishing. Free social writing helpers in your browser.",
        intro: [
          "Draft posts that fit each platform's limits and formatting rules, and see exactly how much room you have left.",
        ],
        faq: [
          {
            question: "Why does a platform count more characters than I typed?",
            answer:
              "Each one counts in its own way. On X, a link always takes 23 characters and an emoji takes two. The counters here follow the rules of each platform.",
          },
          {
            question: "Will my line breaks and formatting survive?",
            answer:
              "The formatters write text that is ready to paste. Apps change now and then, so look at the post once more before you publish it.",
          },
          {
            question: "Are my drafts saved?",
            answer:
              "No. They stay in the open page and are gone when you close it, so copy a draft that you want to keep.",
          },
        ],
      },
      {
        slug: "fancy-text",
        name: "Fancy text",
        title: "Fancy text and font generators",
        description:
          "Write bold, italic, cursive, small, crossed-out or upside-down text to copy and paste into bios and posts, or turn fancy letters back into plain ones.",
        intro: [
          "Give a name, a heading or a price a different look in apps that have no formatting of their own. Every style is made of Unicode characters, so it stays when you paste it.",
          "Use styles for a few words only. Search and screen readers handle them badly, and the pages here say where each style falls short.",
        ],
        faq: [
          {
            question: "Are these real fonts?",
            answer:
              "No. They are other characters of Unicode that look like styled letters. That is why they keep their look when you paste them into an app.",
          },
          {
            question: "Where can I paste fancy text?",
            answer:
              "Almost anywhere that takes text: bios, posts, comments, chats and many games. Usernames and some name fields accept only plain letters.",
          },
          {
            question: "Can I get my normal text back?",
            answer:
              "Yes. The Fancy Text Remover turns styled letters back into plain ones and keeps accents, emoji and other alphabets.",
          },
        ],
      },
      {
        slug: "links",
        name: "Links and tracking",
        title: "UTM, WhatsApp, YouTube and share links",
        description:
          "Build UTM links for campaigns, WhatsApp chat links, YouTube links with a start time and share links for ten platforms. Free and made in your browser.",
        intro: [
          "Make links that do more: open a chat, start a video at the right second, fill in a post or tell your statistics where a visitor came from.",
          "Every link leads straight to its target. There is no shortener in between that could count clicks, show ads or stop working one day.",
          "To put a link on paper, turn it into a code with the QR Code Generator in the business tools.",
        ],
        faq: [
          {
            question: "Do links made here expire?",
            answer:
              "No. They are ordinary addresses that lead straight to your page, chat or video, so they work for as long as the target exists.",
          },
          {
            question: "Can I see how often a link was clicked?",
            answer:
              "Not here, since nothing sits between the link and its target. Add UTM tags to links that lead to your own site, and your statistics program shows the visits.",
          },
          {
            question: "Are my links or phone numbers stored?",
            answer:
              "No. Links are put together in your browser. What you type isn't sent to us.",
          },
        ],
      },
      {
        slug: "previews",
        name: "Previews and sizes",
        title: "Social image sizes, crops and previews",
        description:
          "Look up image sizes for each platform, make them all from one photo, check safe zones for upright video and preview shared links and thumbnails.",
        intro: [
          "See a post the way others will: cropped by the platform, covered by buttons, or as small as a stamp in a list.",
          "Sizes link to the help page they come from. Where a platform publishes none, the page says that the figure is only commonly used.",
        ],
        faq: [
          {
            question: "Where do the sizes come from?",
            answer:
              "From the help pages of the platforms wherever they name a size, with a link to each. Sizes that are only common practice are marked as such.",
          },
          {
            question: "Are my pictures and videos uploaded?",
            answer:
              "No. They are opened, measured and cropped by your browser. Drafts and unpublished videos stay on your device.",
          },
          {
            question: "Will my post look exactly like the preview?",
            answer:
              "Not to the pixel. Apps differ between phones and change often. The previews show what is cut or covered, so that you can leave enough room.",
          },
        ],
      },
      {
        slug: "images",
        name: "Social image makers",
        title: "Social image, banner and carousel makers",
        description:
          "Make posts, YouTube thumbnails, banners, quote pictures and LinkedIn carousels, split pictures into grids and plan a feed. Free, with no watermark.",
        intro: [
          "Design a post, a thumbnail or a banner, turn a text into slides or quote pictures, or put your next posts in order. The files are ready to publish.",
          "Everything is saved without a watermark. Your unpublished pictures stay on your device, since no account is connected.",
        ],
        faq: [
          {
            question: "Do the pictures get a watermark?",
            answer:
              "No. They contain only what you put on them, and you can use them privately and for business.",
          },
          {
            question: "Grid or carousel: which should I use?",
            answer:
              "A grid covers your profile page with several posts. A carousel is one post that people swipe through. The carousel is less work and doesn't shift when you post again.",
          },
          {
            question: "Is my work kept when I close the page?",
            answer:
              "No. Nothing is stored, so save your files first. The planner and the image maker ask before you leave with unsaved work.",
          },
        ],
      },
      {
        slug: "creators",
        name: "Creator tools",
        title: "Engagement calculator and giveaway picker",
        description:
          "Work out engagement rates by views, reach or followers, and draw giveaway winners from comments with rules and a code that others can check.",
        intro: [
          "Find out how your posts really do, and thank the people who follow you with a draw that is fair.",
          "You type or paste the figures and comments yourself. No account is connected, and nobody else sees them.",
        ],
        faq: [
          {
            question: "Why don't these tools load my statistics?",
            answer:
              "That would need access to your account and a server in between. Typing a few figures takes a minute and keeps your account to yourself.",
          },
          {
            question: "Which engagement rate should I report?",
            answer:
              "Use reach or views for your own posts, and followers when you compare public accounts. Name the basis beside the number, since the results differ a lot.",
          },
          {
            question: "Can people check a giveaway draw?",
            answer:
              "Yes. Each draw has a code. Anybody who enters the same code, list and rules gets the same winners.",
          },
        ],
      },
    ],
  },
  {
    slug: "seo",
    title: "Free SEO tools for your website",
    name: "Website and SEO tools",
    shortName: "SEO",
    description:
      "Free SEO tools that run in your browser: preview Google results, write schema markup, check a page, test robots.txt and make sitemaps. No sign-up.",
    intro: [
      "Small jobs decide whether a website can be found: a title that isn't cut off, a sitemap without mistakes, a robots.txt that doesn't lock Google out. These tools handle them one at a time and explain what they do, so you don't need to be a specialist.",
      "They work on what you paste or open, in your browser. That means they can also check drafts and pages behind a login, and that nobody else sees what you are working on.",
    ],
    icon: SearchCheck,
    tone: "teal",
    faq: [
      {
        question: "Why don't these tools ask for my web address?",
        answer:
          "A browser doesn't allow one site to read another, and these tools use no server. You paste the source of a page instead, which takes two shortcuts: Ctrl+U to see it and Ctrl+A to select it.",
      },
      {
        question: "Can they tell me my position on Google?",
        answer:
          "No. That needs data from Google. Search Console gives you your own positions for free, and it is more reliable than any outside estimate.",
      },
      {
        question: "Will these tools get me to the top of the results?",
        answer:
          "Nobody can promise that. They help you remove mistakes that hold a page back. The rest is content that answers a question better than others do.",
      },
      {
        question: "Where do the rules come from?",
        answer:
          "From Google's own documentation and the published standards, last read in December 2026. Where something is only an estimate, such as the width of a title, the page says so.",
      },
    ],
    groups: [
      {
        slug: "search-results",
        name: "Search results",
        title: "Google preview, schema and page checks",
        description:
          "Preview how a page looks on Google, add structured data for rich results and check titles, headings, links and alt texts. Free, in your browser.",
        intro: [
          "What people see on Google is a title, two lines of text and sometimes a price, a date or a photo. These tools help you write the first two and make the page eligible for the rest.",
          "Check a page before it goes live, or paste one that disappoints and see what is missing.",
        ],
        faq: [
          {
            question: "What should I fix first on a page?",
            answer:
              "Make sure it can be found at all: no noindex tag and no block in robots.txt. Then write a clear title and main heading. Structured data comes after that.",
          },
          {
            question: "Can I check a page that isn't published yet?",
            answer:
              "Yes. Paste its source or open the HTML file. Nothing is uploaded, so drafts and internal pages stay private.",
          },
          {
            question: "Do I need a plugin for structured data?",
            answer:
              "No. The markup is one block of text that you paste into the page. A plugin is useful when you have hundreds of products that change often.",
          },
        ],
      },
      {
        slug: "crawling-and-redirects",
        name: "Crawling and redirects",
        title: "Redirect, robots.txt and sitemap tools",
        description:
          "Match old pages with new ones, write 301 redirects, test a robots.txt and make XML sitemaps. Free tools for a site that moves or has to be found.",
        intro: [
          "Before a page can appear in search, a crawler has to find it and be allowed to read it. A sitemap helps with the first, and robots.txt decides the second.",
          "Both are small text files, and one wrong line can hide a whole site. Try your rules here before you upload them.",
          "When pages move, redirects take visitors and Google along. Pair the old addresses with the new ones, then get the rules for your server.",
        ],
        faq: [
          {
            question: "Do I need both a sitemap and a robots.txt?",
            answer:
              "Neither is required. A sitemap helps new and large sites. A robots.txt is useful when parts of the site shouldn't be crawled, and it can name the sitemap.",
          },
          {
            question: "Why is my page still on Google after I blocked it?",
            answer:
              "Blocking stops crawling, not listing. Remove the block and add a noindex tag to the page. Google has to read the page once more to see it.",
          },
          {
            question: "Can I keep AI companies from using my content?",
            answer:
              "You can ask them to stay out in robots.txt, and the large ones say that they respect it for training. It works from now on and doesn't undo what was collected before.",
          },
        ],
      },
    ],
  },
  {
    slug: "office",
    title: "Free office, resume and planning tools",
    name: "Office tools",
    shortName: "Office",
    description:
      "Free office tools: shift plans, Gantt charts, offer letters, certificates, mail merge, resumes, calendars and planners. No account; your data stays with you.",
    intro: [
      "Offices run on sheets that somebody has to make: who works on Sunday, when the project ends, what the new colleague is offered. Looking for a job or planning a school week takes paper too. These tools make it in minutes and check the parts that people get wrong by hand.",
      "Names, hours and plans are sensitive. Everything is made in your browser and nothing is sent anywhere. You decide if your work is kept on your device or saved as a file.",
    ],
    icon: Building2,
    tone: "indigo",
    faq: [
      {
        question: "Where is my work saved?",
        answer:
          "Nowhere, unless you ask for it. Tick Remember on this device to keep it in this browser, or save a file that you can open again on any computer.",
      },
      {
        question: "Can several people work on the same plan?",
        answer:
          "Not at the same time. Send the saved file to a colleague, who opens it in the same tool, changes it and sends it back.",
      },
      {
        question: "Are the charts free to use at work?",
        answer:
          "Yes, for any purpose and without a watermark or a mention of this site. There is no paid version.",
      },
      {
        question: "How do I make a PDF?",
        answer:
          "Press Print or save PDF and choose Save as PDF as the printer. The page is already turned and sized to fit one sheet.",
      },
    ],
    groups: [
      {
        slug: "planning",
        name: "Planning and teams",
        title: "Staff rota, Gantt and org chart makers",
        description:
          "Plan shifts with checks for hours and rest, turn tasks into a Gantt chart and draw an org chart from Excel. Free, private and without a watermark.",
        intro: [
          "Three charts that every growing team needs sooner or later: who works when, what happens in which order, and who reports to whom.",
          "Each one starts with an example, so you can see how it works before you type. Lists from Excel can be pasted, and the result fits on one printed page.",
        ],
        faq: [
          {
            question: "Do I need project software for this?",
            answer:
              "Not for a small team. A chart you update once a week does the job. Software pays off when many people change the plan every day.",
          },
          {
            question: "Can I use my own colors?",
            answer:
              "Each chart has eight colors that stay readable in print and in grey. The org chart can use one of them for all boxes.",
          },
          {
            question: "Do they work on a phone?",
            answer:
              "Yes, for looking and small changes. Building a large chart is easier on a computer, and a saved file moves between both.",
          },
        ],
      },
      {
        slug: "letters-and-certificates",
        name: "Letters and certificates",
        title: "Letters, certificates and mail merge",
        description:
          "Write offer, appointment and experience letters, make certificates for a whole list and fill Word templates from Excel. Free and without uploading.",
        intro: [
          "The papers an office sends out again and again: an offer to a new colleague, a letter for one who leaves, certificates after a training, the same letter to two hundred customers.",
          "The letters come with wording you can use as it stands, and you can change them in Word afterwards. Lists come straight from Excel. Names, addresses and salaries never leave your computer.",
        ],
        faq: [
          {
            question: "Are the letters legally checked?",
            answer:
              "No lawyer has checked them. They use plain, common wording, and the pages name the rules we know of. Have your adviser read the first one before you use it for many people.",
          },
          {
            question: "Can I write letters in Hindi or another language?",
            answer:
              "Mail merge and certificates work in any script. The offer and experience letters have English wording, which you can translate in the Word file.",
          },
          {
            question: "Can I add a scanned signature?",
            answer:
              "Yes, as a picture. It is only a picture though, not a digital signature that proves who signed. For that, sign the finished PDF with a certificate.",
          },
        ],
      },
      {
        slug: "career",
        name: "Resume and applications",
        title: "Resume builder and keyword checker",
        description:
          "Write a resume as PDF or Word and compare it with a job ad. No account, no watermark, no invented score, and your details never leave your browser.",
        intro: [
          "Most resume sites let you type for half an hour and ask for money at the download button. Here the file is yours at the first click, as PDF and as Word.",
          "A resume holds your phone number, your employers and your whole working life. It is written and checked on your own device, and nothing is sent to us.",
        ],
        faq: [
          {
            question: "Do I need a designer template to get noticed?",
            answer:
              "For most jobs, no. Clear headings, real numbers and one or two pages do more than colors. For design jobs, show your work in a portfolio and link to it.",
          },
          {
            question: "Should I send PDF or Word?",
            answer:
              "PDF, unless the ad asks for Word. A PDF looks the same everywhere. Agencies sometimes want Word so that they can take out your contact details.",
          },
          {
            question: "Can these tools write the text for me?",
            answer:
              "No. They ask for the right things, check dates and gaps, and show which words of the ad are missing. The facts and the wording stay yours.",
          },
        ],
      },
      {
        slug: "printables",
        name: "Calendars and printables",
        title: "Printable calendars, planners and graph paper",
        description:
          "Print calendars with Indian holidays, class timetables, planner pages and graph paper in exact sizes. Free PDF and picture files without a watermark.",
        intro: [
          "Some things work better on paper: the timetable on the classroom door, the calendar next to the phone, the plan for the week on the fridge.",
          "Every sheet is drawn in the exact size of your paper, from A5 to A3. You see it before you print, and you can save it as a PDF or a picture instead.",
        ],
        faq: [
          {
            question: "Why is my print smaller than it should be?",
            answer:
              "The print window probably says Fit to page. Set the scale to 100% and choose the same paper as on this site.",
          },
          {
            question: "Can I give the printed sheets to others or sell them?",
            answer:
              "Yes. What you make here is yours, for school, work or a shop. There is no mark or address of this site on the sheets.",
          },
          {
            question: "Can I print them at a copy shop?",
            answer:
              "Yes. Save a PDF through the print window and take it along on a USB stick or send it by email. A3 is worth it for a wall calendar.",
          },
        ],
      },
    ],
  },
  {
    slug: "device-tests",
    title: "Free keyboard, mouse, screen and sound tests",
    name: "Device tests",
    shortName: "Devices",
    description:
      "Test your keyboard, mouse, screen, speakers, microphone and typing speed in the browser. Find dead keys, dead pixels and swapped speakers.",
    intro: [
      "Something is wrong with a computer, but is it the device, the cable or the program? A few short tests answer that. They also help before you buy a used laptop, or before you send one back.",
      "There is nothing to install, and only the microphone test asks for permission. The pages see which keys, buttons and touches arrive while you test, and forget them when you close the tab.",
    ],
    icon: MonitorCheck,
    tone: "lime",
    faq: [
      {
        question: "How do I check a used laptop in five minutes?",
        answer:
          "Press every key, look at the screen on white, black and gray, listen to left and right, then say a few words into the microphone test. Do it before you pay, with the charger unplugged.",
      },
      {
        question: "Can a web page really find a hardware fault?",
        answer:
          "It can show that a key, a click or a dot doesn't work. It can't tell why. Test with a second device or cable to find out where the fault is.",
      },
      {
        question: "Do the tests work on phones and tablets?",
        answer:
          "The screen, touch, speaker and microphone tests do. The keyboard and mouse tests need a real keyboard or mouse, which you can also connect to many tablets.",
      },
      {
        question: "Is anything recorded?",
        answer:
          "Keys, clicks and results are only shown to you. The microphone test can record a few seconds so that you hear yourself, and forgets them when you leave. Nothing is sent anywhere.",
      },
    ],
    groups: [
      {
        slug: "keyboard-and-mouse",
        name: "Keyboard and mouse",
        title: "Keyboard, mouse and typing speed tests",
        description:
          "Find keys that don't work, a mouse that double clicks by itself and your real typing speed in English or Hindi. Free tests without a download.",
        intro: [
          "A key that fails now and then is worse than one that never works, because you blame yourself first. These tests show in a minute what the computer receives.",
          "When the hardware is fine, the typing test measures the rest: speed, accuracy and the letters that slow you down.",
        ],
        faq: [
          {
            question: "My keyboard types wrong characters. Is it broken?",
            answer:
              "Probably not. The language setting is the usual reason. The keyboard test shows both the place of a key and what it types, which makes the difference visible.",
          },
          {
            question: "Should I repair or replace a mouse?",
            answer:
              "A new switch costs little but has to be soldered. For a simple mouse a new one is cheaper. For an expensive one, ask about the warranty first.",
          },
          {
            question: "Which keyboard is best for typing fast?",
            answer:
              "The one you are used to. People reach high speeds on laptops and on large keyboards alike. Sitting well and regular practice matter more.",
          },
        ],
      },
      {
        slug: "screen-and-sound",
        name: "Screen and sound",
        title: "Screen, speaker and microphone tests",
        description:
          "Look for dead pixels and light patches, test a touch screen, check left and right of your speakers and hear your microphone. Free, without an app.",
        intro: [
          "Faults of a screen hide until the wrong moment, and swapped speakers can go unnoticed for years. Full pictures and clear signals bring both to light. The microphone test shows how others hear you, before the call starts.",
          "Turn the brightness up and the volume down before you start. For the black picture, a dark room helps.",
        ],
        faq: [
          {
            question: "When should I test a new monitor?",
            answer:
              "On the first day. Returning it is easiest then, and a photo of the fault settles most discussions.",
          },
          {
            question: "Can I use the tests on a television?",
            answer:
              "Yes, if it has a browser or is connected to a computer. Switch off sharpening and other picture improvements first, because they change the patterns.",
          },
          {
            question: "How do I test my camera?",
            answer:
              "Open the Webcam Recorder among the audio and video tools. It asks for permission and then shows at once whether the camera works.",
          },
        ],
      },
    ],
  },
  {
    slug: "media",
    title: "Free audio and video tools",
    name: "Audio and video tools",
    shortName: "Media",
    description:
      "Convert, trim, compress and record audio and video, make GIFs and add subtitles, all in your browser. No uploads, no watermarks and no accounts.",
    intro: [
      "A video that is too large to send, a recording that is too quiet, a clip without subtitles: small jobs that shouldn't need an editing program. Pick the tool, open the file and save the result.",
      "Your own device does the work. Large files never have to be uploaded, and private clips stay private.",
    ],
    icon: Clapperboard,
    tone: "sky",
    faq: [
      {
        question: "Are my audio and video files uploaded?",
        answer:
          "No. Files are processed in your browser on your device, so recordings and footage stay private.",
      },
      {
        question: "Why can media tools be slower than online converters?",
        answer:
          "The work happens on your device rather than on a powerful server, so long or high-resolution files take longer on older phones. In exchange, nothing is uploaded and there is no queue.",
      },
      {
        question: "Which audio and video formats are supported?",
        answer:
          "MP4, MOV, WebM and MKV videos, and MP3, M4A, WAV, FLAC and OGG audio. What is inside a file also matters: if your browser can't read it, the tool says so. AVI, WMV, FLV and WMA don't work.",
      },
      {
        question: "Which browser works best?",
        answer:
          "Current Chrome and Edge on a computer can do the most, such as writing very large results straight to your disk. Safari and Firefox lack some formats, and tools offer only what your browser can do.",
      },
    ],
    groups: [
      {
        slug: "convert",
        name: "Convert",
        title: "Audio and video converters",
        description:
          "Convert video to MP4, WebM, MOV or MKV and audio to MP3, M4A, WAV, FLAC or Opus in your browser. Several files at once, no upload and no watermark.",
        intro: [
          "For the clip that won't open on the other computer, and for the recording that has to be an MP3. Drop the files, choose a format and save them. Before the work starts, each file shows what will happen to it.",
          "A video is often only wrapped the wrong way. In that case its picture is moved into the new file as it is, which takes seconds and costs no quality.",
        ],
        faq: [
          {
            question: "Which files can I open?",
            answer:
              "MP4, MOV, WebM, MKV and TS videos, and MP3, M4A, AAC, WAV, FLAC and OGG audio. AVI, WMV, FLV and WMA are older formats that browsers can't read, so they don't work here.",
          },
          {
            question: "Does converting make a file better?",
            answer:
              "No. What was lost when a file was made small stays lost, even in a large format such as WAV. Choose a new format because something needs it, not to improve the sound or the picture.",
          },
          {
            question: "Is there a size limit?",
            answer:
              "No fixed one. Files are read in pieces. A single result above about 700 MB is mostly written straight to your disk in Chrome and Edge on a computer; elsewhere the memory of the device sets the limit.",
          },
        ],
      },
      {
        slug: "audio",
        name: "Audio",
        title: "Audio tools",
        description:
          "Trim, split, join and clean audio, change volume, speed or pitch, edit MP3 tags and make ringtones in your browser. Free, with no uploads.",
        intro: [
          "For the voice note that is too quiet, the interview beside a fan, the lecture with endless pauses and the song in the wrong key. Each tool does one job and lets you listen before you save.",
          "MP3, M4A, WAV, FLAC and OGG files open here, and videos give you their sound. Everything is worked on by your own device.",
        ],
      },
      {
        slug: "video",
        name: "Video",
        title: "Video tools",
        description:
          "Compress, trim, merge, split, crop, resize, rotate or mute videos in your browser. Free video tools with no uploads and no watermarks.",
        intro: [
          "For the small jobs that need no editing program: a clip that is too large, too long, sideways or in the wrong shape. Each tool does one thing, shows it before you save and leaves the original alone.",
          "Where possible, picture and sound are copied instead of written anew. Then the work takes seconds and costs no quality.",
        ],
        faq: [
          {
            question: "Is there a watermark?",
            answer:
              "No. The new file shows only your video, and there is no paid version without one.",
          },
          {
            question: "Why does some work take seconds and some much longer?",
            answer:
              "Cutting at key frames, muting, adding music and joining clips that are alike only copy the picture. Changing the size, the shape or the speed means unpacking and writing every frame, which depends on your device.",
          },
          {
            question: "In which order should I use several tools?",
            answer:
              "Trim first, so that less has to be worked on. Then crop, turn or change the speed, and compress last. Each step that writes the picture anew costs a little sharpness.",
          },
        ],
      },
      {
        slug: "subtitles",
        name: "Subtitles",
        title: "Subtitle tools",
        description:
          "Generate, correct, convert and sync subtitles, or burn them into a video. For SRT, VTT, ASS and more, free in your browser and without uploads.",
        intro: [
          "For videos without captions, and for captions that are two seconds late or in the wrong format. Let your browser write a first version, fix the file, change its format, or put the words into the picture for apps that show no subtitles.",
          "Subtitle files are small texts, so most steps take no time. Only listening to speech and writing into a video take longer. Video and subtitles stay on your device.",
        ],
        faq: [
          {
            question: "What is an SRT file?",
            answer:
              "A plain text with numbered entries. Each has a start, an end and the words to show in between. Nearly every player, TV and video site can read it.",
          },
          {
            question: "Should subtitles be in the picture or in a file?",
            answer:
              "A file can be switched off, corrected and translated, so it is better for films and video sites. Write them into the picture for social media and chats, where files are not supported.",
          },
          {
            question: "Why do my subtitles not fit the video?",
            answer:
              "They were usually made for another version, with a longer opening or another frame rate. The Subtitle Shifter corrects both, from a fixed delay to a slow drift.",
          },
        ],
      },
      {
        slug: "record",
        name: "Record",
        title: "Screen, webcam and voice recorders",
        description:
          "Record your screen, webcam or voice in the browser and save it as a video or audio file such as MP4 or MP3. No watermark, no app and no upload.",
        intro: [
          "For the lesson, the greeting and the idea that has to be kept at once. Press a button, allow the device and record. What you make is a file on your own computer or phone, not a link to a server.",
          "Camera, microphone and screen start only when you press the button, and nothing is recorded before that. A camera preview stays on until you turn it off or leave the page. For an important recording, run the Microphone Test among the device tests first.",
        ],
        faq: [
          {
            question: "Can anyone else see or hear my recording?",
            answer:
              "No. It is made in your browser and stays there until you download it. It is never uploaded, so nobody else can open it.",
          },
          {
            question: "Why does the browser ask for permission?",
            answer:
              "No website may use a microphone, a camera or the screen without your consent. You can take it back at any time with the icon beside the address.",
          },
          {
            question: "What happens if I close the page by accident?",
            answer:
              "During a recording the browser asks first. Finished recordings that you haven't downloaded are gone, so save them before you leave.",
          },
        ],
      },
      {
        slug: "sound",
        name: "Sound and music",
        title: "Tone, noise, metronome and tuner tools",
        description:
          "Tune an instrument, keep time with a metronome, play test tones or run white, pink and brown noise. Free sound tools that work in your browser.",
        intro: [
          "Small helpers for making music, testing speakers and shutting out a loud street. They make their sound on your device, so they start at once and need no connection after loading.",
          "Begin with a low volume, above all with headphones. Tones and noise can be stronger than they seem.",
        ],
        faq: [
          {
            question: "Why do I hear nothing?",
            answer:
              "Check the volume of the device and the switch for silent mode on an iPhone, which also mutes web pages. Then see whether the sound goes to other speakers or headphones.",
          },
          {
            question: "Why does the sound begin only when I press a button?",
            answer:
              "Browsers don't let a page make noise by itself, and that is a good rule. After your first press, everything plays without delay.",
          },
          {
            question: "Do these tools work on a phone?",
            answer:
              "Yes. Keep the page open and the screen on, because most phones stop web pages when they are locked. Noise and tones can be saved as files instead.",
          },
        ],
      },
    ],
  },
] as const satisfies readonly Category[];

type CategoryEntry = (typeof categories)[number];

export type CategorySlug = CategoryEntry["slug"];

/** The group slugs that belong to a category, e.g. GroupSlug<"text"> is "counters" | "case-and-cleanup" | … */
export type GroupSlug<C extends CategorySlug = CategorySlug> = Extract<
  CategoryEntry,
  { slug: C }
>["groups"][number]["slug"];
