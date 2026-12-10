# Code Quality Analyzer


**Live demo:** <https://abdomohamed911.github.io/code-quality-analyzer/>

[![CI](https://github.com/abdomohamed911/code-quality-analyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/abdomohamed911/code-quality-analyzer/actions/workflows/ci.yml)

A command-line tool that reads JavaScript files and scores them on four things: cyclomatic complexity, naming conventions, error handling, and JSDoc coverage. It prints a report and can fail a build when the average score is below a threshold.

It is a static, heuristic checker built on regular expressions. It does not run your code and it is not an ESLint replacement.

## Try it in the browser

https://abdomohamed911.github.io/code-quality-analyzer/

Paste JavaScript and get the score and the findings. The page runs the same analyzer code as the CLI, in the browser, and nothing you paste leaves the page.

## Usage

```bash
git clone https://github.com/abdomohamed911/code-quality-analyzer.git
cd code-quality-analyzer
npm install

# one file
node src/index.js analyze examples/bad-code.js

# a directory (walked recursively, node_modules/.git/dist/build/coverage skipped)
node src/index.js analyze src/

# JSON for another tool, with a stricter pass mark
node src/index.js analyze src/ --output json --threshold 80
```

Options for `analyze`:

| Flag | Default | Meaning |
|---|---|---|
| `-o, --output <format>` | `text` | `text`, `json` or `markdown` |
| `-t, --threshold <number>` | `70` | Pass mark for the average score |

The process exits with code 1 when the average score is below the threshold, so it can gate a CI step. Files with the extensions `.js`, `.jsx`, `.ts`, `.tsx` and `.mjs` are analyzed; anything else is skipped.

## What gets scored

| Area | Weight | What it looks for |
|---|---|---|
| Complexity | 30% | Functions with too many decision points (if, for, while, switch, ternary, `&&`/`\|\|`) or branches nested deeper than 3 levels |
| Naming | 25% | camelCase variables and functions, PascalCase classes, UPPER_SNAKE_CASE constants, names longer than 3 characters |
| Error handling | 25% | `async` functions without try/catch, empty catch blocks, unused error variables |
| Documentation | 20% | Percentage of functions with a JSDoc block, plus a bonus for a file-level comment |

Each area gets its own 0-100 score; the overall score is the weighted sum. The numbers are heuristics, not a measurement of whether the code is correct.

## Tests

```bash
npm test              # jest with coverage
npx jest tests/analyzer --verbose
```

50 tests in 4 suites cover the four analyzers. There is no network access, no database and no API key involved.

## Project layout

```
code-quality-analyzer/
  src/
    index.js                  # CLI entry point (commander)
    analyzer/
      index.js                # analyzeCode(): runs all four analyzers and weights the scores
      complexity.js
      naming.js
      errorHandling.js
      documentation.js
    utils/
      fileParser.js           # reads files, walks directories
      reportGenerator.js      # text / json / markdown output
  tests/analyzer/             # one test suite per analyzer
  site/entry.js               # browser entry: exposes analyzeCode on window
  docs/                       # the GitHub Pages site: index.html and analyzer.js (the bundled analyzer)
  before/, after/             # worked examples: a bad file and its cleaned-up version
  examples/                   # extra samples to run the CLI against
  review-notes/               # written review notes for the before/after pairs
  .github/workflows/ci.yml    # runs npm ci and npm test on Node 20
  Dockerfile                  # runs the CLI, not a server
```

## Docker

```bash
docker build -t code-quality-analyzer .
docker run --rm -v "$PWD":/work -w /work code-quality-analyzer analyze src/
```

The image's entry point is the CLI, so arguments after the image name go straight to `node src/index.js`.

## Limits

- Regex-based detection, so unusual formatting can produce false positives or misses. `acorn` is listed as a dependency for a future AST-based version; the current analyzers do not use it.
- No config file, no auto-fix, no plugin system.
- TypeScript files are read as text, not parsed as TypeScript.

## License

MIT

---

**Abdelrahman Mohamed** | [GitHub](https://github.com/abdomohamed911)