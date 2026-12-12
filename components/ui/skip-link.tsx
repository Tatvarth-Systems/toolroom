/** Keyboard users' first stop: jumps past the header and navigation to the page content. */
export const SkipLink = ({ targetId = "main" }: { targetId?: string }) => (
  // eslint-disable-next-line no-restricted-syntax -- an in-page anchor, not navigation.
  <a
    href={`#${targetId}`}
    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
  >
    Skip to content
  </a>
);
