# construction-safety-web

A chat page for the construction safety assistant ([construction-safety-rag](https://github.com/santinocc/construction-safety-rag)). You ask a safety question in English, Spanish or Japanese; the answer comes with the rule it is based on, and an animal avatar in a hard hat reacts to what happened: a beaver for English, an armadillo for Spanish, a tanuki for Japanese.

**Try it:** https://santinocc.github.io/construction-safety-web/ (a replay, see below)

![The chat, played through: seven moods in 20 seconds](docs/demo.gif)

This is a learning project and my first one with React and TypeScript. The point was the frontend: how the screen is split into parts, how data from a server is checked before the screen trusts it, and how the screen stays usable on a phone, with a keyboard and with a screen reader.

## Two ways to run it

- **Replay (the website).** GitHub Pages cannot run the assistant, and I did not want to host a server or keep a model key online. So the website plays back 13 recorded answers, and a banner says so. Only the suggested questions have an answer.
- **Live (on your computer).** The same screen asks the real assistant through a small web API (`csrag serve`, in the RAG repo) and you can ask anything. It needs the RAG repo running and its own free Groq key.

### A live session, with questions I typed

![Three questions typed by me, in English, Spanish and Japanese, answered by the running assistant](docs/live-session.gif)

This is the live mode, not a replay: I typed three questions that are not in the suggested list, and the running assistant answered them (the chat waits for each answer; the GIF shortens the waiting). The Spanish and Japanese answers cite the right rules. The English one does not: asked how far excavated soil must be kept from a trench edge, it cites a real section (Appendix C to Subpart P) but not the rule that answers the question, which is at least 2 feet from the edge in 1926.651(j)(2). That section is in the database, so this is a retrieval miss. The assistant's checks verify that a citation exists and was retrieved, not that it is the right one. I also asked a fourth question (whether a crew can wear sandals) but the answer did not come back before I switched language, so it is not in the GIF.

Where the 13 recordings come from (`scripts/record.mjs` makes the file; no answer is written by hand):

| Source     | Count | What                                                                                                                   |
| ---------- | ----- | ---------------------------------------------------------------------------------------------------------------------- |
| live       | 6     | Asked of the running API: one answered and one refused question in each language                                       |
| eval trace | 4     | Taken from the RAG repo's evaluation runs: the question the assistant asks back and your follow-up, and two checklists |
| simulated  | 3     | The "model is busy" reply, one per language. I never recorded a real one, so the question itself says "Simulated"      |

## What the avatar shows

The mood comes from what the assistant did (`answered`, `not_covered`, `ask_user`, `checklist`, `rate_limited`, `error`), not from the words in the answer. It is also written as text next to the picture, so nobody depends on the drawing.

| Mood      | When                                            |
| --------- | ----------------------------------------------- |
| thinking  | waiting for the answer                          |
| happy     | answered, with its source                       |
| shrugging | the question is not covered by the rules it has |
| curious   | the assistant asks you something back           |
| clipboard | a checklist                                     |
| tired     | the free model is busy                          |
| idle      | nothing asked yet                               |

Moves only play if your system does not ask for reduced motion.

## What it does not do (read this)

- **The agent only works in English.** For Spanish it translates the question, then answers, so the armadillo reads the same US rules (OSHA 29 CFR 1926). Japanese uses a small separate slice of Japan's 労働安全衛生規則 (78 articles). Because of this, in Spanish and Japanese the avatar only shows _happy_ and _shrugging_ (and _tired_ for the simulated limit). _Curious_ and _clipboard_ only happen in English.
- **The Japanese side is strict.** Asking about handrail height as `手すりの高さはどのくらい必要ですか？` is refused as "not covered"; asking in the wording of the rule (`高さ二メートル以上の作業床の端には何が必要ですか？`) is answered. I kept the refused one in the replay on purpose.
- **Citations are checked, numbers are not.** The assistant's checks make sure the rule it cites exists and was retrieved. They do not check the figures it writes. The recorded answer to "How high must the top rail of a guardrail be?" cites the right rule but says "between 38 and 45 inches", while the rule (42 inches, give or take 3) gives 39 to 45. I left it in. The same slip showed up in my first live run, so it is the model's habit, not bad luck.
- **One recording uses a test question.** The question the assistant asks back comes from an evaluation run on the RAG repo's test split. That split was read once, for the evaluation. Showing a recorded answer here is not a second evaluation, but I want it said.
- **The Spanish and Japanese text was written by Claude and no native speaker reviewed it.** That covers the screen text and the suggested questions.
- A checklist from the evaluation traces ("trench") shows real "sources not shown" problems from that run. They are shown, not hidden.

Not done: streaming answers (the page waits for the whole answer), a login, saved conversations, a server for the website, the other screens in the idea list (rule viewer, checklist builder, evaluation dashboard, a US versus Japan view), and voice or a phone app. I saw the animations only as still frames and in the GIF, not tuned by eye on many devices.

## How it is built

- `src/shared/api/`: the answer source. `AnswerSource` has two versions (live and replay) behind one interface, and everything that comes in is parsed from `unknown` into a typed value before the screen sees it. A bad recordings file fails when the app starts.
- `src/features/chat/`: the state is a reducer (pure functions, easy to test), a hook `useChat` runs it and can cancel a request, and the mood is derived from the outcome. Enter does not send while a Japanese input method is composing text.
- `src/features/avatars/`: three bodies and seven moods drawn as SVG layers, so 21 pictures come from a few parts.
- The page works at 375 px wide, has 44 px touch targets, a dark mode, `role="log"` for the messages and a status line for screen readers.
- Tests: 136 (Vitest + Testing Library), including one that fails if an animation is written outside the reduced-motion rule. CI runs lint, types, tests and build; a second workflow publishes the replay to GitHub Pages.
- The avatars have their own page: add `#/avatars` to the address.

## Run

Node: see `.nvmrc` (22.23.4), the version used here and in CI.

```sh
npm ci
npm run dev:replay    # recorded answers, no server needed: http://localhost:5173
npm run dev           # asks `csrag serve` (see the RAG repo); API_URL=... if it is not on port 8000
npm test
npm run lint
npm run build
```

Making the recordings again (needs `csrag serve` running and the RAG repo's evaluation runs next to this folder):

```sh
node scripts/record.mjs --api http://127.0.0.1:8000 --traces ../construction-safety-rag/eval/runs
```

Libraries are pinned to exact versions, and `.npmrc` keeps anything released after 2026-12-08 out (every library is at least two weeks old).

## License

MIT, see `LICENSE`.
