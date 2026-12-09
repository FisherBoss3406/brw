import React, { useState, useEffect, useCallback } from "react";
import TabBar from "@/components/TabBar";
import NavBar from "@/components/NavBar";
import BookmarksBar from "@/components/BookmarksBar";
import Viewport from "@/components/Viewport";
import Sidebar from "@/components/Sidebar";

export interface Tab {
  id: string;
  url: string;
  title: string;
  favicon: string | null;
  history: string[];
  historyIndex: number;
  isLoading: boolean;
}

export default function Browser() {
  const [tabs, setTabs] = useState<Tab[]>([
    {
      id: crypto.randomUUID(),
      url: "newtab",
      title: "New Tab",
      favicon: null,
      history: ["newtab"],
      historyIndex: 0,
      isLoading: false,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarView, setSidebarView] = useState<"history" | "bookmarks">("history");
  const [showBookmarksBar, setShowBookmarksBar] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const createTab = useCallback((url = "newtab", switchTo = true) => {
    const newTab: Tab = {
      id: crypto.randomUUID(),
      url,
      title: url === "newtab" ? "New Tab" : url,
      favicon: null,
      history: [url],
      historyIndex: 0,
      isLoading: url !== "newtab",
    };
    setTabs((prev) => [...prev, newTab]);
    if (switchTo) setActiveTabId(newTab.id);
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      setTabs((prev) => {
        const filtered = prev.filter((t) => t.id !== id);
        if (filtered.length === 0) {
          // Keep at least one tab
          return [
            {
              id: crypto.randomUUID(),
              url: "newtab",
              title: "New Tab",
              favicon: null,
              history: ["newtab"],
              historyIndex: 0,
              isLoading: false,
            },
          ];
        }
        return filtered;
      });
      if (activeTabId === id) {
        setTabs((prev) => {
          const idx = prev.findIndex((t) => t.id === id);
          if (idx > 0) setActiveTabId(prev[idx - 1].id);
          else if (prev.length > 1) setActiveTabId(prev[1].id);
          else setActiveTabId(prev[0].id);
          return prev;
        });
      }
    },
    [activeTabId]
  );

  const navigateTab = useCallback((id: string, url: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const newHistory = t.history.slice(0, t.historyIndex + 1);
          newHistory.push(url);
          return {
            ...t,
            url,
            history: newHistory,
            historyIndex: newHistory.length - 1,
            isLoading: url !== "newtab",
          };
        }
        return t;
      })
    );
  }, []);

  const goBack = useCallback((id: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id === id && t.historyIndex > 0) {
          return {
            ...t,
            historyIndex: t.historyIndex - 1,
            url: t.history[t.historyIndex - 1],
            isLoading: t.history[t.historyIndex - 1] !== "newtab",
          };
        }
        return t;
      })
    );
  }, []);

  const goForward = useCallback((id: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id === id && t.historyIndex < t.history.length - 1) {
          return {
            ...t,
            historyIndex: t.historyIndex + 1,
            url: t.history[t.historyIndex + 1],
            isLoading: t.history[t.historyIndex + 1] !== "newtab",
          };
        }
        return t;
      })
    );
  }, []);

  const reloadTab = useCallback((id: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          return { ...t, isLoading: t.url !== "newtab" };
        }
        return t;
      })
    );
  }, []);

  const updateTabInfo = useCallback(
    (id: string, info: Partial<Tab>) => {
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id === id) {
            return { ...t, ...info };
          }
          return t;
        })
      );
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey) {
        if (e.key === "t") {
          e.preventDefault();
          createTab();
        } else if (e.key === "w") {
          e.preventDefault();
          closeTab(activeTabId);
        } else if (e.key === "r") {
          e.preventDefault();
          reloadTab(activeTabId);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTabId, createTab, closeTab, reloadTab]);

  return (
    <div className="flex flex-col h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onTabClick={setActiveTabId}
        onTabClose={closeTab}
        onNewTab={() => createTab()}
        onTabDuplicate={(id) => {
          const t = tabs.find((t) => t.id === id);
          if (t) createTab(t.url);
        }}
      />
      <NavBar
        activeTab={activeTab}
        onNavigate={(url) => navigateTab(activeTabId, url)}
        onBack={() => goBack(activeTabId)}
        onForward={() => goForward(activeTabId)}
        onReload={() => reloadTab(activeTabId)}
        onToggleSidebar={(view) => {
          if (sidebarOpen && sidebarView === view) {
            setSidebarOpen(false);
          } else {
            setSidebarView(view);
            setSidebarOpen(true);
          }
        }}
        onToggleBookmarksBar={() => setShowBookmarksBar((s) => !s)}
      />
      {showBookmarksBar && <BookmarksBar onNavigate={(url) => navigateTab(activeTabId, url)} />}

      <div className="flex-1 relative flex">
        <Viewport activeTab={activeTab} updateTabInfo={updateTabInfo} onNavigate={(url) => navigateTab(activeTabId, url)} />
        {sidebarOpen && (
          <Sidebar
            view={sidebarView}
            onClose={() => setSidebarOpen(false)}
            onNavigate={(url) => navigateTab(activeTabId, url)}
          />
        )}
      </div>
    </div>
  );
}
