import { X, Plus } from "lucide-react";
import { Tab } from "@/pages/Browser";

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onTabClick: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
  onTabDuplicate: (id: string) => void;
}

export default function TabBar({ tabs, activeTabId, onTabClick, onTabClose, onNewTab, onTabDuplicate }: TabBarProps) {
  return (
    <div
      className="flex items-end select-none h-10"
      style={{ background: "#1C1B22", borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      data-testid="tab-bar"
    >
      {/* Firefox wordmark area */}
      <div className="flex items-center px-3 h-full flex-shrink-0">
        <span className="text-xs font-semibold" style={{ color: "#9060DF", letterSpacing: "0.04em" }}>
          Firefox
        </span>
        <span
          className="ml-1.5 text-[9px] px-1 py-0.5 font-semibold rounded"
          style={{ background: "rgba(144,96,223,0.2)", color: "#BFA0FF" }}
        >
          PRIVATE
        </span>
      </div>

      <div className="flex items-end flex-1 overflow-x-auto min-w-0" style={{ scrollbarWidth: "none" }}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              data-testid={`tab-${tab.id}`}
              className="group relative flex items-center gap-1.5 px-3 h-9 min-w-0 max-w-[200px] flex-shrink-0 cursor-pointer text-xs transition-all"
              style={{
                background: isActive ? "#2B2A33" : "transparent",
                color: isActive ? "#FBFBFE" : "rgba(251,251,254,0.55)",
                borderTop: isActive ? "2px solid #9060DF" : "2px solid transparent",
                borderRight: "1px solid rgba(255,255,255,0.06)",
              }}
              onClick={() => onTabClick(tab.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                onTabDuplicate(tab.id);
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(251,251,254,0.06)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              {tab.favicon ? (
                <img src={tab.favicon} alt="" className="w-3.5 h-3.5 flex-shrink-0" />
              ) : (
                <div
                  className="w-3.5 h-3.5 flex-shrink-0 flex items-center justify-center text-[7px] font-bold"
                  style={{ background: "rgba(144,96,223,0.25)", color: "#BFA0FF", borderRadius: "3px" }}
                >
                  {tab.title.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="truncate flex-1 min-w-0">{tab.title}</span>
              <button
                data-testid={`tab-close-${tab.id}`}
                className="flex-shrink-0 p-0.5 rounded transition-all"
                style={{ opacity: 0, color: "rgba(251,251,254,0.5)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "1";
                  (e.currentTarget as HTMLElement).style.color = "#FF6B6B";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "0";
                  (e.currentTarget as HTMLElement).style.color = "rgba(251,251,254,0.5)";
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      <button
        data-testid="button-new-tab"
        className="flex-shrink-0 flex items-center justify-center w-8 h-9 transition-colors"
        style={{ color: "rgba(251,251,254,0.5)" }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.color = "#FBFBFE";
          (e.currentTarget as HTMLElement).style.background = "rgba(251,251,254,0.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.color = "rgba(251,251,254,0.5)";
          (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
        onClick={onNewTab}
        title="New Tab (Ctrl+T)"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
