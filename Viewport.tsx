import { useRef, useEffect, useState } from "react";
import { Tab } from "@/pages/Browser";
import NewTabPage from "@/components/NewTabPage";

interface ViewportProps {
  activeTab: Tab;
  updateTabInfo: (id: string, info: Partial<Tab>) => void;
  onNavigate: (url: string) => void;
}

export default function Viewport({ activeTab, updateTabInfo, onNavigate }: ViewportProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const prevUrlRef = useRef<string>("");

  const isNewTab = !activeTab.url || activeTab.url === "newtab";
  const proxyUrl = isNewTab ? "" : `/api/proxy?url=${encodeURIComponent(activeTab.url)}`;

  useEffect(() => {
    if (activeTab.url !== prevUrlRef.current && !isNewTab) {
      prevUrlRef.current = activeTab.url;
      setLoadingProgress(10);
      updateTabInfo(activeTab.id, { isLoading: true });
      const timer = setTimeout(() => setLoadingProgress(60), 300);
      return () => clearTimeout(timer);
    }
    if (isNewTab) {
      updateTabInfo(activeTab.id, { isLoading: false, title: "New Tab" });
    }
  }, [activeTab.url, activeTab.id, isNewTab]);

  const handleIframeLoad = () => {
    setLoadingProgress(100);
    let title = "New Tab";
    try {
      title = new URL(activeTab.url).hostname;
    } catch {
      title = activeTab.url;
    }

    updateTabInfo(activeTab.id, { isLoading: false, title });
    setTimeout(() => setLoadingProgress(0), 400);
  };

  return (
    <div className="flex-1 relative overflow-hidden bg-white" data-testid="viewport">
      {loadingProgress > 0 && (
        <div className="absolute top-0 left-0 right-0 z-10 h-[2px]" style={{ background: "rgba(144,96,223,0.25)" }}>
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${loadingProgress}%`, background: "#9060DF" }}
          />
        </div>
      )}
      {isNewTab ? (
        <NewTabPage onNavigate={onNavigate} />
      ) : (
        <iframe
          ref={iframeRef}
          src={proxyUrl}
          className="w-full h-full border-none"
          title={activeTab.title}
          onLoad={handleIframeLoad}
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
          data-testid="iframe-viewport"
        />
      )}
    </div>
  );
}
