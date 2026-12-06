import { useState, useEffect } from "react";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function RepoCard({ repo }) {
  return (
    <a
      className="repo-card"
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <h3>{repo.name}</h3>
      <p className="desc">{repo.description || "No description"}</p>
      <div className="meta">
        <span className="lang">{repo.language || "n/a"}</span>
        <span>⭐ {repo.stargazers_count}</span>
        <span>Updated {formatDate(repo.updated_at)}</span>
      </div>
    </a>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [username, setUsername] = useState(""); // set only on submit
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState("All");

  // Fetch whenever a new username is submitted
  useEffect(() => {
    if (!username) return;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      setRepos([]);
      setLanguage("All");

      try {
        const res = await fetch(
          `https://api.github.com/users/${encodeURIComponent(
            username
          )}/repos?per_page=10&sort=updated`,
          { signal: controller.signal }
        );

        if (res.status === 404) {
          throw new Error(`User "${username}" was not found.`);
        }
        if (res.status === 403) {
          throw new Error(
            "GitHub rate limit reached (60 requests/hour). Try again later."
          );
        }
        if (!res.ok) {
          throw new Error(`Something went wrong (HTTP ${res.status}).`);
        }

        setRepos(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();

    // cleanup: cancel the old request if the username changes
    return () => controller.abort();
  }, [username]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) setUsername(trimmed);
  }

  // Bonus: language filter built from the languages actually in the results
  const languages = [
    "All",
    ...new Set(repos.map((r) => r.language).filter(Boolean)),
  ];
  const shown =
    language === "All" ? repos : repos.filter((r) => r.language === language);
  const hasInput = Boolean(input.trim());

  return (
    <>
      <nav className="corner-links" aria-label="Portfolio links">
        <a
          className="corner-link"
          href="https://aadi-eee.github.io/github-powered-portfolio/#/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open GitHub portfolio <span aria-hidden="true">↗</span>
        </a>
        <a
          className="corner-link"
          href="https://aadi-eee.github.io/webprogramming/w14.html"
        >
          Back to all assignments <span aria-hidden="true">↓</span>
        </a>
      </nav>

      <main className="app">
      <h1>GitHub Repository Explorer</h1>
      <p className="sub">Type a GitHub username to see their latest repos.</p>

      <form className="search" onSubmit={handleSubmit}>
        <div className="search-field">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. aadi-eee"
            aria-label="GitHub username"
          />
          <button
            className={`search-submit${hasInput ? " has-input" : ""}`}
            type="submit"
            disabled={loading || !hasInput}
            aria-label="Search repositories"
            title="Search repositories"
          >
            <svg
              className="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.4 15.4 4.1 4.1" />
            </svg>
            <svg
              className="heart-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />
            </svg>
          </button>
        </div>
      </form>

      {loading && (
        <div className="status" role="status">
          <div className="spinner" />
          <span>Loading repos...</span>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && username && repos.length === 0 && (
        <p className="status">{username} has no public repos yet.</p>
      )}

      {repos.length > 0 && (
        <section className="assignments" id="assignments">
          <div className="filter">
            <div className="filter-title">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 5h16l-6.2 7.1v5.1l-3.6 1.8v-6.9L4 5Z" />
              </svg>
              <label htmlFor="lang">Language</label>
            </div>
            <div className="filter-select">
              <select
                id="lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {languages.map((l) => (
                  <option key={l} value={l}>
                    {l === "All" ? "All languages" : l}
                  </option>
                ))}
              </select>
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </div>
            <span className="count">
              {shown.length} of {repos.length} repos
            </span>
          </div>

          <div className="grid">
            {shown.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        </section>
      )}
      </main>
    </>
  );
}
