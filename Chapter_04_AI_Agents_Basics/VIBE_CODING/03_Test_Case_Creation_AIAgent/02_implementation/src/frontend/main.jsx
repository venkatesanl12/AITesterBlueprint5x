import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

async function request(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function download(markdown, filename) {
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function App() {
  const [page, setPage] = useState("generator");
  const [config, setConfig] = useState(null);
  const [issueKey, setIssueKey] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    request("/api/config")
      .then(setConfig)
      .catch((error) => setNotice({ type: "error", text: error.message }));
  }, []);

  async function generate(event) {
    event.preventDefault();
    setBusy("generate");
    setNotice(null);
    setResult(null);
    try {
      const generated = await request("/api/test-cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueKey }),
      });
      setResult(generated);
      download(generated.markdown, generated.filename);
      setNotice({ type: "success", text: "Test cases generated, saved, and downloaded." });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusy("");
    }
  }

  async function testConnection(service) {
    setBusy(service);
    setNotice(null);
    try {
      const response = await request(`/api/test/${service}`, { method: "POST" });
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setPage("generator")}>
          <span className="brand-mark">T</span>
          <span>Test<span className="brand-light">Cases</span></span>
        </a>
        <nav aria-label="Main navigation">
          <button className={page === "generator" ? "nav-link active" : "nav-link"} onClick={() => setPage("generator")}>Generator</button>
          <button className={page === "settings" ? "nav-link active" : "nav-link"} onClick={() => setPage("settings")}>Settings</button>
        </nav>
        <span className="topbar-caption"><span className="live-dot" /> Jira + Groq</span>
      </header>

      <main>
        {page === "generator" ? (
          <section className="generator-page">
            <div className="eyebrow">JIRA → REVIEW-READY TEST CASES</div>
            <h1>Turn a Jira issue<br />into test cases.</h1>
            <p className="intro">Enter an issue key to generate a traceable Markdown test case draft.</p>
            <form className="issue-form" onSubmit={generate}>
              <label htmlFor="issue-key">Jira issue key</label>
              <div className="input-row">
                <input id="issue-key" autoComplete="off" placeholder="e.g. KAN-1234" value={issueKey} onChange={(event) => setIssueKey(event.target.value)} />
                <button className="primary-button" type="submit" disabled={Boolean(busy)}>
                  {busy === "generate" ? <><span className="spinner" /> Generating…</> : <>Generate <span aria-hidden="true">→</span></>}
                </button>
              </div>
              <div className="form-foot"><span>●</span> Uses the supplied test case template</div>
            </form>

            {notice && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}
            {busy === "generate" && <div className="loading-card"><span className="spinner dark" /><div><strong>Generating your test cases</strong><p>Fetching the Jira issue and drafting a reviewable document…</p></div></div>}
            {result && (
              <section className="result-card" aria-label="Generated test cases">
                <div className="result-heading">
                  <div><span className="result-kicker">DRAFT — PENDING HUMAN REVIEW</span><h2>{result.issueKey}</h2></div>
                  <button className="secondary-button" onClick={() => download(result.markdown, result.filename)}>Download .md <span>↓</span></button>
                </div>
                <pre className="markdown-preview">{result.markdown}</pre>
                <div className="saved-path">Saved in <code>src/generated/{result.filename}</code></div>
              </section>
            )}
            <div className="privacy-note">Credentials stay on this server. Generated cases are drafts and require QA review.</div>
          </section>
        ) : (
          <section className="settings-page">
            <div className="eyebrow">CONNECTIONS</div>
            <h1 className="settings-title">Settings<span>.</span></h1>
            <p className="intro">Check the Jira and AI connections configured for this app.</p>
            {notice && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}
            <div className="settings-grid">
              <SettingsCard
                icon="J"
                iconClass="jira-icon"
                title="Jira connection"
                subtitle="Issue access and authentication"
                configured={config?.jiraConfigured}
                rows={[
                  ["Workspace URL", config?.jiraUrl || "Not configured"],
                  ["Email", config?.jiraEmailConfigured ? "Configured" : "Not configured"],
                  ["API token", config?.jiraTokenConfigured ? "••••••••••••" : "Not configured"],
                ]}
                loading={busy === "jira"}
                onTest={() => testConnection("jira")}
                button={busy === "jira" ? "Checking Jira…" : "Test Jira connection"}
              />
              <SettingsCard
                icon="✳"
                iconClass="groq-icon"
                title="AI configuration"
                subtitle="Groq language model"
                configured={config?.groqConfigured}
                rows={[
                  ["Provider", "Groq"],
                  ["Model", config?.groqModel || "Not configured"],
                  ["API key", config?.groqConfigured ? "••••••••••••" : "Not configured"],
                ]}
                loading={busy === "groq"}
                onTest={() => testConnection("groq")}
                button={busy === "groq" ? "Checking Groq…" : "Test Groq connection"}
              />
            </div>
            <p className="settings-hint">Credentials are read from the project root <code>.env</code> and are never sent to the browser.</p>
          </section>
        )}
      </main>
      <footer><span>TestCases</span><span>Drafts for human review.</span></footer>
    </div>
  );
}

function SettingsCard({ icon, iconClass, title, subtitle, configured, rows, loading, onTest, button }) {
  return (
    <article className="settings-card">
      <div className={`card-icon ${iconClass}`}>{icon}</div>
      <div className="settings-card-title">
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        <span className={`config-status ${configured ? "ready" : "missing"}`}><i />{configured ? "Configured" : "Missing setup"}</span>
      </div>
      <div className="config-list">
        {rows.map(([label, value]) => <div className="config-row" key={label}><span>{label}</span><strong title={value}>{value}</strong></div>)}
      </div>
      <button className="secondary-button wide" disabled={loading} onClick={onTest}>{button} <span>→</span></button>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
