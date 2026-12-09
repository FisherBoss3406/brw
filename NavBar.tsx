import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Globe, Lock, Bookmark, BookmarkCheck, History, ShieldCheck } from "lucide-react";
import { Tab } from "@/pages/Browser";
import { useListBookmarks, useCreateBookmark, useDeleteBookmark, getListBookmarksQueryKey, useListHistory } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface NavBarProps {
  activeTab: Tab;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onToggleSidebar: (view: "history" | "bookmarks") => void;
  onToggleBookmarksBar: () => void;
}

function normalizeUrl(input: string): string {
  if (!input.trim()) return "newtab";
  if (input === "newtab") return "newtab";
  if (/^https?:\/\//i.test(input)) return input;
  if (input.includes(".") && !input.includes(" ")) return `https://${input}`;
  return `https://www.google.com/search?q=${encodeURIComponent(input)}`;
}

function displayUrl(url: string): string {
  if (!url || url === "newtab") return "";
  try {
    const parsed = new URL(url);
    return parsed.hostname + parsed.pathname + parsed.search;
  } catch {
    return url;
  }
}

const BTN = {
  base: "flex items-center justify-center w-7 h-7 rounded transition-colors",
  normal: { color: "rgba(251,251,254,0.6)" },
  hover: { color: "#FBFBFE", background: "rgba(251,251,254,0.1)" },
};

function NavBtn({ children, onClick, disabled, title, "data-testid": testId }: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  "data-testid"?: string;
}) {
  return (
    <button
      data-testid={testId}
      className={BTN.base}
      style={{ color: disabled ? "rgba(251,251,254,0.2)" : BTN.normal.color, cursor: disabled ? "default" : "pointer" }}
      onMouseEnter={(e) => {
        if (!disabled) {
          (e.currentTarget as HTMLElement).style.color = BTN.hover.color;
          (e.currentTarget as HTMLElement).style.background = BTN.hover.background;
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.color = disabled ? "rgba(251,251,254,0.2)" : BTN.normal.color;
        (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
      onClick={disabled ? undefined : onClick}
      title={title}
    >
      {children}
    </button>
  );
}

export default function NavBar({ activeTab, onNavigate, onBack, onForward, onReload, onToggleSidebar }: NavBarProps) {
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data: bookmarks = [] } = useListBookmarks();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const { data: history = [] } = useListHistory({ params: { limit: 20 } });

  const currentUrl = activeTab.url;
  const displayedUrl = displayUrl(currentUrl);
  const isHttps = currentUrl.startsWith("https://");
  const isHttp = currentUrl.startsWith("http://");
  const isBookmarked = bookmarks.some((b) => b.url === currentUrl);
  const canBack = activeTab.historyIndex > 0;
  const canForward = activeTab.historyIndex < activeTab.history.length - 1;

  useEffect(() => {
    if (!isFocused) setInputValue(displayedUrl);
  }, [currentUrl, isFocused, displayedUrl]);

  const handleFocus = () => {
    setIsFocused(true);
    setInputValue(currentUrl === "newtab" ? "" : currentUrl);
    setShowSuggestions(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setTimeout(() => setShowSuggestions(false), 150);
    setInputValue(displayedUrl);
  };

  const handleSubmit = () => {
    onNavigate(normalizeUrl(inputValue));
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") inputRef.current?.blur();
  };

  const toggleBookmark = () => {
    if (isBookmarked) {
      const bm = bookmarks.find((b) => b.url === currentUrl);
      if (bm) deleteBookmark.mutate({ id: bm.id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() }),
      });
    } else if (currentUrl && currentUrl !== "newtab") {
      createBookmark.mutate(
        { data: { url: currentUrl, title: activeTab.title } },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() }) }
      );
    }
  };

  const suggestions = [
    ...bookmarks.filter((b) => inputValue && b.url.toLowerCase().includes(inputValue.toLowerCase())).slice(0, 3)
      .map((b) => ({ url: b.url, label: b.title, type: "bookmark" as const })),
    ...history.filter((h) => inputValue && h.url.toLowerCase().includes(inputValue.toLowerCase())).slice(0, 4)
      .map((h) => ({ url: h.url, label: h.title, type: "history" as const })),
  ];

  return (
    <div
      className="flex items-center gap-1 px-2 h-11 relative"
      style={{ background: "#2B2A33", borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      data-testid="nav-bar"
    >
      <NavBtn data-testid="button-back" onClick={onBack} disabled={!canBack} title="Back">
        <ArrowLeft className="w-4 h-4" />
      </NavBtn>
      <NavBtn data-testid="button-forward" onClick={onForward} disabled={!canForward} title="Forward">
        <ArrowRight className="w-4 h-4" />
      </NavBtn>
      <NavBtn
        data-testid="button-reload"
        onClick={onReload}
        title="Reload (Ctrl+R)"
      >
        <RotateCw className={`w-4 h-4 ${activeTab.isLoading ? "animate-spin" : ""}`} style={activeTab.isLoading ? { color: "#9060DF" } : {}} />
      </NavBtn>

      {/* Address bar */}
      <div className="relative flex-1 mx-1">
        <div
          className="flex items-center gap-2 px-3 py-1.5 transition-all"
          style={{
            background: isFocused ? "#42414D" : "rgba(251,251,254,0.07)",
            border: isFocused ? "1px solid #9060DF" : "1px solid rgba(255,255,255,0.1)",
            borderRadius: "6px",
          }}
        >
          <span className="flex-shrink-0">
            {isHttps
              ? <Lock className="w-3 h-3" style={{ color: "#54FFBD" }} />
              : isHttp
                ? <Globe className="w-3 h-3" style={{ color: "#FFBD4F" }} />
                : <Globe className="w-3 h-3" style={{ color: "rgba(251,251,254,0.4)" }} />
            }
          </span>
          <input
            ref={inputRef}
            data-testid="input-address"
            type="text"
            className="flex-1 bg-transparent text-sm outline-none min-w-0"
            style={{ color: "#FBFBFE" }}
            value={isFocused ? inputValue : displayedUrl}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder="Search or enter address"
            spellCheck={false}
          />
          <ShieldCheck className="w-3 h-3 flex-shrink-0" style={{ color: "#9060DF" }} title="Private Browsing" />
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div
            className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden"
            style={{ background: "#38373F", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}
          >
            {suggestions.map((s, i) => (
              <button
                key={i}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 truncate transition-colors"
                style={{ color: "rgba(251,251,254,0.75)" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(144,96,223,0.15)"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
                onMouseDown={() => {
                  onNavigate(s.url);
                  setShowSuggestions(false);
                  inputRef.current?.blur();
                }}
              >
                <span style={{ color: s.type === "bookmark" ? "#FFBD4F" : "#9060DF" }}>
                  {s.type === "bookmark" ? "★" : "↺"}
                </span>
                <span className="truncate">{s.label || s.url}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right buttons */}
      <NavBtn
        data-testid="button-bookmark"
        onClick={toggleBookmark}
        title={isBookmarked ? "Remove Bookmark" : "Bookmark This Page"}
      >
        {isBookmarked
          ? <BookmarkCheck className="w-4 h-4" style={{ color: "#FFBD4F" }} />
          : <Bookmark className="w-4 h-4" />}
      </NavBtn>
      <NavBtn data-testid="button-bookmarks-list" onClick={() => onToggleSidebar("bookmarks")} title="Bookmarks">
        <Bookmark className="w-4 h-4" />
      </NavBtn>
      <NavBtn data-testid="button-history" onClick={() => onToggleSidebar("history")} title="History">
        <History className="w-4 h-4" />
      </NavBtn>
    </div>
  );
}
