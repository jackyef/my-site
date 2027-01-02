Put any temporary files (like screenshots) in `./tmp`.

Run `pnpm typecheck` and `pnpm lint` to verify. Do not run a production build.

Shared UI lives in `src/components/common`. The live spec is `/design`.

Before UI work, read the prose below the front matter in DESIGN.md. Check
existing variants and /design examples before adding markup. Use the same
role across light, dim and dark. Edit tokens in DESIGN.md and run
`pnpm ds:theme`. Commit the generated CSS with its source. Lint checks
for drift. Run `pnpm test:conventions` after changing shared UI.

Read the component's .meta.ts before extending it. After UI edits run
`pnpm lint` (includes design validation). Fix new findings at the source.
Keep baseline reductions with the fix.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
