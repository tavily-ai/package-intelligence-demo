import { motion } from "framer-motion";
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
  Search,
  Brain,
  FileText,
  Lightbulb,
} from "lucide-react";
import {
  CategoriesState,
  CategoryKey,
  CategoryStatus,
  ResearchPhase,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
} from "../types";

const CATEGORY_ICONS: Record<CategoryKey, React.ElementType> = {
  overview: BookOpen,
  security: ShieldAlert,
  maintenance: Wrench,
  alternatives: ArrowLeftRight,
  community: Users,
  licensing: Scale,
  github_data: Github,
};

const PHASE_CONFIG: Record<ResearchPhase, { icon: React.ElementType; label: string; color: string }> = {
  planning:   { icon: Lightbulb, label: "Planning",   color: "text-blue-400" },
  searching:  { icon: Search,    label: "Searching",  color: "text-amber-400" },
  analyzing:  { icon: Brain,     label: "Analyzing",  color: "text-purple-400" },
  generating: { icon: FileText,  label: "Generating", color: "text-emerald-400" },
};

function StatusIcon({ status }: { status: CategoryStatus }) {
  if (status === "completed")
    return <Check className="w-3.5 h-3.5 text-emerald-500" />;
  if (status === "error")
    return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
  if (status === "in_progress")
    return <Loader2 className="w-3.5 h-3.5 text-accent-500 animate-spin" />;
  return <div className="w-2 h-2 rounded-full bg-ink-700" />;
}

interface Props {
  categories: CategoriesState;
  packageName: string;
}

export default function ProgressTracker({ categories, packageName }: Props) {
  const totalSources = CATEGORY_ORDER.reduce(
    (sum, key) => sum + categories[key].sources.length, 0
  );
  const completedCount = CATEGORY_ORDER.filter(
    (key) => categories[key].status === "completed"
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mt-8"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-dot" />
        <span className="text-sm text-ink-300 font-medium">
          Analyzing{" "}
          <span className="text-ink-100 font-display italic">{packageName}</span>
        </span>
        <span className="text-[11px] text-ink-500 font-mono ml-auto">
          {completedCount}/{CATEGORY_ORDER.length} complete
          {totalSources > 0 && ` · ${totalSources} sources`}
        </span>
      </div>

      {/* Compact category cards — fixed height, no query/source details */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
        {CATEGORY_ORDER.map((key, i) => {
          const cat = categories[key];
          const Icon = CATEGORY_ICONS[key];
          const phase = cat.phase;
          const phaseConfig = phase ? PHASE_CONFIG[phase] : null;
          const PhaseIcon = phaseConfig?.icon;

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all ${
                cat.status === "completed"
                  ? "glass-subtle !bg-emerald-500/15 !border-emerald-300/50"
                  : cat.status === "in_progress"
                  ? "glass-subtle !bg-accent-400/10 !border-accent-300/40"
                  : cat.status === "error"
                  ? "glass-subtle !bg-red-500/15 !border-red-300/50"
                  : "glass-subtle"
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-ink-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-ink-200 truncate">
                  {CATEGORY_LABELS[key]}
                </p>
                {/* Phase label */}
                {cat.status === "in_progress" && phaseConfig && PhaseIcon && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <PhaseIcon className={`w-2.5 h-2.5 ${phaseConfig.color} shrink-0`} />
                    <span className={`text-[9px] font-semibold uppercase tracking-wider ${phaseConfig.color}`}>
                      {phaseConfig.label}
                    </span>
                  </div>
                )}
              </div>
              <StatusIcon status={cat.status} />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
