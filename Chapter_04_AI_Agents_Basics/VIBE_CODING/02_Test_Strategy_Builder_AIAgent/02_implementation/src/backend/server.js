import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const sourceDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = join(sourceDir, "frontend", "dist");
const generatedDir = process.env.VERCEL ? join("/tmp", "ai-test-strategy-builder") : join(sourceDir, "generated");
const templatePath = process.env.VERCEL ? join(process.cwd(), "template.md") : join(sourceDir, "template.md");
const config = loadConfig();
const port = Number(process.env.PORT || 4173);

function loadConfig() {
  let directory = sourceDir;
  let values = {};
  while (true) {
    const envPath = join(directory, ".env");
    if (existsSync(envPath)) {
      const text = readFileSync(envPath, "utf8");
      for (const line of text.split(/\r?\n/)) {
        const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)?\s*$/);
        if (!match) continue;
        let value = (match[2] || "").trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        } else {
          value = value.replace(/\s+#.*$/, "").trim();
        }
        values[match[1]] = value;
      }
      break;
    }
    const parent = dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return {
    jiraUrl: process.env.JIRA_BASE_URL || values.JIRA_BASE_URL || "",
    jiraEmail: process.env.JIRA_EMAIL || values.JIRA_EMAIL || "",
    jiraToken: process.env.JIRA_TOKEN || values.JIRA_TOKEN || "",
    groqKey: process.env.GROQ_API_KEY || values.GROQ_API_KEY || "",
    groqModel: process.env.GROQ_MODEL || values.GROQ_MODEL || "",
  };
}

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 10_000) throw Object.assign(new Error("Request is too large."), { status: 413 });
  }
  try {
    return JSON.parse(body || "{}");
  } catch {
    throw Object.assign(new Error("Invalid request body."), { status: 400 });
  }
}

async function upstream(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The integration request timed out. Please try again.");
    throw new Error("Could not reach the configured service. Check the connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
}

function jiraHeaders() {
  return {
    Authorization: `Basic ${Buffer.from(`${config.jiraEmail}:${config.jiraToken}`).toString("base64")}`,
    Accept: "application/json",
  };
}

function jiraError(status) {
  if (status === 401 || status === 403) return "Jira authentication failed. Check the configured email and API token.";
  if (status === 404) return "Jira issue was not found. Check the issue key and your access.";
  return `Jira returned an error (HTTP ${status}).`;
}

function textFromAdf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(textFromAdf).filter(Boolean).join("\n");
  if (typeof value === "object") {
    const text = value.type === "text" ? value.text || "" : "";
    const children = textFromAdf(value.content);
    return [text, children].filter(Boolean).join(value.type === "paragraph" ? "" : "\n");
  }
  return "";
}

function extractIssue(issue, acceptanceCriteriaField) {
  const fields = issue.fields || {};
  const description = textFromAdf(fields.description);
  return {
    key: issue.key,
    summary: fields.summary || "",
    description: description || "",
    issueType: fields.issuetype?.name || "",
    status: fields.status?.name || "",
    labels: fields.labels || [],
    components: (fields.components || []).map((item) => item.name),
    acceptanceCriteria: acceptanceCriteriaField ? textFromAdf(fields[acceptanceCriteriaField]) : "",
  };
}

async function getJiraIssue(key) {
  if (!config.jiraUrl || !config.jiraEmail || !config.jiraToken) {
    throw Object.assign(new Error("Jira is not configured. Add JIRA_BASE_URL, JIRA_EMAIL and JIRA_TOKEN to .env."), { status: 503 });
  }
  const url = `${config.jiraUrl.replace(/\/+$/, "")}/rest/api/3/issue/${encodeURIComponent(key)}?fields=*all`;
  const [response, fieldResponse] = await Promise.all([
    upstream(url, { headers: jiraHeaders() }),
    upstream(`${config.jiraUrl.replace(/\/+$/, "")}/rest/api/3/field`, { headers: jiraHeaders() }),
  ]);
  if (!response.ok) throw Object.assign(new Error(jiraError(response.status)), { status: response.status === 401 || response.status === 403 ? 502 : 400 });
  if (!fieldResponse.ok) throw Object.assign(new Error(`Jira field metadata request failed (HTTP ${fieldResponse.status}).`), { status: 502 });
  const definitions = await fieldResponse.json();
  const acceptanceCriteriaField = definitions.find((field) => /^customfield_/i.test(field.id) && /acceptance criteria/i.test(field.name))?.id;
  return extractIssue(await response.json(), acceptanceCriteriaField);
}

async function completeWithGroq(messages, maxTokens = 3000) {
  if (!config.groqKey || !config.groqModel) {
    throw Object.assign(new Error("Groq is not configured. Add GROQ_API_KEY and GROQ_MODEL to .env."), { status: 503 });
  }
  const response = await upstream("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.groqKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.groqModel,
      temperature: 0,
      max_tokens: maxTokens,
      ...(config.groqModel.startsWith("openai/gpt-oss-") ? { reasoning_effort: "low" } : {}),
      messages,
    }),
  });
  if (!response.ok) {
    const status = response.status;
    if (status === 401 || status === 403) throw Object.assign(new Error("Groq authentication failed. Check the configured API key."), { status: 502 });
    if (status === 429) throw Object.assign(new Error("Groq rate limit reached. Please try again shortly."), { status: 429 });
    throw Object.assign(new Error(`Groq returned an error (HTTP ${status}). Check the configured model and key.`), { status: 502 });
  }
  const result = await response.json();
  const content = result.choices?.[0]?.message?.content?.trim();
  if (!content) throw Object.assign(new Error("Groq returned an empty response. Please try again."), { status: 502 });
  return content;
}

async function handle(request, response) {
  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/api/config" && request.method === "GET") {
    return sendJson(response, 200, {
      jiraConfigured: Boolean(config.jiraUrl && config.jiraEmail && config.jiraToken),
      jiraUrl: config.jiraUrl || "",
      jiraEmailConfigured: Boolean(config.jiraEmail),
      jiraTokenConfigured: Boolean(config.jiraToken),
      groqConfigured: Boolean(config.groqKey && config.groqModel),
      groqModel: config.groqModel || "",
      vercel: Boolean(process.env.VERCEL),
    });
  }

  if (url.pathname === "/api/test/jira" && request.method === "POST") {
    if (!config.jiraUrl || !config.jiraEmail || !config.jiraToken) {
      return sendJson(response, 503, { error: "Jira is not configured. Add JIRA_BASE_URL, JIRA_EMAIL and JIRA_TOKEN to .env." });
    }
    const result = await upstream(`${config.jiraUrl.replace(/\/+$/, "")}/rest/api/3/myself`, { headers: jiraHeaders() });
    if (!result.ok) return sendJson(response, 502, { error: jiraError(result.status) });
    return sendJson(response, 200, { message: "Jira connection verified." });
  }

  if (url.pathname === "/api/test/groq" && request.method === "POST") {
    await completeWithGroq([{ role: "user", content: "Reply with the single word OK." }], 128);
    return sendJson(response, 200, { message: "Groq connection verified." });
  }

  if (url.pathname === "/api/strategies" && request.method === "POST") {
    const body = await readJson(request);
    const key = typeof body.issueKey === "string" ? body.issueKey.trim().toUpperCase() : "";
    if (!/^[A-Z][A-Z0-9]{1,9}-[1-9]\d{0,8}$/.test(key)) {
      return sendJson(response, 400, { error: "Enter a valid Jira issue key, for example KAN-5." });
    }
    const issue = await getJiraIssue(key);
    const template = readFileSync(templatePath, "utf8");
    const markdown = await completeWithGroq([
      {
        role: "system",
        content: [
          "You are a careful QA test-strategy author. Return only the completed Markdown document.",
          "Follow the supplied template exactly: keep every heading, section, table, ordering, and the HUMAN REVIEW GATE; do not add, remove, or rename sections.",
          "Use only facts in the Jira issue. Never invent requirements, acceptance criteria, dates, roles, targets, environments, tools, or commitments.",
          'For each missing or unclear detail, write exactly: "Insufficient information to determine."',
          'Label every inference exactly: "Inference (low confidence)". Separate recommendations from source-backed facts.',
          "Leave the draft status and human approval gate intact. Preserve Markdown structure.",
        ].join(" "),
      },
      {
        role: "user",
        content: `Complete this template using the Jira issue below.\n\nTEMPLATE:\n${template}\n\nJIRA ISSUE (source facts only):\n${JSON.stringify(issue, null, 2)}`,
      },
    ]);
    if (!markdown.startsWith("# Test Strategy")) {
      throw Object.assign(new Error("The generated response did not follow the expected template. Please try again."), { status: 502 });
    }
    mkdirSync(generatedDir, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const filename = `test-strategy-${key}-${timestamp}.md`;
    writeFileSync(join(generatedDir, filename), markdown, { flag: "wx" });
    return sendJson(response, 200, { issueKey: key, filename, markdown });
  }

  if (url.pathname.startsWith("/api/")) return sendJson(response, 404, { error: "API endpoint not found." });
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    return response.end();
  }

  const requestedPath = decodeURIComponent(url.pathname);
  const requestedFile = resolve(webDir, `.${requestedPath}`);
  const safePrefix = webDir.endsWith(sep) ? webDir : `${webDir}${sep}`;
  const filePath = requestedFile.startsWith(safePrefix) ? requestedFile : join(webDir, "index.html");
  const resolvedFile = existsSync(filePath) ? filePath : join(webDir, "index.html");
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
  }[extname(resolvedFile)] || "application/octet-stream";
  response.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-cache" });
  if (request.method === "HEAD") return response.end();
  response.end(readFileSync(resolvedFile));
}

export async function handler(request, response) {
  return handle(request, response).catch((error) => {
    if (response.headersSent) return response.destroy();
    const status = error.status || 500;
    sendJson(response, status, { error: error.message || "An unexpected server error occurred." });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createServer(handler).listen(port, "127.0.0.1", () => {
    console.log(`AI Test Strategy Builder running at http://localhost:${port}`);
  });
}
