"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ZoomIn, ZoomOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { OpenPdf } from "../_kit/types";
import type { ViewerDocument } from "../_kit/viewer";
import { GAP, layOutPages, pageAt, type StackLayout } from "./stack-layout";

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

/** Loads the viewer in the browser only. */
const loadViewer = () =>
  import.meta.env.SSR ? null : import("../_kit/viewer");

/** Picture of one page, drawn anew when its size on screen changes. */
const PageCanvas = ({
  document,
  page,
  scale,
  withStorage,
}: {
  document: ViewerDocument;
  page: number;
  scale: number;
  withStorage?: boolean;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [isDrawn, setIsDrawn] = useState(false);
  useEffect(() => {
    const control = new AbortController();
    /** Draws the page and swaps it in, so that nothing flickers. */
    const draw = async () => {
      const viewer = await loadViewer();
      if (!viewer) return;
      const proxy = await document.getPage(page + 1);
      if (control.signal.aborted) return;
      const density = Math.min(2, window.devicePixelRatio || 1);
      const picture = await viewer.drawPage(
        proxy,
        scale * density,
        control.signal,
        { withStorage },
      );
      const target = canvas.current;
      if (!target || control.signal.aborted) return;
      target.width = picture.width;
      target.height = picture.height;
      target.getContext("2d")?.drawImage(picture, 0, 0);
      picture.width = 0;
      setIsDrawn(true);
    };
    // Waits a moment, since pages fly by while scrolling and zooming.
    const timer = setTimeout(() => draw().catch(() => undefined), 60);
    return () => {
      clearTimeout(timer);
      control.abort();
    };
  }, [document, page, scale, withStorage]);
  useEffect(() => {
    const target = canvas.current;
    return () => {
      // Phones run out of canvas memory when old ones are kept.
      if (target) target.width = 0;
    };
  }, []);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`Page ${page + 1}`}
      className={cn(
        "absolute inset-0 size-full bg-white",
        !isDrawn && "animate-pulse motion-reduce:animate-none",
      )}
    />
  );
};

/** Box with a page number to go to. */
const PageBox = ({
  page,
  count,
  onGo,
}: {
  page: number;
  count: number;
  onGo: (page: number) => void;
}) => {
  const [draft, setDraft] = useState<string>();
  /** Goes to the page that was typed. */
  const go = () => {
    const number = Math.round(Number(draft));
    if (number >= 1 && number <= count) onGo(number - 1);
    setDraft(undefined);
  };
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Page</span>
      <input
        inputMode="numeric"
        value={draft ?? page + 1}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && go()}
        onBlur={() => draft !== undefined && go()}
        className="h-8 w-12 rounded-md border border-border-strong bg-surface px-2 text-center tabular-nums"
      />
      <span className="text-muted tabular-nums">of {count}</span>
    </label>
  );
};

/** Shows all pages below each other in a frame that scrolls, with something on top of each. Only pages near the visible part exist. */
export const PageStack = ({
  pdf,
  children,
  onPageChange,
  target,
  bar,
  withStorage,
}: {
  pdf: OpenPdf;
  /** What lies on a page. The scale is pixels for each point. */
  children: (page: number, scale: number) => ReactNode;
  /** Told which page is in the middle of the frame. */
  onPageChange?: (page: number) => void;
  /** Page to scroll to. A new object scrolls there again. */
  target?: { page: number };
  /** Shown next to the page number and zoom. */
  bar?: ReactNode;
  /** Leaves out form fields that are shown some other way. */
  withStorage?: boolean;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [scroll, setScroll] = useState(0);
  const [zoom, setZoom] = useState(1);
  const { sizes } = pdf;
  const layout = useMemo(
    () => layOutPages(sizes, room.width, zoom),
    [sizes, room.width, zoom],
  );
  const { tops, scale } = layout;

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setRoom({ width: element.clientWidth, height: element.clientHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  /** Scrolls to the top of a page. */
  const goTo = useCallback(
    (page: number) => frame.current?.scrollTo({ top: tops[page] - GAP }),
    [tops],
  );

  const latestGo = useRef(goTo);
  useEffect(() => {
    latestGo.current = goTo;
  }, [goTo]);
  useEffect(() => {
    if (target) latestGo.current(target.page);
  }, [target]);

  // Keeps the same spot in the middle when pages get larger or smaller.
  const before = useRef<StackLayout | undefined>(undefined);
  const first = useRef(target);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || !room.width) return;
    const old = before.current;
    before.current = layout;
    if (!old) {
      // The wish for a page may be older than the layout.
      element.scrollTop = first.current ? tops[first.current.page] - GAP : 0;
      return;
    }
    if (old.scale === scale) return;
    const growth = scale / old.scale;
    const [across, down] = [element.clientWidth / 2, element.clientHeight / 2];
    const middle = element.scrollTop + down;
    const page = pageAt(old.tops, middle);
    element.scrollTop = tops[page] + (middle - old.tops[page]) * growth - down;
    element.scrollLeft = (element.scrollLeft + across) * growth - across;
  }, [layout, scale, tops, room.width]);

  const current = pageAt(tops, scroll + room.height / 2);
  useEffect(() => onPageChange?.(current), [current, onPageChange]);

  const from = pageAt(tops, scroll - room.height * 0.5);
  const to = pageAt(tops, scroll + room.height * 1.5);
  const place = ZOOMS.indexOf(zoom);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {sizes.length > 1 && (
          <PageBox page={current} count={sizes.length} onGo={goTo} />
        )}
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Smaller"
            title="Smaller"
            disabled={place === 0}
            onClick={() => setZoom(ZOOMS[place - 1])}
          >
            <ZoomOut aria-hidden="true" />
          </Button>
          <span className="w-11 text-center text-sm tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Larger"
            title="Larger"
            disabled={place === ZOOMS.length - 1}
            onClick={() => setZoom(ZOOMS[place + 1])}
          >
            <ZoomIn aria-hidden="true" />
          </Button>
        </div>
        {bar}
      </div>
      <div
        ref={frame}
        data-testid="pages"
        onScroll={(event) => setScroll(event.currentTarget.scrollTop)}
        className="relative h-[70vh] min-h-80 overflow-auto rounded-lg border border-border bg-surface-muted"
      >
        <div
          className="relative mx-auto"
          style={{ height: layout.height, width: layout.width }}
        >
          {room.width > 0 &&
            sizes.slice(from, to + 1).map((size, index) => {
              const page = from + index;
              const width = size.width * scale;
              return (
                <div
                  key={page}
                  data-page={page + 1}
                  className="absolute shadow-md ring-1 ring-black/10"
                  style={{
                    top: tops[page],
                    left: (layout.width - width) / 2,
                    width,
                    height: size.height * scale,
                  }}
                >
                  <PageCanvas
                    document={pdf.document}
                    page={page}
                    scale={scale}
                    withStorage={withStorage}
                  />
                  {children(page, scale)}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
