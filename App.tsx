import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

interface SearchResultItem {
  title: string;
  snippet: string;
  url: string;
}

interface TabItem {
  id: number;
  title: string;
  queryOrUrl: string;
  heading: string;
  body: string;
  results: SearchResultItem[];
  loading: boolean;
  error: string | null;
}

const INITIAL_TAB: TabItem = {
  id: 1,
  title: "Home",
  queryOrUrl: "",
  heading: "Search & Browse",
  body: "Type a search term (like 'space', 'react', or 'volcanoes') or a URL and press Enter or Go.",
  results: [],
  loading: false,
  error: null,
};

async function fetchSearchResults(query: string): Promise<SearchResultItem[]> {
  const endpoint = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&origin=*`;

  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error("Could not fetch search results.");
  }

  const data = await response.json();
  const hits: Array<{ title: string; snippet: string; pageid: number }> =
    data?.query?.search ?? [];

  return hits.map((hit) => ({
    title: hit.title,
    snippet: hit.snippet.replace(/<[^>]+>/g, ""),
    url: `https://en.wikipedia.org/?curid=${hit.pageid}`,
  }));
}

function BrowserApp() {
  const [tabs, setTabs] = useState<TabItem[]>([INITIAL_TAB]);
  const [activeId, setActiveId] = useState<number>(1);
  const [inputUrl, setInputUrl] = useState<string>("");
  const [history, setHistory] = useState<string[]>([""]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const updateTab = (id: number, patch: Partial<TabItem>) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab))
    );
  };

  const navigateTo = async (rawInput: string, recordHistory = true) => {
    const trimmed = rawInput.trim();
    const targetTabId = activeTab.id;

    if (!trimmed) {
      updateTab(targetTabId, {
        title: "Home",
        queryOrUrl: "",
        heading: INITIAL_TAB.heading,
        body: INITIAL_TAB.body,
        results: [],
        loading: false,
        error: null,
      });
      setInputUrl("");
      return;
    }

    const looksLikeUrl =
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      (trimmed.includes(".") && !trimmed.includes(" "));

    if (looksLikeUrl) {
      const normalizedUrl =
        trimmed.startsWith("http://") || trimmed.startsWith("https://")
          ? trimmed
          : `https://${trimmed}`;

      let hostLabel = normalizedUrl;
      try {
        hostLabel = new URL(normalizedUrl).hostname.replace(/^www\./, "");
      } catch {
        // fallback to raw string
      }

      updateTab(targetTabId, {
        title: hostLabel,
        queryOrUrl: normalizedUrl,
        heading: hostLabel,
        body: "External websites often block embedding inside another page, so use the button below to open it directly.",
        results: [
          {
            title: `Open ${hostLabel}`,
            snippet: normalizedUrl,
            url: normalizedUrl,
          },
        ],
        loading: false,
        error: null,
      });
      setInputUrl(normalizedUrl);
    } else {
      updateTab(targetTabId, {
        title: `Search: ${trimmed}`,
        queryOrUrl: trimmed,
        heading: `Results for "${trimmed}"`,
        body: "",
        results: [],
        loading: true,
        error: null,
      });
      setInputUrl(trimmed);

      try {
        const results = await fetchSearchResults(trimmed);
        updateTab(targetTabId, {
          loading: false,
          results,
          body:
            results.length === 0
              ? `No results found for "${trimmed}". Try another keyword.`
              : "",
        });
      } catch (err) {
        updateTab(targetTabId, {
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong while searching.",
        });
      }
    }

    if (recordHistory) {
      const nextHistory = history.slice(0, historyIndex + 1);
      nextHistory.push(trimmed);
      setHistory(nextHistory);
      setHistoryIndex(nextHistory.length - 1);
    }
  };

  const handleAddTab = () => {
    const nextId = Date.now();
    const newTab: TabItem = {
      ...INITIAL_TAB,
      id: nextId,
      title: "New Tab",
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveId(nextId);
    setInputUrl("");
  };

  const handleCloseTab = (id: number) => {
    if (tabs.length === 1) return;
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeId === id) {
      const fallback = remaining[remaining.length - 1];
      setActiveId(fallback.id);
      setInputUrl(fallback.queryOrUrl);
    }
  };

  const goBack = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    navigateTo(history[nextIdx], false);
  };

  const goForward = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    navigateTo(history[nextIdx], false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#0f172a",
        color: "#f8fafc",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Tabs Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "8px 10px",
          background: "#1e293b",
          borderBottom: "1px solid #334155",
          overflowX: "auto",
        }}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => {
                setActiveId(tab.id);
                setInputUrl(tab.queryOrUrl);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 12px",
                borderRadius: "8px",
                cursor: "pointer",
                background: isActive ? "#0f172a" : "#334155",
                color: isActive ? "#ffffff" : "#cbd5e1",
                fontSize: "13px",
                whiteSpace: "nowrap",
              }}
            >
              <span>{tab.title}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCloseTab(tab.id);
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={handleAddTab}
          style={{
            padding: "6px 10px",
            borderRadius: "8px",
            border: "none",
            background: "#2563eb",
            color: "#fff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          + Tab
        </button>
      </div>

      {/* Navigation & Address Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigateTo(inputUrl);
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px",
          background: "#1e293b",
          borderBottom: "1px solid #334155",
        }}
      >
        <button
          type="button"
          onClick={goBack}
          disabled={historyIndex <= 0}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#0f172a",
            color: "#fff",
            cursor: historyIndex <= 0 ? "not-allowed" : "pointer",
            opacity: historyIndex <= 0 ? 0.5 : 1,
          }}
        >
          ←
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={historyIndex >= history.length - 1}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#0f172a",
            color: "#fff",
            cursor: historyIndex >= history.length - 1 ? "not-allowed" : "pointer",
            opacity: historyIndex >= history.length - 1 ? 0.5 : 1,
          }}
        >
          →
        </button>
        <input
          type="text"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          placeholder="Search anything or enter a URL..."
          style={{
            flex: 1,
            padding: "9px 12px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#0f172a",
            color: "#f8fafc",
            fontSize: "14px",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "9px 16px",
            borderRadius: "8px",
            border: "none",
            background: "#2563eb",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Go
        </button>
      </form>

      {/* Viewport */}
      <main
        style={{
          flex: 1,
          padding: "28px",
          maxWidth: "900px",
          width: "100%",
          margin: "0 auto",
        }}
      >
        <h1 style={{ margin: "0 0 12px", fontSize: "24px" }}>{activeTab.heading}</h1>

        {activeTab.loading && (
          <p style={{ color: "#94a3b8" }}>Searching...</p>
        )}

        {activeTab.error && (
          <p style={{ color: "#f87171" }}>{activeTab.error}</p>
        )}

        {!activeTab.loading && activeTab.body && (
          <p style={{ margin: "0 0 18px", color: "#cbd5e1", lineHeight: 1.6 }}>
            {activeTab.body}
          </p>
        )}

        {!activeTab.loading && activeTab.results.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {activeTab.results.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  padding: "16px",
                  borderRadius: "12px",
                  background: "#1e293b",
                  border: "1px solid #334155",
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#60a5fa",
                    marginBottom: "4px",
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#94a3b8",
                    marginBottom: "8px",
                    wordBreak: "break-all",
                  }}
                >
                  {item.url}
                </div>
                {item.snippet && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      color: "#cbd5e1",
                      lineHeight: 1.5,
                    }}
                  >
                    {item.snippet}
                  </p>
                )}
              </a>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserApp />
    </QueryClientProvider>
  );
}

export default App;
