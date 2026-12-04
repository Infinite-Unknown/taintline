# Taintline

An in-browser security lab. You break a small demo app with injection, watch each character you typed cross from data into code, then apply the fix and replay the same attack.

**Competition type: Technical Competition**

![Level 1 after the attack: breach marks in the live query, the admin row returned](assets/screenshots/level1-broken-1440.png)

## Links

- Feature video: https://youtu.be/xkTnhqu8Hog
- Backup demo video (5 minutes): https://youtu.be/uK4EScsPQh4
- Slides (PDF export in [slides/Taintline.pdf](slides/Taintline.pdf)): https://docs.google.com/presentation/d/1kEhB_8aKX3sZDFt_Sm5ZxzaFOL9-VNSfBL7cZHw4Fdo/edit?usp=sharing

## Project description

Most injection tutorials give a verdict: "this query is injectable". Taintline shows the mechanism. Every character keeps its origin (the app's own text or something you typed) while the query or markup is built, tokenised and run. The screen then marks the exact characters that stopped being data and became SQL or HTML, and strikes through the app code that an injected comment switched off.

Each of the three levels follows the same loop: break it, see why, apply the fix, replay the same attack and watch it fail. The database is real SQLite compiled to WebAssembly and running in the page. The HTML level renders into a real iframe in the browser. The app is static files: no server, no account, no API key. All data in it is made up for practice.

## Setup

Needs Node.js and npm.

```bash
cd app
npm ci
```

## Usage

Start the app (port 5173), then open http://localhost:5173:

```bash
cd app
npm run dev
```

Run the tests:

```bash
cd app
npm run test:unit   # 59 unit tests (Vitest)
npm run test:e2e    # 29 end-to-end tests (Playwright, Chromium)
```

There are no environment variables to set. `.env.example` is empty on purpose.

How to play:

1. Level 1, "Log in as admin": use "Show a hint", then "Use this", then "Run attack". The trace marks the characters that became SQL, and the real database returns the admin row.
2. Press "Apply the fix". The query becomes a parameterised query, the same payload replays, and 0 rows come back.
3. Level 2, "Read the secrets table": a UNION payload in the product search leaks rows from the secrets table. Apply the fix and it returns 0 rows.
4. Level 3, "Run code in the guestbook": a comment containing an image tag with an error handler runs in the guestbook frame. Apply the fix (output escaping) and the same comment shows as plain text.
5. The Lab report lists each level as Broken and Fixed with the payload used. Progress is kept in localStorage, so a reload keeps it.

## Features

- Three levels, each with a real attack that works against the vulnerable code and fails against the fixed code: SQL login bypass, UNION data leak, HTML injection that runs script.
- Character-level trace: typed characters, characters that became code, and app code that was switched off are marked, with a text label and a count, so meaning never depends on colour alone.
- Real SQLite (sql.js, WebAssembly) answers every query in the page, including an honest login that still works after the fix.
- Level 3 renders into a real iframe, and the browser really runs the injected handler (alert was called) until the fix is applied.
- "Apply the fix" swaps the app code panel to the fixed version and replays the same payload automatically.
- Lab report with Broken and Fixed stamps and the payloads used, kept after a page reload.
- Loading, empty and database-failure states are covered by passing end-to-end tests.

## Screenshots

| | |
|---|---|
| ![Level 1 first screen](assets/screenshots/level1-firstview-1440.png) Level 1, first screen | ![Level 1 fixed](assets/screenshots/level1-fixed-1440.png) Level 1, fix applied, 0 rows |
| ![Level 2 leak](assets/screenshots/level2-broken-1440.png) Level 2, secrets leaked | ![Level 2 fixed](assets/screenshots/level2-fixed-1440.png) Level 2, fixed |
| ![Level 3 code ran](assets/screenshots/level3-broken-1440.png) Level 3, the page ran the code | ![Level 3 fixed](assets/screenshots/level3-fixed-1440.png) Level 3, shown as plain text |
| ![Lab report](assets/screenshots/report-complete-1440.png) Lab report | ![Level 1 at 390 px wide](assets/screenshots/level1-firstview-390.png) Level 1 at 390 px wide |

## Technologies

TypeScript, Vite (vanilla, no framework), sql.js (SQLite compiled to WebAssembly), Vitest with jsdom for unit tests, Playwright with Chromium for end-to-end tests, Public Sans and JetBrains Mono fonts.

## Architecture

Input flows in four steps: typed input is joined to the app's own text as tagged characters, a tokeniser splits the result the way the real engine reads it, the real engine (SQLite or the browser) runs it, and the trace view compares the tags with the tokens to mark what crossed from data into code.

```
app/
  index.html
  src/
    main.ts, app.ts          start-up and hash routing
    engine/
      taint.ts               tagged characters: buildTainted, app(), input(), plain(); shared Trace types
      sqlTokens.ts           SQL tokeniser (strings, comments, keywords, identifiers, numbers, operators, placeholders)
      sqlTrace.ts            traceSql: marks typed, breach and switched-off characters in a query
      htmlTrace.ts           HTML tokeniser, traceHtml and escapeHtml (the Level 3 fix)
    db/
      browserDb.ts           loads the sql.js WebAssembly file on demand
      demoDb.ts              opens the in-page database and runs queries (plain or with bound values)
      seed.ts                made-up demo data
    lab/
      sandboxFrame.ts        renders the guestbook into the iframe and reports alert() back by postMessage
    levels/levels.ts         the three levels: fields, vulnerable and fixed code, hints
    state/progress.ts        Broken and Fixed progress in localStorage
    ui/                      shell, level views, trace view, result view, report view
    styles/                  design tokens and CSS
  tests/
    unit/                    Vitest tests for the engine, database, levels and progress
    e2e/                     Playwright tests that type each payload and assert the outcome
assets/screenshots/          screenshots used in this README
slides/                      slide deck (HTML source and PDF)
devpost/, prototype/, presentation/, demo-video/    folders from the starter template
```

The Level 3 frame is an iframe with `sandbox="allow-scripts"`. Its replacement `alert` posts a message to the parent, which is how the page knows the injected code ran.

## Theme alignment

The event's tags are Cybersecurity, Education and Beginner Friendly. Taintline teaches beginners why string-built queries and unescaped output are dangerous, using the same fix pattern they will use in real code (bound parameters, output escaping). The targets are an in-page database and a frame inside the page, so nothing outside the page is touched.

## Team

Solo entry: Infinite. Design, code, tests, slides and videos.

## Known limits

- Three levels only. There is no free-form mode and no level editor.
- The tokenisers cover the subset the levels use (SQL: strings, comments, keywords, identifiers, numbers, operators; HTML: tags, text, comments). Level 3 covers element content only. Syntax outside that is labelled as unsupported rather than guessed.
- Stacked SQL statements do not run: the database helper prepares only the first statement.
- Level 2 lists all 12 rows in database order; only the leaked ones are marked.
- Not checked by eye: the production build via `npm run preview`, mobile layouts other than Level 1 and the Levels sheet, the loading and database-failure screens (covered by tests only), real keyboard and screen reader behaviour.
- `npm run test:e2e` needs Playwright's Chromium browser to be installed on the machine.
- All data is made up for practice and the passwords in the demo data are fake.

## Citations

- sql.js (SQLite compiled to WebAssembly), MIT licence: https://github.com/sql-js/sql.js
- Public Sans and JetBrains Mono fonts, via the `@fontsource` packages, SIL Open Font License.
- Vite, TypeScript, Vitest, jsdom and Playwright as development tools.
- Starter template: Hack University starter-hackathon-project, https://github.com/HACKUNIVERSITYWORLDWIDE/starter-hackathon-project (this repository is a fork; the starter's folder layout is kept).
- Music: an original music bed synthesised for the videos. No third-party audio.
- Datasets and third-party APIs: none. All demo data is made up.
- AI tools used: Kokoro and Claude

## Licence

MIT. See [LICENSE](LICENSE).
