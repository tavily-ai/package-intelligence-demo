import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ShieldAlert,
  Wrench,
  ArrowLeftRight,
  Users,
  Scale,
  Check,
  AlertCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { CategoriesState, CategoryKey, CATEGORY_LABELS } from "../types";
import CategoryCard from "./CategoryCard";
import Overview from "./Overview";
import Security from "./Security";
import Maintenance from "./Maintenance";
import Alternatives from "./Alternatives";
import Community from "./Community";
import Licensing from "./Licensing";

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
];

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

  // Auto-switch to the latest completed tab as results stream in
  useEffect(() => {
    const prevCompleted = prevCompletedRef.current;
    for (const tab of TABS) {
      const state = categories[tab.key];
      if (state.status === "completed" && !prevCompleted.has(tab.key)) {
        setActiveTab(tab.key);
        prevCompleted.add(tab.key);
      }
    }
  }, [categories]);

  const completedCount = Object.values(categories).filter(
    (c) => c.status === "completed"
  ).length;

  const activeState = categories[activeTab];
  const ActiveComp = TABS.find((t) => t.key === activeTab)!.component;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="mt-10"
    >
      {/* Section header */}
      <div className="flex items-center gap-3 mb-5">
        <h2 className="font-display text-xl text-ink-100">{packageName}</h2>
        {ecosystem && (
          <span className="text-[11px] font-mono text-accent-400 bg-accent-400/10 px-2 py-0.5 rounded-md border border-accent-400/20">
            {ecosystem}
          </span>
        )}
        <span className="text-xs text-ink-500 font-mono">
          {completedCount}/{TABS.length} categories
        </span>
        {onNewSearch && (
          <button
            onClick={onNewSearch}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-ink-400 hover:text-ink-200 glass-subtle hover:bg-white/20 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            New Search
          </button>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 mb-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.4)' }}>
        {TABS.map((tab) => {
          const state = categories[tab.key];
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          const isReady =
            state.status === "completed" || state.status === "in_progress";

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                group relative flex items-center gap-2 px-4 py-3 text-sm font-medium
                transition-all rounded-t-lg cursor-pointer
                ${
                  isActive
                    ? "glass text-ink-100 -mb-px !border-b-transparent !rounded-b-none"
                    : isReady
                    ? "text-ink-400 hover:text-ink-200 hover:bg-white/20"
                    : "text-ink-500 hover:text-ink-400 hover:bg-white/10"
                }
              `}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">
                {CATEGORY_LABELS[tab.key]}
              </span>
              <StatusDot status={state.status} />
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="glass !rounded-t-none !rounded-b-2xl rounded-tr-2xl overflow-hidden min-h-[300px] !border-t-0">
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
    </motion.div>
  );
}
