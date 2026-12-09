import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

interface SearchResultItem {
  title: string;
  snippet: string;
  url: string;
}

interface BrowserTab {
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

const INITIAL_BROWSER_TAB: BrowserTab = {
  id: 1,
  title: "Private Tab",
  input: "",
  iframeUrl: null,
  heading: "Private In-Memory Browser",
  body: "Search a topic or enter a URL to load inside this workspace. Nothing is saved to localStorage or cookies.",
  results: [],
  loading: false,
  error: null,
};

const DEFAULT_SANDBOX_HTML = `<!DOCTYPE html>
<html>
  <head>
    <style>
      body {
        font-family: system-ui, sans-serif;
        background: #0f172a;
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        margin: 0;
      }
      button {
        padding: 10px 18px;
        border-radius: 8px;
        border: none;
        background: #3b82f6;
        color: white;
        font-weight: 600;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <h1>Private Sandbox</h1>
    <p id="msg">Edit this code or switch to the Browser tab above.</p>
    <button onclick="document.getElementById('msg').textContent = 'Running in RAM!'">
      Test Script
    </button>
  </body>
</html>`;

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

function PrivateWorkspace() {
  const [workspaceMode, setWorkspaceMode] = useState<"browser" | "sandbox" | "split">("split");

  // Browser state (in-memory only)
  const [tabs, setTabs] = useState<BrowserTab[]>([INITIAL_BROWSER_TAB]);
  const [activeId, setActiveId] = useState<number>(1);
  const [addressText, setAddressText] = useState<string>("");

  // Sandbox state (in-memory only)
  const [code, setCode] = useState<string>(DEFAULT_SANDBOX_HTML);
  const [previewDoc, setPreviewDoc] = useState<string>(DEFAULT_SANDBOX_HTML);

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const updateTab = (id: number, patch: Partial<BrowserTab>) => {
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
      body: "Note: Sites that set X-Frame-Options (like YouTube) or network filters cannot be embedded in an iframe.",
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
      updateTab(targetTabId, { ...INITIAL_BROWSER_TAB, id: targetTabId });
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
            : "Select a result to open it inside the frame:",
      });
    } catch (err) {
      updateTab(targetTabId, {
        loading: false,
        error:
          err instanceof Error ? err.message : "Something went wrong while searching.",
      });
    }
  };

  const handleAddTab = () => {
    const nextId = Date.now();
    setTabs((prev) => [...prev, { ...INITIAL_BROWSER_TAB, id: nextId }]);
    setActiveId(nextId);
    setAddressText("");
  };

  const handleCloseTab = (id: number) => {
    if (tabs.length === 1) {
      updateTab(id, { ...INITIAL_BROWSER_TAB, id });
      setAddressText("");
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

  const handleWipeAll = () => {
    setTabs([{ ...INITIAL_BROWSER_TAB, id: 1 }]);
    setActiveId(1);
    setAddressText("");
    setCode(DEFAULT_SANDBOX_HTML);
    setPreviewDoc(DEFAULT_SANDBOX_HTML);
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#090d16",
        color: "#f8fafc",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Top Sandbox Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 14px",
          background: "#111827",
          borderBottom: "1px solid #1f2937",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#22c55e",
              display: "inline-block",
            }}
          />
          <strong style={{ fontSize: "14px" }}>Private Sandbox Workspace</strong>
          <span
            style={{
              fontSize: "11px",
              padding: "2px 8px",
              borderRadius: "999px",
              background: "#1e293b",
              color: "#94a3b8",
            }}
          >
            RAM-Only • Zero Storage
          </span>
        </div>

        {/* View Switcher */}
        <div style={{ display: "flex", gap: "6px" }}>
          {(["split", "browser", "sandbox"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkspaceMode(mode)}
              style={{
                padding: "5px 11px",
                borderRadius: "6px",
                border: "1px solid #334155",
                background: workspaceMode === mode ? "#2563eb" : "#1e293b",
                color: "#fff",
                fontSize: "
