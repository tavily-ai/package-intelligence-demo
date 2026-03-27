import { useState, useCallback, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import Header from "./components/Header";
import SearchForm from "./components/SearchForm";
import ProgressTracker from "./components/ProgressTracker";
import ResultsDashboard from "./components/ResultsDashboard";
import {
  CategoriesState,
  CategoryKey,
  initialCategoriesState,
} from "./types";
import { mergeGithubEnrichment } from "./mergeGithubEnrichment";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [categories, setCategories] = useState<CategoriesState>(
    initialCategoriesState()
  );
  const [isResearching, setIsResearching] = useState(false);
  const [packageName, setPackageName] = useState("");
  const [ecosystem, setEcosystem] = useState("");
  const [hasResults, setHasResults] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleSearch = useCallback(
    async (name: string, eco: string) => {
      // Reset state
      setCategories(initialCategoriesState());
      setIsResearching(true);
      setPackageName(name);
      setEcosystem(eco);
      setHasResults(false);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(`${API_URL}/api/research/stream`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            package_name: name,
            ecosystem: eco || undefined,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(response.statusText || "Request failed");
        }
        if (!response.body) {
          throw new Error("No response body");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const event = JSON.parse(line.slice(6));
                handleEvent(event);
              } catch {
                // skip malformed lines
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Stream error:", err);
        }
      } finally {
        setIsResearching(false);
      }
    },
    []
  );

  const handleEvent = useCallback((event: any) => {
    const rawCat = event.category as string | undefined;

    switch (event.type) {
      case "start":
        break;

      case "progress":
        if (rawCat === "github_data") break;
        if (rawCat) {
          const cat = rawCat as CategoryKey;
          setCategories((prev) => ({
            ...prev,
            [cat]: {
              ...prev[cat],
              status: "in_progress" as const,
              progressMessage: event.message || "",
              phase: event.phase || prev[cat].phase,
              queries: event.queries?.length
                ? [...new Set([...prev[cat].queries, ...event.queries])]
                : prev[cat].queries,
            },
          }));
        }
        break;

      case "sources_found":
        if (rawCat === "github_data") break;
        if (rawCat) {
          const cat = rawCat as CategoryKey;
          setCategories((prev) => ({
            ...prev,
            [cat]: {
              ...prev[cat],
              sources: [
                ...prev[cat].sources,
                ...(event.sources || []),
              ],
            },
          }));
        }
        break;

      case "category_complete":
        if (rawCat === "github_data") {
          setCategories((prev) =>
            mergeGithubEnrichment(prev, event.data || {}, event.sources || [])
          );
          setHasResults(true);
          break;
        }
        if (rawCat) {
          const cat = rawCat as CategoryKey;
          setCategories((prev) => ({
            ...prev,
            [cat]: {
              status: "completed" as const,
              data: event.data || {},
              sources: event.sources || prev[cat].sources,
              progressMessage: "",
              phase: null,
              queries: prev[cat].queries,
            },
          }));
          setHasResults(true);
        }
        break;

      case "error":
        if (rawCat && rawCat !== "github_data") {
          const cat = rawCat as CategoryKey;
          setCategories((prev) => ({
            ...prev,
            [cat]: {
              ...prev[cat],
              status: "error" as const,
              progressMessage: event.message || "An error occurred",
            },
          }));
        }
        break;

      case "complete":
        break;
    }
  }, []);

  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setIsResearching(false);
  }, []);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    setIsResearching(false);
    setCategories(initialCategoriesState());
    setPackageName("");
    setEcosystem("");
    setHasResults(false);
  }, []);

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: "var(--color-background)" }}
    >
      {/* Background image layer */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/tavily_landscapes_edited_11.webp)',
          opacity: 0.7,
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />
      {/* Top gradient fade */}
      <div
        className="fixed inset-x-0 top-0 z-0 h-48 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, var(--color-background), transparent)',
          transform: 'translateZ(0)',
        }}
      />
      {/* Bottom gradient fade */}
      <div
        className="fixed inset-x-0 bottom-0 z-0 h-48 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, var(--color-background), transparent)',
          transform: 'translateZ(0)',
        }}
      />

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl px-6 py-8">
        <Header />

        <div className="mt-10">
          <SearchForm
            onSearch={handleSearch}
            isLoading={isResearching}
            onCancel={handleCancel}
          />
        </div>

        <AnimatePresence mode="wait">
          {isResearching && (
            <ProgressTracker
              key="progress"
              categories={categories}
              packageName={packageName}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(isResearching || hasResults) && (
            <ResultsDashboard
              key="results"
              categories={categories}
              packageName={packageName}
              ecosystem={ecosystem}
              onNewSearch={hasResults && !isResearching ? handleReset : undefined}
            />
          )}
        </AnimatePresence>

        {/* Powered by Tavily */}
        <div className="mt-12 mb-4 text-center">
          <span className="text-[11px] text-ink-500 font-medium tracking-wide">
            Powered by{" "}
            <a
              href="https://tavily.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-500 hover:text-accent-400 transition-colors font-semibold"
            >
              Tavily
            </a>
            {" "}Research API
          </span>
        </div>
      </div>
    </div>
  );
}
