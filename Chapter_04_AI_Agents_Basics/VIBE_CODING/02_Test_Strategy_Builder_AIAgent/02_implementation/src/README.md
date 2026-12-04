# AI Test Strategy Builder

A small React app that retrieves a Jira issue, uses Groq to fill the supplied test-strategy template, and downloads and saves the result as Markdown.

## Run

```sh
cd Chapter_04_AI_Agents_Basics/VIBE_CODING/02_Test_Strategy_Builder_AIAgent/02_implementation/src
npm install
npm start
```

Open [http://localhost:4173](http://localhost:4173). The app reads `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`, `GROQ_API_KEY`, and `GROQ_MODEL` from the repository `.env`. Credentials remain on the server. Generated files are saved in `src/generated/` and downloaded by the browser.

Use **Settings** to test Jira and Groq separately. An authorized Jira issue is required to generate a strategy.

## Deploy to Vercel

Set the Vercel project root to this `src` directory. Add `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`, `GROQ_API_KEY`, and `GROQ_MODEL` as server-side environment variables for the environments you deploy, then deploy. Generated strategies are downloaded by the browser; server-side copies on Vercel are temporary.
