# Application Learn Cybersecurity Students

[![CI](https://github.com/AdtC818/Application_learn_cybersegurity_students/actions/workflows/ci.yml/badge.svg)](https://github.com/AdtC818/Application_learn_cybersegurity_students/actions/workflows/ci.yml)

Static analysis tool that detects and pedagogically explains common security vulnerabilities in JavaScript/Node.js code, built for students and junior developers learning application security. Given a code snippet, it parses it into an AST (never executes it) and checks it against 12 vulnerability categories, returning, for each finding, a plain-language explanation of the risk and a concrete recommendation to fix it.

This is the software component of an undergraduate thesis project (Systems and Computer Engineering, UPTC), whose scope also includes a benchmark against Semgrep (precision/recall) and a perception/acceptance survey (run outside the app, e.g. with Google Forms) — not a measurement of learning outcomes.

## Vulnerability categories detected

1. SQL Injection
2. Cross-Site Scripting (XSS)
3. Hardcoded secrets/credentials
4. Weak cryptography (MD5/SHA1/DES, deprecated cipher APIs)
5. NoSQL Injection
6. Path Traversal
7. Prototype Pollution
8. CORS misconfiguration
9. Insecure session cookies
10. Server-Side Request Forgery (SSRF)
11. Dangerous functions (`eval`, `Function`, shell `exec`)
12. Sensitive data logging

## Architecture

**Monolito modular** with a **hexagonal / clean architecture** layering on the backend:

```
backend/src/
  domain/          # Entities, ports (interfaces) and the 12 detector strategies.
                    No dependency on Express, Prisma, or any framework.
  application/      # Use cases (orchestration) and the detector registry.
  infrastructure/   # Concrete adapters: Babel parser, Prisma repository, Express HTTP layer.
  config/           # Composition root (wires adapters into use cases).
```

Design patterns used, and why:

- **Strategy** — each of the 12 vulnerability checks implements `DetectorVulnerabilidad`. The use case just runs every registered strategy and merges the results; adding a 13th category never touches existing code.
- **Adapter** — `BabelParserAdapter` is the only file that imports `@babel/parser`. The rest of the system depends on the `ParserCodigo` port, so the parsing library could be swapped later without touching any detector.
- **Factory / Registry** — `RegistroDetectores` is the single place that knows about all 12 concrete detector classes.
- **Repository** — the `RepositorioAnalisis` port abstracts persistence; `PrismaRepositorioAnalisis` is the concrete Postgres-backed implementation. Tests use a simple in-memory fake instead.

**Important security note:** this tool only performs *static* analysis (AST inspection). It never executes submitted code (no `eval`, no `vm.Script`, no sandboxing) — user-submitted code is treated as untrusted input end-to-end.

## Interactive labs

Besides the analyzer, the UI has a **lab for each of the 12 categories** (`#/labs`, or the "Learn with a lab" button on any finding). Each lab follows the same four stages, so a student never has to read a paragraph to get the idea:

1. **Understand** — a three-step picture of how the flaw works, plus the vulnerable code with the dangerous lines annotated.
2. **Attack** — a live simulation: the student types input (or picks a ready-made payload), watches an animated diagram of what happens, and flips between *vulnerable* and *safe* code to compare.
3. **Fix** — vulnerable and safe code side by side, with a copy button.
4. **Prove it** — a one-question challenge. Completed labs are remembered in the browser (`localStorage`).

Everything in the labs is a **client-side simulation**: nothing the student types is ever executed. The XSS preview lives in a `sandbox=""` iframe with a restrictive CSP, the SQL/NoSQL/prototype/path/SSRF/command examples run against small models written for the lab, and the crypto lab uses the browser's WebCrypto (PBKDF2) plus a TypeScript MD5 to measure real hashing speed on the student's own machine. Animations respect `prefers-reduced-motion`, and the diagrams stay legible on a phone.

```
frontend/src/
  contenido/       # Catalog of the 12 categories and the example snippets.
  componentes/     # Shell: header, hero, editor, results, gallery, learning panel, SVG scene pieces.
  labs/            # One component + one content file per lab; labs/logica/ holds the pure logic.
  hooks/           # Hash router, progress storage, reduced-motion.
  estilos/         # CSS: base tokens, app shell, shared lab pieces, per-lab styles.
```

The vulnerable snippet of every lab is written so that the real backend analyzer flags exactly the highlighted lines, and the safe snippet produces no findings. `npm run test:frontend` checks the lab logic and the structure of every lab's content.

## Stack

- **Backend:** TypeScript, Express, `@babel/parser` + `@babel/traverse` (AST), Prisma + PostgreSQL (analysis history), Zod (request validation), Vitest (tests).
- **Frontend:** React + Vite, TypeScript, plain CSS with design tokens, self-hosted fonts (`@fontsource`), Vitest for the lab logic.
- **Deployment target (free tier):** Render/Railway (backend) + Vercel (frontend) + Neon/Supabase (Postgres) — nothing to install for the end user, everything runs in the browser.

## How to run it locally

You need:

- Node.js 26 or newer (the CI uses Node 26)
- Git
- A PostgreSQL database. A free [Neon](https://neon.tech) project works well.

Run these commands in a terminal. The `cp` commands also work in Windows PowerShell.

1. Clone the repo and install the dependencies:

   ```bash
   git clone https://github.com/AdtC818/Application_learn_cybersegurity_students.git
   cd Application_learn_cybersegurity_students
   npm install
   ```

2. Copy the example environment files:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```

3. Open `backend/.env` and set `DATABASE_URL` to your PostgreSQL connection string. In Neon, you can copy it from the project dashboard. Git ignores this file, so your password stays on your computer.

4. Generate the Prisma client and create the database tables:

   ```bash
   npm run prisma:generate --workspace=backend
   npm exec --workspace=backend -- prisma migrate deploy
   ```

5. Start the backend and the frontend, each one in its own terminal:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

   The API runs on http://localhost:3001 and the web app on http://localhost:5173.

To run the same checks as the CI:

```bash
npm run test:backend
npm run test:frontend
npm run benchmark:check --workspace=backend
```

## Measured detection quality

The repo includes a benchmark of 120 small, hand-written JavaScript cases in `backend/benchmark/`: 10 per category, 5 vulnerable and 5 safe. Each safe case looks like a vulnerable one but is fixed (a parameterized query, escaped output, an allowlist, etc.). The cases are only parsed, never run.

How a case is scored:

- A vulnerable case is a true positive (TP) if the analyzer reports its category, and a false negative (FN) if it does not.
- A safe case is a true negative (TN) if the analyzer reports nothing at all, and a false positive (FP) if it reports anything.

Results of `npm run benchmark --workspace=backend`:

| Category | TP | FN | FP | TN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| SQL Injection | 4 | 1 | 1 | 4 | 80.0% | 80.0% | 80.0% |
| XSS | 3 | 2 | 0 | 5 | 100.0% | 60.0% | 75.0% |
| Hardcoded secrets | 2 | 3 | 0 | 5 | 100.0% | 40.0% | 57.1% |
| Weak cryptography | 3 | 2 | 0 | 5 | 100.0% | 60.0% | 75.0% |
| NoSQL Injection | 1 | 4 | 0 | 5 | 100.0% | 20.0% | 33.3% |
| Path Traversal | 3 | 2 | 1 | 4 | 75.0% | 60.0% | 66.7% |
| Prototype Pollution | 0 | 5 | 1 | 4 | 0.0% | 0.0% | 0.0% |
| CORS misconfiguration | 1 | 4 | 0 | 5 | 100.0% | 20.0% | 33.3% |
| Insecure session cookies | 2 | 3 | 0 | 5 | 100.0% | 40.0% | 57.1% |
| SSRF | 3 | 2 | 1 | 4 | 75.0% | 60.0% | 66.7% |
| Dangerous functions | 2 | 3 | 0 | 5 | 100.0% | 40.0% | 57.1% |
| Sensitive data logging | 2 | 3 | 0 | 5 | 100.0% | 40.0% | 57.1% |
| Total | 26 | 34 | 4 | 56 | 86.7% | 43.3% | 57.8% |

With a 95% Wilson interval, the total precision is between 70.3% and 94.7%, and the total recall is between 31.6% and 55.9%.

In plain words: when the analyzer reports a problem, it is usually right (4 false alarms in 60 safe cases), but it misses more than half of the vulnerable cases. Each category has only 10 cases, so the numbers per category are a rough guide, not an exact score.

The CI runs `npm run benchmark:check --workspace=backend` on every pull request. It fails if, in any category, the true positives go down or the false positives go up compared with `backend/benchmark/baseline.json`. To add cases or update the baseline, see [backend/benchmark/README.md](backend/benchmark/README.md).

## Known limitations

The detectors look for direct patterns in the AST. They do not follow a value from one variable to another, so a finding is a hint, not a proof, and many real problems are not reported. This is what the benchmark shows today:

- Values that pass through a variable, a function parameter or destructuring before they reach the dangerous call are missed. This is the most common reason for a miss: 14 of the 22 cases marked as known limitations in the benchmark are like this.
- SQL Injection: a query built in a variable is missed. Any `${...}` inside a query is reported, even when the value comes from an allowlist (1 false positive).
- XSS: only `innerHTML`, `outerHTML` and `document.write` are checked. HTML sent from the server with `res.send` or `res.write` is not.
- Hardcoded secrets: only English names are recognized (`password`, `secret`, `token`, `apiKey` and similar). Names like `clave` or `pass`, secrets inside template literals or connection strings, and values shorter than 8 characters are missed.
- Weak cryptography: only `createHash`, `createCipher` and `createDecipher` are checked, so DES or ECB used with `createCipheriv` is missed.
- NoSQL Injection: only a whole `req.body`, `req.query` or `req.params` used as a filter is reported. A single field like `{ email: req.body.email }` (which accepts `{"$ne": null}`) and `$where` with user input are missed.
- Path Traversal: `path.join(__dirname, req.params.x)`, `res.sendFile` and `res.download` are not checked. A check done before the call (for example with a regex) is not seen, which gives a false positive.
- Prototype Pollution: only calls named `merge`, `extend`, `defaultsDeep` or `assign` that receive a whole request object are reported. Nested assignments (`obj[a][b] = value`), loops that walk a path and custom merge functions with other names are missed. None of the 5 vulnerable cases is detected.
- CORS misconfiguration: only `'*'` or `origin: true` written directly in the call is reported. An origin copied from `req.headers.origin`, an `origin` function that accepts everything and a weak regex are missed.
- Insecure session cookies: only an explicit `secure: false` or `httpOnly: false` is reported. Missing flags (`res.cookie('token', token)` with no options, or express-session without `secure`) and `Set-Cookie` headers written by hand are missed. Any object with `secure: false`, like a nodemailer config, is reported too.
- SSRF: any method named `get`, `post`, `put`, `delete` or `request` is checked, so `map.get(req.params.id)` gives a false positive. A URL built in a variable or inside a helper function is missed.
- Dangerous functions: `exec`, `execSync` and `spawn` are only checked when called as `child_process.exec(...)`. After `const { exec } = require('child_process')` they are missed, and `vm.runInNewContext` is not checked.
- Sensitive data logging: only the names of variables and properties passed to `console.*` or `logger.*` are checked. Template literals, `JSON.stringify(...)` and whole objects are missed.

Following values between variables, the main fix for this list, is planned for the next version.

## API

| Method | Route               | Description                                      |
|--------|---------------------|---------------------------------------------------|
| POST   | `/api/analizar`      | Analyzes a code snippet, returns the findings. Send `"guardarEnHistorial": true` to also save it. |
| GET    | `/api/historial`     | Lists recent saved analyses.                      |
| GET    | `/api/historial/:id` | Fetches one saved analysis.                       |
| GET    | `/api/salud`         | Health check. Returns `{ "estado": "ok" }`.       |

## Project status

Working end-to-end: all 12 detectors are implemented and unit-tested (80 backend tests), the Express API and the React UI are wired to each other, and the analysis history is persisted in PostgreSQL through Prisma. The UI includes the 12 interactive labs described above (91 frontend tests cover their logic and content). The page lets you save an analysis to the history (with an optional hand-typed name) and lists the saved ones; the perception survey lives outside the app, so the app contains no survey code. A benchmark of 120 cases measures the detection quality (see above), and a GitHub Actions workflow runs the tests, the builds and the benchmark check on every pull request. Still pending: deploying to the free-tier targets above and comparing against Semgrep on the same 120 cases, as described in the thesis.
