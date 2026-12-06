import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const sourceDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = join(sourceDir, "frontend", "dist");
//const generatedDir = join(sourceDir, "generated");
const generatedDir = "/tmp/generated";
const templatePath = join(sourceDir, "../../01_plan/test-case-template.md");
const envPath = join(sourceDir, "../../../../../.env");
const config = loadConfig();
const port = Number(process.env.PORT || 4173);

function loadConfig() {
  const values = {};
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
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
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
    if (error.name === "AbortError") throw Object.assign(new Error("The integration request timed out. Please try again."), { status: 504 });
    throw Object.assign(new Error("Could not reach the configured service. Check the connection and try again."), { status: 502 });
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
  return {
    key: issue.key,
    summary: fields.summary || "",
    description: textFromAdf(fields.description),
    issueType: fields.issuetype?.name || "",
    status: fields.status?.name || "",
    labels: fields.labels || [],
    components: (fields.components || []).map((item) => item.name),
    acceptanceCriteria: acceptanceCriteriaField ? textFromAdf(fields[acceptanceCriteriaField]) : "",
  };
}

async function getJiraIssue(key) {
  if (!config.jiraUrl || !config.jiraEmail || !config.jiraToken) {
    throw Object.assign(new Error("Jira is not configured. Add JIRA_BASE_URL, JIRA_EMAIL and JIRA_TOKEN to the project root .env."), { status: 503 });
  }
  const baseUrl = config.jiraUrl.replace(/\/+$/, "");
  const issueResponse = await upstream(`${baseUrl}/rest/api/3/issue/${encodeURIComponent(key)}?fields=*all`, { headers: jiraHeaders() });
  if (!issueResponse.ok) throw Object.assign(new Error(jiraError(issueResponse.status)), { status: issueResponse.status === 401 || issueResponse.status === 403 ? 502 : 400 });

  const fieldResponse = await upstream(`${baseUrl}/rest/api/3/field`, { headers: jiraHeaders() });
  if (!fieldResponse.ok) throw Object.assign(new Error(`Jira field metadata request failed (HTTP ${fieldResponse.status}).`), { status: 502 });
  const definitions = await fieldResponse.json();
  const criteriaField = definitions.find((field) => /^customfield_/i.test(field.id) && /acceptance criteria/i.test(field.name))?.id;
  return extractIssue(await issueResponse.json(), criteriaField);
}

async function completeWithGroq(messages, maxTokens = 4000) {
  if (!config.groqKey || !config.groqModel) {
    throw Object.assign(new Error("Groq is not configured. Add GROQ_API_KEY and GROQ_MODEL to the project root .env."), { status: 503 });
  }
  const response = await upstream("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.groqKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.groqModel,
      temperature: 0,
      max_tokens: maxTokens,
      messages,
    }),
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw Object.assign(new Error("Groq authentication failed. Check the configured API key."), { status: 502 });
    if (response.status === 429) throw Object.assign(new Error("Groq rate limit reached. Please try again shortly."), { status: 429 });
    throw Object.assign(new Error(`Groq returned an error (HTTP ${response.status}). Check the configured model and key.`), { status: 502 });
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
    });
  }

  if (url.pathname === "/api/test/jira" && request.method === "POST") {
    if (!config.jiraUrl || !config.jiraEmail || !config.jiraToken) {
      throw Object.assign(new Error("Jira is not configured. Add JIRA_BASE_URL, JIRA_EMAIL and JIRA_TOKEN to the project root .env."), { status: 503 });
    }
    const result = await upstream(`${config.jiraUrl.replace(/\/+$/, "")}/rest/api/3/myself`, { headers: jiraHeaders() });
    if (!result.ok) throw Object.assign(new Error(jiraError(result.status)), { status: 502 });
    return sendJson(response, 200, { message: "Jira connection verified." });
  }

  if (url.pathname === "/api/test/groq" && request.method === "POST") {
    await completeWithGroq([{ role: "user", content: "Reply with the single word OK." }], 128);
    return sendJson(response, 200, { message: "Groq connection verified." });
  }

  if (url.pathname === "/api/test-cases" && request.method === "POST") {
    const body = await readJson(request);
    const key = typeof body.issueKey === "string" ? body.issueKey.trim().toUpperCase() : "";
    if (!/^[A-Z][A-Z0-9]{1,9}-[1-9]\d{0,8}$/.test(key)) {
      throw Object.assign(new Error("Enter a valid Jira issue key, for example KAN-1234."), { status: 400 });
    }
    const issue = await getJiraIssue(key);
    const template = readFileSync(templatePath, "utf8");
    const markdown = await completeWithGroq([
      {
        role: "system",
        content: [
          "You are a careful QA test case author. Return only the completed Markdown document.",
          "Follow the supplied template exactly: keep every heading, section, table, ordering, and the HUMAN REVIEW GATE; do not add, remove, or rename sections.",
          "Use only facts in the Jira issue. Never invent requirements, acceptance criteria, dates, roles, targets, environments, tools, or commitments.",
          "The template's filled example values, test steps, assumptions, and review checklist are placeholders, not evidence. Do not copy them as facts.",
          "Do not infer functionality or expected behavior. Create test cases only for explicit Jira requirements; for unsupported fields or outcomes write the exact missing-information phrase.",
          'For each missing or unclear detail, write exactly: "Insufficient information to determine."',
          'If a detail must be inferred, label it exactly: "Inference (low confidence)" and do not present it as a confirmed expected result.',
          "Preserve the draft status, reviewer sign-off, coverage matrix, and template structure.",
        ].join(" "),
      },
      {
        role: "user",
        content: `Complete this test case template using the Jira issue below.\n\nTEMPLATE:\n${template}\n\nJIRA ISSUE (source facts only):\n${JSON.stringify(issue, null, 2)}`,
      },
    ]);
    const requiredHeadings = [
      "# Test Cases",
      "## 1. Scope & Traceability",
      "## 2. Preconditions",
      "## 3. Test Data",
      "## 4. Test Cases",
      "## 5. Coverage Matrix",
      "## 6. Automation Candidates",
      "## 7. Assumptions & Dependencies",
      "## 8. Execution Notes",
      "# HUMAN REVIEW GATE",
      "## Reviewer Sign-off",
    ];
    if (requiredHeadings.some((heading) => !markdown.includes(heading))) {
      throw Object.assign(new Error("The generated response did not follow the supplied template. Please try again."), { status: 502 });
    }
    mkdirSync(generatedDir, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const filename = `test-cases-${key}-${timestamp}.md`;
    writeFileSync(join(generatedDir, filename), markdown, { flag: "wx" });
    return sendJson(response, 200, { issueKey: key, filename, markdown });
  }

  if (url.pathname.startsWith("/api/")) return sendJson(response, 404, { error: "API endpoint not found." });
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    return response.end();
  }

  let requestedPath;
  try {
    requestedPath = decodeURIComponent(url.pathname);
  } catch {
    requestedPath = "/";
  }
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
  response.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
  if (request.method === "HEAD") return response.end();
  response.end(readFileSync(resolvedFile));
}

export async function handler(request, response) {
  return handle(request, response).catch((error) => {
    if (response.headersSent) return response.destroy();
    sendJson(response, error.status || 500, { error: error.message || "An unexpected server error occurred." });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createServer(handler).listen(port, "127.0.0.1", () => {
    console.log(`Jira Test Case Generator running at http://localhost:${port}`);
  });
}
