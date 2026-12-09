import { X, Trash2 } from "lucide-react";
import { useListBookmarks, useListHistory, useDeleteBookmark, useClearHistory, getListBookmarksQueryKey, getListHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface SidebarProps {
  view: "history" | "bookmarks";
  onClose: () => void;
  onNavigate: (url: string) => void;
}

export default function Sidebar({ view, onClose, onNavigate }: SidebarProps) {
  const queryClient = useQueryClient();
  const { data: bookmarks = [], isLoading: bmLoading } = useListBookmarks();
  const { data: history = [], isLoading: histLoading } = useListHistory({ params: { limit: 100 } });
  const deleteBookmark = useDeleteBookmark();
  const clearHistory = useClearHistory();

  const handleClearHistory = () => {
    clearHistory.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListHistoryQueryKey() }),
    });
  };

  const handleDeleteBookmark = (id: number) => {
    deleteBookmark.mutate({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() }),
    });
  };

  return (
    <div className="w-72 flex-shrink-0 bg-[hsl(228,10%,9%)] border-l border-border flex flex-col" data-testid="sidebar">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-sm font-medium text-foreground capitalize">{view}</span>
        <div className="flex items-center gap-1">
          {view === "history" && (
            <button
              data-testid="button-clear-history"
              className="p-1 text-muted-foreground hover:text-destructive transition-colors"
              onClick={handleClearHistory}
              title="Clear History"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            data-testid="button-close-sidebar"
            className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            onClick={onClose}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {view === "bookmarks" && (
          <>
            {bmLoading && <div className="px-3 py-4 text-xs text-muted-foreground">Loading...</div>}
            {!bmLoading && bookmarks.length === 0 && (
              <div className="px-3 py-6 text-xs text-muted-foreground text-center">No bookmarks saved yet.</div>
            )}
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="group flex items-center gap-2 px-3 py-2 hover:bg-accent transition-colors"
              >
                <button
                  data-testid={`sidebar-bookmark-${bm.id}`}
                  className="flex-1 text-left min-w-0"
                  onClick={() => onNavigate(bm.url)}
                >
                  <p className="text-xs text-foreground truncate">{bm.title || bm.url}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{bm.url}</p>
                </button>
                <button
                  data-testid={`button-delete-bookmark-${bm.id}`}
                  className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                  onClick={() => handleDeleteBookmark(bm.id)}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </>
        )}

        {view === "history" && (
          <>
            {histLoading && <div className="px-3 py-4 text-xs text-muted-foreground">Loading...</div>}
            {!histLoading && history.length === 0 && (
              <div className="px-3 py-6 text-xs text-muted-foreground text-center">No browsing history yet.</div>
            )}
            {history.map((entry) => (
              <button
                key={entry.id}
                data-testid={`sidebar-history-${entry.id}`}
                className="w-full text-left flex flex-col gap-0.5 px-3 py-2 hover:bg-accent transition-colors"
                onClick={() => onNavigate(entry.url)}
              >
                <span className="text-xs text-foreground truncate">{entry.title || entry.url}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground/50">
                    {new Date(entry.visitedAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">{entry.url}</span>
                </div>
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
