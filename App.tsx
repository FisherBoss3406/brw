import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

const DEFAULT_HTML = `<!DOCTYPE html>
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
    <h1>Private Mini-Sandbox</h1>
    <p id="msg">Edit the code on the left and click Run.</p>
    <button onclick="document.getElementById('msg').textContent = 'Running locally in RAM!'">
      Click Me
    </button>
  </body>
</html>`;

function MiniWorkspace() {
  const [code, setCode] = useState<string>(DEFAULT_HTML);
  const [previewDoc, setPreviewDoc] = useState<string>(DEFAULT_HTML);

  const handleReset = () => {
    setCode(DEFAULT_HTML);
    setPreviewDoc(DEFAULT_HTML);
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
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 16px",
          background: "#111827",
          borderBottom: "1px solid #1f2937",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: "15px" }}>
          Private Code Sandbox (In-Memory Only)
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "7px 12px",
              borderRadius: "6px",
              border: "1px solid #374151",
              background: "#1f2937",
              color: "#e5e7eb",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            Reset / Clear
          </button>
          <button
            type="button"
            onClick={() => setPreviewDoc(code)}
            style={{
              padding: "7px 16px",
              borderRadius: "6px",
              border: "none",
              background: "#22c55e",
              color: "#052e16",
              fontWeight: 700,
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            ▶ Run
          </button>
        </div>
      </div>

      {/* Split Editor + Live Preview */}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          style={{
            flex: 1,
            padding: "16px",
            background: "#0f172a",
            color: "#e2e8f0",
            border: "none",
            borderRight: "1px solid #1f2937",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "13px",
            lineHeight: 1.5,
            resize: "none",
            outline: "none",
          }}
        />
        <iframe
          title="Live Preview"
          srcDoc={previewDoc}
          sandbox="allow-scripts"
          style={{
            flex: 1,
            border: "none",
            background: "#ffffff",
          }}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MiniWorkspace />
    </QueryClientProvider>
  );
}
