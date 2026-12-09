import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

interface TabItem {
  id: number;
  title: string;
  url: string;
  heading: string;
  body: string;
}

const INITIAL_TABS: TabItem[] = [
  {
    id: 1,
    title: "Home",
    url: "https://example.com",
    heading: "Welcome to Browser",
    body: "Type a URL or search query in the address bar above and hit Go or Enter.",
  },
];

function BrowserApp() {
  const [tabs, setTabs] = useState<TabItem[]>(INITIAL_TABS);
  const [activeId, setActiveId] = useState<number>(1);
  const [inputUrl, setInputUrl] = useState<string>(INITIAL_TABS[0].url);
  const [history, setHistory] = useState<string[]>([INITIAL_TABS[0].url]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const navigateTo = (rawInput: string, recordHistory = true) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const normalizedUrl =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : trimmed.includes(".") && !trimmed.includes(" ")
        ? `https://${trimmed}`
        : `https://search.local/?q=${encodeURIComponent(trimmed)}`;

    let label = normalizedUrl;
    let heading = normalizedUrl;
    let body = `Loaded ${normalizedUrl} inside your browser view.`;

    try {
      const parsed = new URL(normalizedUrl);
      label = parsed.hostname.replace(/^www\./, "") || parsed.pathname;
      heading = label;
      if (parsed.hostname === "search.local") {
        const q = parsed.searchParams.get("q") ?? "";
        label = `Search: ${q}`;
        heading = `Results for "${q}"`;
        body = `Showing local search results for "${q}".`;
      }
    } catch {
      // keep fallback labels
    }

    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id
          ? { ...tab, title: label, url: normalizedUrl, heading, body }
          : tab
      )
    );
    setInputUrl(normalizedUrl);

    if (recordHistory) {
      const nextHistory = history.slice(0, historyIndex + 1);
      nextHistory.push(normalizedUrl);
      setHistory(nextHistory);
      setHistoryIndex(nextHistory.length - 1);
    }
  };

  const handleAddTab = () => {
    const nextId = Date.now();
    const newTab: TabItem = {
      id: nextId,
      title: "New Tab",
      url: "https://example.com",
      heading: "New Tab",
      body: "Enter a website or search term to get started.",
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveId(nextId);
    setInputUrl(newTab.url);
  };

  const handleCloseTab = (id: number) => {
    if (tabs.length === 1) return;
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeId === id) {
      const fallback = remaining[remaining.length - 1];
      setActiveId(fallback.id);
      setInputUrl(fallback.url);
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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0f172a", color: "#f8fafc", fontFamily: "system-ui, sans-serif" }}>
      {/* Tabs Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 10px", background: "#1e293b", borderBottom: "1px solid #334155", overflowX: "auto" }}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => {
                setActiveId(tab.id);
                setInputUrl(tab.url);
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
                  style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", padding: 0 }}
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
          style={{ padding: "6px 10px", borderRadius: "8px", border: "none", background: "#2563eb", color: "#fff", cursor: "pointer", fontWeight: 600 }}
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
        style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px", background: "#1e293b", borderBottom: "1px solid #334155" }}
      >
        <button
          type="button"
          onClick={goBack}
