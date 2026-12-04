Put any temporary files (like screenshots) in `./tmp`.

Run `pnpm typecheck` and `pnpm lint` to verify. Do not run a production build.

Ask the user to run the dev server — except in a remote cloud container
(Claude Code on the web, or any other sandboxed session that isn't the
user's own machine). There, start the dev server yourself and verify in
a browser.

Shared UI lives in `src/components/common`. The live spec is `/design`.
