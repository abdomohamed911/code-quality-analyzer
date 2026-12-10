# Changelog

## Unreleased

- Added a browser page at https://abdomohamed911.github.io/code-quality-analyzer/ that runs the same analyzer code in the browser (`site/entry.js` bundled into `docs/analyzer.js`, served by GitHub Pages from `docs/`).
- Complexity now measures nesting depth as well as branch count. A function is flagged above 10 branches or deeper than 3 levels, and the score is reduced for both, so a deeply nested function no longer scores 100. Added tests for the depth counting and the scoring.

- Removed the Express app that had been copied in from task-management-api: `src/app.js`, `src/routes/`, `src/controllers/`, `src/models/`, `src/services/`, `src/middleware/`, `src/utils/ApiError.js`, `src/utils/pagination.js`, their tests and `docs/api-specification.md`. The repo is a CLI; the server code was never used by it.
- Dropped the dependencies that only the removed app needed: express, cors, express-rate-limit, helmet, uuid, supertest.
- Fixed `src/analyzer/documentation.js`, which had lost code inside two string literals and never parsed, so `node src/index.js` crashed on startup. Added `tests/analyzer/documentation.test.js`.
- Fixed `before/05-callback-hell.js`, which did not parse.
- Dockerfile now runs the CLI instead of exposing port 3000 with a `/health` check.

# 1.0.0

- Initial release
