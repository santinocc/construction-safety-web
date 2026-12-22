# construction-safety-web

A web app for the construction safety assistant ([construction-safety-rag](https://github.com/santinocc/construction-safety-rag)): a chat in English, Spanish and Japanese that shows answers with their sources, and an animated avatar for each language. The chat is the first feature; the app is laid out so that other screens can be added later as separate features.

This is a learning project, built with Claude Duet: Claude wrote most of the code, and I directed the work, reviewed it and made the decisions. It is my first project with React and TypeScript.

**Status:** just started. Only the tooling is in place (Vite, React, TypeScript, ESLint, Vitest, CI) and a page with a heading. There is no chat yet.

## Run

Node 22.22.2 or newer (`.nvmrc` has the version used here and in CI).

```sh
npm ci
npm run dev           # the chat on http://localhost:5173, asking `csrag serve` (see the RAG repo)
npm run dev:replay    # the same, playing back recorded answers: no server needed
npm test
npm run lint
npm run build
```

Libraries are pinned to exact versions, and `.npmrc` keeps anything released after 2026-12-08 out (every library is at least two weeks old).

## License

MIT, see `LICENSE`.
