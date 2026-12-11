## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code (search `node_modules/next/dist/docs/llms.txt` by topic or filename). Heed deprecation notices.

## Code style

1. **Arrow functions only.** Write `const fn = () => {}`, never `function fn() {}`. Applies to all utilities, handlers, hooks, and components.
2. **One-line JSDoc above every function.** Single sentence describing what it does, no multi-line blocks, no parameter docs unless purpose genuinely non-obvious. Example:

   ```ts
   /** Returns the percentage of value relative to total, rounded to 2 decimal places. */
   export const percentage = (value: number, total: number): number => ...
   ```

3. **`&&` over `?` ternary when one side is `null`.** Write `condition && value` rather than `condition ? value : null`. Exception: if condition can be `0`, `false`, or `''`, those short-circuit wrong; keep ternary.

## Docs lookup

- **Next.js:** read the bundled docs in `node_modules/next/dist/docs/`. They match the installed version exactly.
- **Any other library, framework, or API** (React, Tailwind, etc.): use the context7 MCP for current docs before writing code against it. Training data may be stale. If context7 is unavailable, say so and fall back to the library's official docs.
