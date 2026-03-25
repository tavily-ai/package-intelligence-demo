import { useState } from "react";
import { motion } from "framer-motion";
import { Package, Layers, X, Sparkles } from "lucide-react";

const ECOSYSTEMS = [
  "",
  "npm",
  "PyPI",
  "crates.io",
  "Go modules",
  "Maven",
  "RubyGems",
  "NuGet",
];

const EXAMPLES: { name: string; ecosystem: string; label?: string }[] = [
  { name: "zod", ecosystem: "npm" },
  { name: "LangChain", ecosystem: "PyPI" },
  { name: "left-pad", ecosystem: "npm", label: "left-pad" },
  { name: "tokio", ecosystem: "crates.io" },
  { name: "FastAPI", ecosystem: "PyPI" },
];

interface Props {
  onSearch: (packageName: string, ecosystem: string) => void;
  isLoading: boolean;
  onCancel: () => void;
}

export default function SearchForm({ onSearch, isLoading, onCancel }: Props) {
  const [packageName, setPackageName] = useState("");
  const [ecosystem, setEcosystem] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (packageName.trim()) {
      onSearch(packageName.trim(), ecosystem);
    }
  };

  const handleExample = (ex: (typeof EXAMPLES)[0]) => {
    setPackageName(ex.name);
    setEcosystem(ex.ecosystem);
    onSearch(ex.name, ex.ecosystem);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Package name input */}
        <div className="relative flex-1">
          <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 z-10" />
          <input
            type="text"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            placeholder="Package name (e.g. zod, LangChain, tokio)"
            className="w-full pl-11 pr-4 py-3.5 glass-input rounded-xl text-ink-100 placeholder:text-ink-500 font-body text-[15px] focus:outline-none focus:border-accent-400 focus:ring-1 focus:ring-accent-400/30 transition-all"
            disabled={isLoading}
          />
        </div>

        {/* Ecosystem dropdown */}
        <div className="relative sm:w-52">
          <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 pointer-events-none z-10" />
          <select
            value={ecosystem}
            onChange={(e) => setEcosystem(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 glass-input rounded-xl text-ink-100 font-body text-[15px] focus:outline-none focus:border-accent-400 focus:ring-1 focus:ring-accent-400/30 transition-all appearance-none cursor-pointer"
            disabled={isLoading}
          >
            <option value="">Any ecosystem</option>
            {ECOSYSTEMS.filter(Boolean).map((eco) => (
              <option key={eco} value={eco}>
                {eco}
              </option>
            ))}
          </select>
        </div>

        {/* Action button */}
        {isLoading ? (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3.5 glass-button text-ink-300 rounded-xl font-medium text-[15px] transition-all flex items-center gap-2 shrink-0"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
        ) : (
          <button
            type="submit"
            disabled={!packageName.trim()}
            className={`px-8 py-3.5 rounded-xl font-semibold text-[15px] transition-all duration-300 shrink-0 ${
              packageName.trim()
                ? "glass-button-active text-ink-200"
                : "glass-input text-ink-500 cursor-default"
            }`}
          >
            Analyze
          </button>
        )}
      </div>

      {/* Example queries */}
      {!isLoading && (
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="flex items-center gap-1.5 text-[11px] text-ink-500 font-medium uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            Try
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.name}
              type="button"
              onClick={() => handleExample(ex)}
              className="px-2.5 py-1 rounded-lg text-[12px] font-mono text-ink-400 hover:text-ink-200 glass-subtle hover:bg-white/20 transition-all cursor-pointer"
            >
              {ex.label || ex.name}
              <span className="text-ink-500 ml-1 text-[10px]">{ex.ecosystem}</span>
            </button>
          ))}
        </div>
      )}
    </motion.form>
  );
}
