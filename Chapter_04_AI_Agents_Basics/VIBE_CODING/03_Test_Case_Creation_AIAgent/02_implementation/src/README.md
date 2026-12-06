# Jira Test Case Generator

A lightweight React app that reads a Jira issue, drafts test cases using Groq, follows the supplied Markdown template, and saves the draft for human review.

## Run locally

Requirements: Node.js 18+ and npm. The app reads `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`, `GROQ_API_KEY`, and `GROQ_MODEL` from the repository root `.env`; `.env.example` contains placeholders only.

```sh
npm install
npm run build
npm start
```

Open http://localhost:4173. Enter a Jira key such as `KAN-1234`; the Markdown file is downloaded and also saved in `src/generated/`. Use **Settings** to test Jira and Groq.

## Structure and API

- `frontend/` — React UI, generator, and settings.
- `backend/server.js` — local HTTP server, Jira/Groq integrations, and secure configuration.
- `generated/` — generated Markdown drafts.
- `POST /api/test-cases` with `{ "issueKey": "KAN-1234" }`
- `POST /api/test/jira`, `POST /api/test/groq`
- `GET /api/config` — configuration status only; never returns credentials.

The test case template is loaded from `../../01_plan/test-case-template.md`. Generated documents remain drafts until reviewed and approved. Jira/Groq credentials are only used by the backend.
