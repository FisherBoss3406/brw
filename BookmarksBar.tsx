import { useListBookmarks } from "@workspace/api-client-react";

interface BookmarksBarProps {
  onNavigate: (url: string) => void;
}

export default function BookmarksBar({ onNavigate }: BookmarksBarProps) {
  const { data: bookmarks = [] } = useListBookmarks();

  return (
    <div className="flex items-center gap-1 px-2 h-7 bg-[hsl(228,10%,9%)] border-b border-border overflow-x-auto scrollbar-none" data-testid="bookmarks-bar">
      {bookmarks.length === 0 && (
        <span className="text-xs text-muted-foreground px-1">No bookmarks yet. Click the bookmark icon to save a page.</span>
      )}
      {bookmarks.map((bm) => (
        <button
          key={bm.id}
          data-testid={`bookmark-${bm.id}`}
          className="flex items-center gap-1 px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent whitespace-nowrap transition-colors"
          onClick={() => onNavigate(bm.url)}
          title={bm.url}
        >
          {bm.favicon ? (
            <img src={bm.favicon} alt="" className="w-3 h-3 flex-shrink-0" />
          ) : (
            <span className="w-3 h-3 flex-shrink-0 text-[8px] flex items-center justify-center bg-muted text-muted-foreground">
              {(bm.title || bm.url).charAt(0).toUpperCase()}
            </span>
          )}
          <span>{bm.title || bm.url}</span>
        </button>
      ))}
    </div>
  );
}
