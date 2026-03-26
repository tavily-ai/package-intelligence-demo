import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ShieldAlert,
  Wrench,
  ArrowLeftRight,
  Users,
  Scale,
  Github,
  Check,
  AlertCircle,
  Loader2,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { CategoriesState, CategoryKey, CATEGORY_LABELS } from "../types";
import CategoryCard from "./CategoryCard";
import Overview from "./Overview";
import Security from "./Security";
import Maintenance from "./Maintenance";
import Alternatives from "./Alternatives";
import Community from "./Community";
import Licensing from "./Licensing";
import GitHubMetrics from "./GitHubMetrics";

interface Props {
  categories: CategoriesState;
  packageName: string;
  ecosystem: string;
  onNewSearch?: () => void;
}

const TABS: {
  key: CategoryKey;
  icon: React.ElementType;
  component: React.ComponentType<{ data: Record<string, any> }>;
}[] = [
  { key: "overview", icon: BookOpen, component: Overview },
  { key: "security", icon: ShieldAlert, component: Security },
  { key: "maintenance", icon: Wrench, component: Maintenance },
  { key: "alternatives", icon: ArrowLeftRight, component: Alternatives },
  { key: "community", icon: Users, component: Community },
  { key: "licensing", icon: Scale, component: Licensing },
  { key: "github_data", icon: Github, component: GitHubMetrics },
];

function isHttpUrl(s: string) {
  return /^https?:\/\//i.test(s.trim());
}

function StatusDot({ status }: { status: string }) {
  if (status === "completed")
    return <Check className="w-3 h-3 text-emerald-600" />;
  if (status === "error")
    return <AlertCircle className="w-3 h-3 text-red-500" />;
  if (status === "in_progress")
    return <Loader2 className="w-3 h-3 text-accent-500 animate-spin" />;
  return <div className="w-1.5 h-1.5 rounded-full bg-ink-500" />;
}

export default function ResultsDashboard({ categories, packageName, ecosystem, onNewSearch }: Props) {
  const [activeTab, setActiveTab] = useState<CategoryKey>("overview");
  const prevCompletedRef = useRef<Set<CategoryKey>>(new Set());

  // Auto-switch logic:
  // 1. When a category completes, switch to it
  // 2. If nothing completed yet, switch to the first in_progress tab
  useEffect(() => {
    const prevCompleted = prevCompletedRef.current;
    let switchedToComplete = false;
    for (const tab of TABS) {
      const state = categories[tab.key];
      if (state.status === "completed" && !prevCompleted.has(tab.key)) {
        setActiveTab(tab.key);
        prevCompleted.add(tab.key);
        switchedToComplete = true;
      }
    }
    // If nothing new completed, and the active tab is still pending, switch to first active
    if (!switchedToComplete) {
      const currentState = categories[activeTab];
      if (currentState.status === "pending") {
        const firstActive = TABS.find((t) => categories[t.key].status === "in_progress");
        if (firstActive) {
          setActiveTab(firstActive.key);
        }
      }
    }
  }, [categories, activeTab]);

  const completedCount = Object.values(categories).filter(
    (c) => c.status === "completed"
  ).length;

  const activeState = categories[activeTab];
  const ActiveComp = TABS.find((t) => t.key === activeTab)!.component;

  const overviewData = (categories.overview?.data || {}) as Record<string, unknown>;
  const repoRaw =
    typeof overviewData.repo_url === "string" ? overviewData.repo_url.trim() : "";
  const registryRaw =
    typeof overviewData.registry_url === "string"
      ? overviewData.registry_url.trim()
      : "";
  const headerRepoUrl = repoRaw && isHttpUrl(repoRaw) ? repoRaw : "";
  const headerRegistryUrl =
    registryRaw && isHttpUrl(registryRaw) ? registryRaw : "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="mt-10 w-full min-w-0"
    >
      {/* Section header */}
      <div className="mb-5 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="font-display max-w-full break-words text-xl text-ink-100">
            {headerRepoUrl ? (
              <a
                href={headerRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1.5 break-words text-inherit transition-colors hover:text-accent-400 hover:underline"
                aria-label={`${packageName} (opens repository in a new tab)`}
              >
                <span className="break-words">{packageName}</span>
                <ExternalLink
                  className="h-4 w-4 shrink-0 text-accent-400/90 opacity-90"
                  aria-hidden
                />
              </a>
            ) : (
              packageName
            )}
          </h2>
          {headerRegistryUrl && (
            <a
              href={headerRegistryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-normal text-accent-400 hover:underline"
            >
              Package registry
              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden />
            </a>
          )}
          {ecosystem && (
            <span className="shrink-0 text-[11px] font-mono text-accent-400 bg-accent-400/10 px-2 py-0.5 rounded-md border border-accent-400/20">
              {ecosystem}
            </span>
          )}
          <span className="shrink-0 text-xs text-ink-500 font-mono">
            {completedCount}/{TABS.length} categories
          </span>
        </div>
        {onNewSearch && (
          <button
            onClick={onNewSearch}
            className="flex shrink-0 items-center gap-1.5 self-start rounded-lg px-3 py-1.5 text-[12px] font-medium text-ink-400 transition-all hover:bg-white/20 hover:text-ink-200 glass-subtle cursor-pointer sm:self-auto"
          >
            <RotateCcw className="w-3 h-3" />
            New Search
          </button>
        )}
      </div>

      <div className="flex w-full min-w-0 flex-col lg:flex-row lg:items-stretch">
        {/* Tab bar: scroll horizontally on small screens; vertical rail on lg */}
        <nav
          aria-label="Report sections"
          className="mb-0 flex min-w-0 gap-1 overflow-x-auto overflow-y-hidden border-b border-white/40 pb-1 [scrollbar-width:thin] lg:mb-0 lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:border-b-0 lg:border-r lg:border-white/40 lg:pb-2 lg:pr-3"
        >
          {TABS.map((tab) => {
            const state = categories[tab.key];
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const isReady =
              state.status === "completed" || state.status === "in_progress";

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`
                  group relative flex shrink-0 cursor-pointer items-center gap-2 rounded-t-lg px-3 py-2.5 text-left text-sm font-medium transition-all
                  sm:px-4 sm:py-3
                  lg:w-full lg:shrink-0 lg:rounded-l-xl lg:rounded-r-none lg:py-2.5
                  max-lg:whitespace-nowrap
                  ${
                    isActive
                      ? "glass text-ink-100 max-lg:-mb-px max-lg:!rounded-b-none max-lg:!border-b-transparent lg:z-[1] lg:shadow-sm"
                      : isReady
                      ? "text-ink-400 hover:bg-white/20 hover:text-ink-200 lg:rounded-l-xl lg:rounded-r-none"
                      : "text-ink-500 hover:bg-white/10 hover:text-ink-400 lg:rounded-l-xl lg:rounded-r-none"
                  }
                `}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1 leading-snug lg:whitespace-normal">
                  {CATEGORY_LABELS[tab.key]}
                </span>
                <span className="shrink-0">
                  <StatusDot status={state.status} />
                </span>
              </button>
            );
          })}
        </nav>

        {/* Tab content */}
        <div
          className="glass min-h-[300px] min-w-0 flex-1 overflow-hidden rounded-2xl max-lg:!rounded-t-none max-lg:rounded-tr-2xl max-lg:!border-t-0 lg:!rounded-l-none lg:!rounded-r-2xl lg:!rounded-bl-2xl lg:!rounded-tl-none lg:!border-l-0"
        >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <CategoryCard
              title={CATEGORY_LABELS[activeTab]}
              icon={
                (() => {
                  const Icon = TABS.find((t) => t.key === activeTab)!.icon;
                  return <Icon className="w-5 h-5" />;
                })()
              }
              state={activeState}
              delay={0}
              embedded
            >
              <ActiveComp data={activeState.data || {}} />
            </CategoryCard>
          </motion.div>
        </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
