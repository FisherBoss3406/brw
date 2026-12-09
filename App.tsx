import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
        <h1>Browser</h1>
        <p>App deployed on Render.</p>
      </main>
    </QueryClientProvider>
  );
}

export default App;
