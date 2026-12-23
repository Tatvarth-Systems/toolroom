"use client";

import { useEffect, useRef, useState } from "react";

import { addTo } from "./dom";
import type { WordPages } from "./draw";

/** Look of the pages on the screen. */
const VIEW_STYLES = `
.docx-wrapper { display: flex; flex-flow: column; align-items: center; gap: 20px; padding: 4px; }
.docx-wrapper > section.docx { flex: none; box-shadow: 0 1px 6px rgb(0 0 0 / 0.3); }
`;

/** Puts copies of the pages into a shadow root, where the styles of the document reach nothing else. */
export const fillRoot = (
  host: HTMLElement,
  { styles, pages }: Pick<WordPages, "styles" | "pages">,
  extra: string,
): void => {
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = styles + extra;
  const wrapper = document.createElement("div");
  wrapper.className = "docx-wrapper";
  addTo(
    wrapper,
    pages.map((page) => page.cloneNode(true)),
  );
  root.replaceChildren(style, wrapper);
};

/** Shows the pages of a Word document, scaled to the space there is. */
export const WordPagesView = ({
  word,
  label,
}: {
  word: WordPages;
  label: string;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState(0);
  const width = Math.max(...word.sizes.map((size) => size.width), 1) + 8;

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSpace(contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    fillRoot(element, word, VIEW_STYLES);
    const root = element.shadowRoot;
    /** Follows links inside the document, which the browser can't do in a shadow root. */
    const follow = (event: Event) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (!link) return;
      event.preventDefault();
      const id = link.getAttribute("href")!.slice(1);
      root?.getElementById(id)?.scrollIntoView({ block: "center" });
    };
    root?.addEventListener("click", follow);
    return () => root?.removeEventListener("click", follow);
  }, [word]);

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="max-h-[75vh] overflow-y-auto rounded-lg border border-border bg-surface-muted p-3 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div ref={box}>
        <div
          ref={host}
          style={{ zoom: space ? Math.min(1, space / width) : 1 }}
        />
      </div>
    </div>
  );
};
