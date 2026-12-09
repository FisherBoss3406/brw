import { useState } from "react";
import { Search, ShieldCheck } from "lucide-react";

interface NewTabPageProps {
  onNavigate: (url: string) => void;
}

const QUICK_LINKS = [
  { label: "GitHub", url: "https://github.com", icon: "GH" },
  { label: "YouTube", url: "https://youtube.com", icon: "YT" },
  { label: "Reddit", url: "https://reddit.com", icon: "RD" },
  { label: "MDN", url: "https://developer.mozilla.org", icon: "MDN" },
  { label: "Google", url: "https://google.com", icon: "G" },
  { label: "Wikipedia", url: "https://wikipedia.org", icon: "WP" },
  { label: "Hacker News", url: "https://news.ycombinator.com", icon: "HN" },
  { label: "Stack Overflow", url: "https://stackoverflow.com", icon: "SO" },
];

export default function NewTabPage({ onNavigate }: NewTabPageProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (/^https?:\/\//i.test(query) || (query.includes(".") && !query.includes(" "))) {
      onNavigate(query.startsWith("http") ? query : `https://${query}`);
    } else {
      onNavigate(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-start overflow-auto px-8"
      style={{ background: "linear-gradient(160deg, #20123A 0%, #1C1B22 60%)", paddingTop: "72px" }}
      data-testid="new-tab-page"
    >
      <div className="w-full max-w-2xl">
        {/* Private Browsing Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ background: "rgba(144,96,223,0.18)", border: "1.5px solid rgba(144,96,223,0.35)" }}
          >
            <ShieldCheck className="w-8 h-8" style={{ color: "#9060DF" }} />
          </div>
          <h1 className="text-2xl font-semibold text-white mb-1">Private Browsing</h1>
          <p className="text-sm text-center max-w-sm" style={{ color: "rgba(251,251,254,0.55)" }}>
            Firefox won't remember any history from this session. Your activity stays on this device only.
          </p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "rgba(251,251,254,0.4)" }} />
          <input
            data-testid="input-search"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or enter address"
            className="w-full pl-10 pr-4 py-3 text-sm outline-none text-white"
            style={{
              background: "rgba(251,251,254,0.08)",
              border: "1px solid rgba(144,96,223,0.4)",
              borderRadius: "6px",
            }}
            onFocus={(e) => (e.currentTarget.style.border = "1px solid #9060DF")}
            onBlur={(e) => (e.currentTarget.style.border = "1px solid rgba(144,96,223,0.4)")}
          />
        </form>

        {/* Quick links */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginBottom: "32px" }}>
          {QUICK_LINKS.map((link) => (
            <button
              key={link.url}
              data-testid={`quick-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className="flex flex-col items-center gap-2 py-3 px-2 text-center transition-all group"
              style={{
                background: "rgba(251,251,254,0.05)",
                border: "1px solid rgba(251,251,254,0.08)",
                borderRadius: "6px",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(144,96,223,0.15)";
                (e.currentTarget as HTMLElement).style.border = "1px solid rgba(144,96,223,0.4)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(251,251,254,0.05)";
                (e.currentTarget as HTMLElement).style.border = "1px solid rgba(251,251,254,0.08)";
              }}
              onClick={() => onNavigate(link.url)}
            >
              <div
                className="w-9 h-9 flex items-center justify-center text-xs font-bold"
                style={{ background: "rgba(144,96,223,0.2)", borderRadius: "4px", color: "#BFA0FF" }}
              >
                {link.icon}
              </div>
              <span className="text-xs truncate w-full text-center" style={{ color: "rgba(251,251,254,0.7)" }}>
                {link.label}
              </span>
            </button>
          ))}
        </div>

        {/* Privacy notice */}
        <div
          className="flex items-start gap-3 px-4 py-3 text-xs"
          style={{
            background: "rgba(144,96,223,0.08)",
            border: "1px solid rgba(144,96,223,0.2)",
            borderRadius: "6px",
            color: "rgba(251,251,254,0.5)",
          }}
        >
          <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#9060DF" }} />
          <span>
            Firefox Private Browsing blocks trackers, doesn't save your history, and forgets cookies when you close this session.
          </span>
        </div>
      </div>
    </div>
  );
}
