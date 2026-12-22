"use client";

import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Bold,
  Code,
  Download,
  Eraser,
  FolderOpen,
  Heading2,
  Italic,
  Link,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Sparkles,
  Strikethrough,
  Table,
  TextQuote,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { formatNumber, plural } from "../_kit/format";
import {
  CopyFormattedButton,
  MarkdownPreview,
  PreviewBox,
} from "../_kit/markdown-preview";
import { fileNameFor, firstHeading, htmlDocument } from "../_kit/markdown-text";
import { extractWords } from "../_kit/segment";
import { readDraft, removeDraft, writeDraft } from "./draft";
import {
  continueList,
  insertBlock,
  makeLink,
  TABLE_BLOCK,
  toggleCode,
  toggleLines,
  toggleWrap,
  type Edit,
  type Selection,
} from "./edit";

/** Loads marked and DOMPurify in the browser only, so the server bundle never carries them. */
const loadMarkdown = () =>
  import.meta.env.SSR ? null : import("../_kit/markdown");

type View = "write" | "split" | "preview";

const VIEWS = [
  { value: "write", label: "Write" },
  { value: "split", label: "Side by side" },
  { value: "preview", label: "Preview" },
] as const satisfies readonly { value: View; label: string }[];

/** Prefix for heading IDs in the preview, so they can't clash with the page around it. */
const ID_PREFIX = "md-editor-";

/** Largest file the editor opens; bigger Markdown files are rare and slow to preview as you type. */
const MAX_FILE = 5 * 1024 * 1024;

/** Words read per minute, for the reading time. */
const READING_SPEED = 220;

type Tool = {
  label: string;
  icon: ReactNode;
  shortcut?: string;
  edit: (selection: Selection) => Edit;
};

const TOOLS: readonly Tool[] = [
  {
    label: "Heading",
    icon: <Heading2 />,
    edit: (selection) => toggleLines(selection, "heading"),
  },
  {
    label: "Bold",
    icon: <Bold />,
    shortcut: "B",
    edit: (selection) => toggleWrap(selection, "**", "bold text"),
  },
  {
    label: "Italic",
    icon: <Italic />,
    shortcut: "I",
    edit: (selection) => toggleWrap(selection, "_", "italic text"),
  },
  {
    label: "Strikethrough",
    icon: <Strikethrough />,
    edit: (selection) => toggleWrap(selection, "~~", "text"),
  },
  { label: "Link", icon: <Link />, shortcut: "K", edit: makeLink },
  { label: "Code", icon: <Code />, edit: toggleCode },
  {
    label: "Quote",
    icon: <TextQuote />,
    edit: (selection) => toggleLines(selection, "quote"),
  },
  {
    label: "Bulleted list",
    icon: <List />,
    edit: (selection) => toggleLines(selection, "bullet"),
  },
  {
    label: "Numbered list",
    icon: <ListOrdered />,
    edit: (selection) => toggleLines(selection, "numbered"),
  },
  {
    label: "Task list",
    icon: <ListTodo />,
    edit: (selection) => toggleLines(selection, "task"),
  },
  {
    label: "Table",
    icon: <Table />,
    edit: (selection) => insertBlock(selection, TABLE_BLOCK, [2, 10]),
  },
  {
    label: "Horizontal line",
    icon: <Minus />,
    edit: (selection) => insertBlock(selection, "---"),
  },
];

const SHORTCUTS = new Map(
  TOOLS.filter((tool) => tool.shortcut).map((tool) => [
    tool.shortcut!.toLowerCase(),
    tool,
  ]),
);

const SAMPLE = `# Project notes

Write in **Markdown** on the left and see the result on the right. Select text and use the toolbar, or press **Ctrl+B**, **Ctrl+I** and **Ctrl+K** (**⌘** on a Mac).

## This week

- [x] Draft the README
- [ ] Review the pricing page
- [ ] Send the release notes

## Release checklist

1. Run the tests
2. Update the version number
3. Write the [changelog](https://keepachangelog.com)

| Task | Owner | Due |
| --- | --- | ---: |
| Copy review | Priya | Mon |
| Screenshots | Arjun | Wed |

> Press Enter at the end of a list item to start the next one, and Enter on an empty item to end the list.

\`\`\`bash
npm run build
\`\`\`
`;

/** Formats a reading time such as "4 min read". */
const readingTime = (words: number): string =>
  words ? `${Math.max(1, Math.round(words / READING_SPEED))} min read` : "";

/** Write Markdown with a toolbar, shortcuts, list continuation and a live preview, then export it. */
const Editor = ({ hydrated }: { hydrated: boolean }) => {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [saved] = useState(() => (hydrated ? readDraft() : undefined));
  const [text, setText] = useState(saved ?? "");
  const [keep, setKeep] = useState(saved !== undefined);
  const [saveFailed, setSaveFailed] = useState(false);
  const [view, setView] = useState<View>("split");
  const [fileError, setFileError] = useState("");
  const markdown = useDeferredValue(text);
  const lib = useBrowserModule(loadMarkdown);

  // Saves the draft a moment after typing stops, while the visitor has asked for it.
  useEffect(() => {
    if (!keep) return;
    const timer = setTimeout(() => setSaveFailed(!writeDraft(text)), 400);
    return () => clearTimeout(timer);
  }, [keep, text]);

  const rendered = useMemo(() => {
    if (!lib || !markdown.trim()) return { html: "", preview: "", words: 0 };
    const html = lib.sanitizeHtml(
      lib.renderMarkdown(markdown, { breaks: false, headingIds: true }),
    );
    return {
      html,
      preview: lib.sanitizeHtml(
        lib.renderMarkdown(markdown, {
          breaks: false,
          headingIds: true,
          idPrefix: ID_PREFIX,
        }),
      ),
      words: extractWords(lib.htmlText(html)).length,
    };
  }, [lib, markdown]);

  const title = firstHeading(markdown);
  const name = fileNameFor(title, "document");

  /** Applies an edit through the browser's own editing, so Undo still works, then selects its result. */
  const apply = (make: (selection: Selection) => Edit | null): boolean => {
    const box = area.current;
    if (!box) return false;
    const edit = make({
      text: box.value,
      start: box.selectionStart,
      end: box.selectionEnd,
    });
    if (!edit || (edit.from === edit.to && !edit.insert)) return false;
    box.focus();
    box.setSelectionRange(edit.from, edit.to);
    const done = edit.insert
      ? document.execCommand("insertText", false, edit.insert)
      : document.execCommand("delete");
    if (!done) {
      box.setRangeText(edit.insert, edit.from, edit.to);
      setText(box.value);
    }
    box.setSelectionRange(edit.selectStart, edit.selectEnd);
    return true;
  };

  /** Replaces the whole text in a way Undo can reverse, so Clear or Sample never loses work for good. */
  const replaceAll = (next: string) => {
    const changed = apply(({ text: current }) => ({
      from: 0,
      to: current.length,
      insert: next,
      selectStart: 0,
      selectEnd: 0,
    }));
    if (!changed) setText(next);
  };

  /** Handles the formatting shortcuts and list continuation on Enter. */
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      const tool = SHORTCUTS.get(event.key.toLowerCase());
      if (tool) {
        event.preventDefault();
        apply(tool.edit);
      }
      return;
    }
    if (event.key === "Enter" && !event.shiftKey && apply(continueList))
      event.preventDefault();
  };

  /** Turns saving on or off; turning it off deletes the saved draft. */
  const changeKeep = (on: boolean) => {
    setKeep(on);
    if (on) setSaveFailed(!writeDraft(text));
    else {
      removeDraft();
      setSaveFailed(false);
    }
  };

  /** Opens a Markdown or text file from the device. */
  const openFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE) {
      setFileError(`${file.name} is larger than 5 MB, too large to edit here.`);
      return;
    }
    setFileError("");
    replaceAll(await file.text());
  };

  const editor = (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="flex min-h-8 items-center text-sm font-medium text-muted"
      >
        Markdown
      </label>
      <Textarea
        id={id}
        ref={area}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={keyDown}
        placeholder="Start writing Markdown, or press Sample to see what it can do…"
        className="h-[28rem] resize-y font-mono text-[13px] leading-5 lg:h-[32rem]"
        spellCheck
      />
    </div>
  );

  const preview = (
    <PreviewBox label="Preview">
      <MarkdownPreview
        html={rendered.preview}
        idPrefix={ID_PREFIX}
        placeholder={
          lib ? "The preview appears here as you write" : "Loading the preview…"
        }
      />
    </PreviewBox>
  );

  const status = text.trim()
    ? [
        plural(rendered.words, "word"),
        `${formatNumber(text.length)} characters`,
        readingTime(rendered.words),
        keep && !saveFailed && "draft saved in this browser",
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="View"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        <Checkbox
          label="Keep draft in this browser"
          checked={keep}
          disabled={!hydrated}
          onChange={(event) => changeKeep(event.target.checked)}
        />
      </OptionBar>

      <div className="flex flex-wrap items-center gap-1">
        {view !== "preview" && (
          <div
            role="toolbar"
            aria-label="Formatting"
            className="flex flex-wrap gap-0.5"
          >
            {TOOLS.map((tool) => (
              <Button
                key={tool.label}
                variant="ghost"
                size="sm"
                aria-label={tool.label}
                title={
                  tool.shortcut
                    ? `${tool.label} (Ctrl+${tool.shortcut} or ⌘${tool.shortcut})`
                    : tool.label
                }
                onClick={() => apply(tool.edit)}
                className="px-2"
              >
                {tool.icon}
              </Button>
            ))}
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <label
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
            )}
          >
            <FolderOpen aria-hidden="true" />
            Open file
            <input
              type="file"
              accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain"
              className="sr-only"
              onChange={(event) => void openFile(event)}
            />
          </label>
          {view !== "preview" && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => replaceAll(SAMPLE)}
              >
                <Sparkles aria-hidden="true" />
                Sample
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => replaceAll("")}
                disabled={!text}
              >
                <Eraser aria-hidden="true" />
                Clear
              </Button>
            </>
          )}
        </div>
      </div>

      {view === "split" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {editor}
          {preview}
        </div>
      ) : view === "write" ? (
        editor
      ) : (
        preview
      )}

      <StatusLine
        error={
          fileError ||
          (saveFailed
            ? "The draft couldn't be saved: this browser's storage is full or blocked."
            : undefined)
        }
        success={status}
      />

      <div className="flex flex-wrap gap-2">
        <CopyButton value={text} label="Copy Markdown" variant="primary" />
        <Button
          variant="secondary"
          size="sm"
          disabled={!text}
          onClick={() => downloadText(text, `${name}.md`, "text/markdown")}
        >
          <Download aria-hidden="true" />
          Download .md
        </Button>
        <CopyButton value={rendered.html} label="Copy HTML" />
        <Button
          variant="secondary"
          size="sm"
          disabled={!rendered.html}
          onClick={() =>
            downloadText(
              htmlDocument(rendered.html, title),
              `${name}.html`,
              "text/html",
            )
          }
        >
          <Download aria-hidden="true" />
          Download .html
        </Button>
        <CopyFormattedButton html={rendered.html} plain={text} />
      </div>
    </div>
  );
};

/** The Markdown editor, started again once the page is running in the browser so a saved draft can be read. */
const MarkdownEditor = () => {
  const hydrated = useHydrated();
  return <Editor key={String(hydrated)} hydrated={hydrated} />;
};

export default MarkdownEditor;
