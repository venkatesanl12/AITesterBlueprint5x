import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

async function request(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function App() {
  const [page, setPage] = useState("builder");
  const [config, setConfig] = useState(null);
  const [issueKey, setIssueKey] = useState("");
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    request("/api/config")
      .then(setConfig)
      .catch((error) => setNotice({ type: "error", text: error.message }));
  }, []);

  function download(markdown, filename) {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function generate(event) {
    event.preventDefault();
    setNotice(null);
    setStrategy(null);
    setLoading(true);
    try {
      const result = await request("/api/strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueKey }),
      });
      setStrategy(result);
      download(result.markdown, result.filename);
      setNotice({
        type: "success",
        text: config?.vercel
          ? "Strategy downloaded. The hosted server copy is temporary."
          : `Strategy saved in src/generated/${result.filename} and downloaded.`,
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function testConnection(service) {
    setTesting(service);
    setNotice(null);
    try {
      const result = await request(`/api/test/${service}`, { method: "POST" });
      setNotice({ type: "success", text: result.message });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setTesting("");
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setPage("builder")}>
          <span className="brand-mark">S</span>
          <span>Strategy<span className="brand-light">Studio</span></span>
        </a>
        <nav aria-label="Main navigation">
          <button className={page === "builder" ? "nav-link active" : "nav-link"} onClick={() => setPage("builder")}>Builder</button>
          <button className={page === "settings" ? "nav-link active" : "nav-link"} onClick={() => setPage("settings")}>Settings</button>
        </nav>
        <span className="topbar-caption"><span className="live-dot" /> Jira + Groq</span>
      </header>

      <main>
        {page === "builder" ? (
          <section className="builder-page">
            <div className="eyebrow"><span className="sparkle">✳</span> QUALITY, WITH A HEAD START</div>
            <h1>From Jira ticket<br />to test strategy.</h1>
            <p className="intro">Enter an issue key. We’ll shape its requirements into a review-ready test strategy.</p>

            <form className="issue-form" onSubmit={generate}>
              <label htmlFor="issue-key">Jira issue key</label>
              <div className="input-row">
                <span className="input-icon">⌕</span>
                <input id="issue-key" autoComplete="off" placeholder="e.g. KAN-5" value={issueKey} onChange={(event) => setIssueKey(event.target.value)} />
                <button className="primary-button" type="submit" disabled={loading}>
                  {loading ? <><span className="spinner" /> Building…</> : <>Build strategy <span aria-hidden="true">→</span></>}
                </button>
              </div>
              <div className="form-foot"><span>●</span> Follows your test strategy template</div>
            </form>

            {notice && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}

            {loading && <div className="loading-card"><span className="spinner dark" /><div><strong>Putting your strategy together</strong><p>Fetching the issue and drafting each section…</p></div></div>}

            {strategy && !loading && (
              <section className="result-card" aria-label="Generated test strategy">
                <div className="result-heading">
                  <div><span className="result-kicker">YOUR TEST STRATEGY</span><h2>{strategy.issueKey}</h2></div>
                  <button className="secondary-button" onClick={() => download(strategy.markdown, strategy.filename)}>Download .md <span>↓</span></button>
                </div>
                <pre className="markdown-preview">{strategy.markdown}</pre>
                {!config?.vercel && <div className="saved-path">Saved to <code>src/generated/{strategy.filename}</code></div>}
              </section>
            )}

            <div className="privacy-note"><span>✦</span> Credentials stay on this server. Only issue details needed for the strategy are sent to Groq.</div>
          </section>
        ) : (
          <section className="settings-page">
            <div className="eyebrow">WORKSPACE</div>
            <h1 className="settings-title">Settings<span>.</span></h1>
            <p className="intro">Manage and verify the connections behind your strategy builder.</p>
            {notice && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}
            <div className="settings-grid">
              <article className="settings-card">
                <div className="card-icon jira-icon">J</div>
                <div className="settings-card-title"><div><h2>Jira connection</h2><p>Issue access and authentication</p></div><Status configured={config?.jiraConfigured} /></div>
                <div className="config-list">
                  <ConfigRow label="Workspace URL" value={config?.jiraUrl || "Not configured"} />
                  <ConfigRow label="Email" value={config?.jiraEmailConfigured ? "Configured" : "Not configured"} />
                  <ConfigRow label="API token" value={config?.jiraTokenConfigured ? "••••••••••••" : "Not configured"} />
                </div>
                <button className="secondary-button wide" disabled={testing === "jira"} onClick={() => testConnection("jira")}>{testing === "jira" ? "Checking Jira…" : "Test Jira connection"} <span>→</span></button>
              </article>
              <article className="settings-card">
                <div className="card-icon groq-icon">✳</div>
                <div className="settings-card-title"><div><h2>AI provider</h2><p>Groq language model</p></div><Status configured={config?.groqConfigured} /></div>
                <div className="config-list">
                  <ConfigRow label="Provider" value="Groq" />
                  <ConfigRow label="Model" value={config?.groqModel || "Not configured"} />
                  <ConfigRow label="API key" value={config?.groqConfigured ? "••••••••••••" : "Not configured"} />
                </div>
                <button className="secondary-button wide" disabled={testing === "groq"} onClick={() => testConnection("groq")}>{testing === "groq" ? "Checking Groq…" : "Test Groq connection"} <span>→</span></button>
              </article>
            </div>
            <p className="settings-hint">{config?.vercel ? <>Connection values are read securely from Vercel’s environment settings. Update them there and redeploy.</> : <>Connection values are read securely from the project’s <code>.env</code> file. Update them there and restart the app.</>}</p>
          </section>
        )}
      </main>
      <footer><span>StrategyStudio</span><span>Thoughtful testing starts here.</span></footer>
    </div>
  );
}

function Status({ configured }) {
  return <span className={`config-status ${configured ? "ready" : "missing"}`}><i />{configured ? "Configured" : "Missing setup"}</span>;
}

function ConfigRow({ label, value }) {
  return <div className="config-row"><span>{label}</span><strong title={value}>{value}</strong></div>;
}

createRoot(document.getElementById("root")).render(<App />);
