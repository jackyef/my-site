Put any temporary files (like screenshots) in `./tmp`.

Run `pnpm typecheck` and `pnpm lint` to verify. Do not run a production build.

Ask the user to run the dev server — except in a remote cloud container
(Claude Code on the web, or any other sandboxed session that isn't the
user's own machine). There, start the dev server yourself and verify in
a browser.

Shared UI lives in `src/components/common`. The live spec is `/design`.

Before UI work, read the prose below the front matter in DESIGN.md. Check
existing variants and /design examples before adding markup. Use the same
role across light, dim and dark. Edit tokens in DESIGN.md and run
`pnpm ds:theme`. Commit the generated CSS with its source. Lint checks
for drift. Run `pnpm test:conventions` after changing shared UI.

Read the component's .meta.ts before extending it. After UI edits run
`pnpm lint` (includes design validation). Fix new findings at the source.
Keep baseline reductions with the fix.
