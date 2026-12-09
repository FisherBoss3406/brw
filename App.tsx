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
  input: string;
  iframeUrl: string | null;
  heading: string;
  body: string;
  results: SearchResultItem[];
  loading: boolean;
  error: string | null;
}

const INITIAL_TAB: TabItem = {
  id: 1,
  title: "Private Tab",
  input: "",
  iframeUrl: null,
  heading: "Private In-Page View",
  body: "Nothing in this tab is saved to browser storage by this app. Use an Incognito/Private window if you also want your main browser's history hidden.",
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
  const [addressText, setAddressText] = useState<string>("");

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const updateTab = (id: number, patch: Partial<TabItem>) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab))
    );
  };

  const openUrlInFrame = (tabId: number, rawUrl: string) => {
    const normalized =
      rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
        ? rawUrl
        : `https://${rawUrl}`;

    let label = normalized;
    try {
      label = new URL(normalized).hostname.replace(/^www\./, "") || normalized;
    } catch {
      // keep raw string
    }

    updateTab(tabId, {
      title: label,
      input: normalized,
      iframeUrl: normalized,
      heading: label,
      body: "Note: Many sites (including YouTube) and network filters block embedding inside an iframe.",
      results: [],
      loading: false,
      error: null,
    });
    setAddressText(normalized);
  };

  const handleGo = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    const targetTabId = activeTab.id;

    if (!trimmed) {
      updateTab(targetTabId, { ...INITIAL_TAB, id: targetTabId });
      setAddressText("");
      return;
    }

    const looksLikeUrl =
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      (trimmed.includes(".") && !trimmed.includes(" "));

    if (looksLikeUrl) {
      openUrlInFrame(targetTabId, trimmed);
      return;
    }

    updateTab(targetTabId, {
      title: "Search",
      input: trimmed,
      iframeUrl: null,
      heading: `Results for "${trimmed}"`,
      body: "",
      results: [],
      loading: true,
      error: null,
    });
    setAddressText(trimmed);

    try {
      const results = await fetchSearchResults(trimmed);
      updateTab(targetTabId, {
        loading: false,
        results,
        body:
          results.length === 0
            ? `No results found for "${trimmed}".`
            : "Click a result to load it inside this frame (blocked or non-embeddable sites may refuse to display).",
      });
    } catch (err) {
      updateTab(targetTabId, {
        loading: false,
        error:
          err instanceof Error ? err.message : "Something went wrong while searching.",
      });
    }
  };

  const handleClearCurrentTab = () => {
    updateTab(activeTab.id, { ...INITIAL_TAB, id: activeTab.id });
    setAddressText("");
  };

  const handleAddTab = () => {
    const nextId = Date.now();
    const newTab: TabItem = { ...INITIAL_TAB, id: nextId };
    setTabs((prev) => [...prev, newTab]);
    setActiveId(nextId);
    setAddressText("");
  };

  const handleCloseTab = (id: number) => {
    if (tabs.length === 1) {
      handleClearCurrentTab();
      return;
    }
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeId === id) {
      const fallback = remaining[remaining.length - 1];
      setActiveId(fallback.id);
      setAddressText(fallback.input);
    }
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
      {/* Tabs */}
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
                setAddressText(tab.input);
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
        <button
          type="button"
          onClick={handleClearCurrentTab}
          style={{
            padding: "6px 10px",
            borderRadius: "8px",
            border: "1px solid #475569",
            background: "#0f172a",
            color: "#e2e8f0",
            cursor: "pointer",
            fontSize: "12px",
            marginLeft: "auto",
          }}
        >
          Clear Tab
        </button>
      </div>

      {/* Address / Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGo(addressText);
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
        <input
          type="text"
          value={addressText}
          onChange={(e) => setAddressText(e.target.value)}
          placeholder="Type a URL or search..."
          autoComplete="off"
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
          display: "flex",
          flexDirection: "column",
          padding: "16px",
          maxWidth: "1100px",
          width: "100%",
          margin: "0 auto",
          gap: "12px",
        }}
      >
        {activeTab.iframeUrl ? (
          <>
            <div style={{ fontSize: "13px", color: "#94a3b8" }}>
              {activeTab.body}
            </div>
            <iframe
              src={activeTab.iframeUrl}
              title={activeTab.title}
              style={{
                flex: 1,
                minHeight: "70vh",
                width: "100%",
                border: "1px solid #334155",
                borderRadius: "10px",
                background: "#ffffff",
              }}
            />
          </>
        ) : (
          <div>
            <h1 style={{ margin: "0 0 10px", fontSize: "24px" }}>
              {activeTab.heading}
            </h1>
            {activeTab.loading && <p style={{ color: "#94a3b8" }}>Searching...</p>}
            {activeTab.error && <p style={{ color: "#f87171" }}>{activeTab.error}</p>}
            {!activeTab.loading && activeTab.body && (
              <p style={{ margin: "0 0 16px", color: "#cbd5e1", lineHeight: 1.5 }}>
                {activeTab.body}
              </p>
            )}
            {!activeTab.loading && activeTab.results.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {activeTab.results.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => openUrlInFrame(activeTab.id, item.url)}
                    style={{
                      textAlign: "left",
                      padding: "14px",
                      borderRadius: "10px",
                      background: "#1e293b",
                      border: "1px solid #334155",
                      color: "inherit",
                      cursor: "pointer",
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
                    {item.snippet && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "14px",
                          color: "#cbd5e1",
                          lineHeight: 1.45,
                        }}
                      >
                        {item.snippet}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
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
