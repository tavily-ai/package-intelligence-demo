export interface Source {
  title: string;
  url: string;
  favicon?: string;
}

export type CategoryKey =
  | "overview"
  | "security"
  | "maintenance"
  | "alternatives"
  | "community"
  | "licensing"
  | "github_data";

export type CategoryStatus = "pending" | "in_progress" | "completed" | "error";

export type ResearchPhase = "planning" | "searching" | "analyzing" | "generating";

export interface CategoryState {
  status: CategoryStatus;
  data: Record<string, any> | null;
  sources: Source[];
  progressMessage: string;
  phase: ResearchPhase | null;
  queries: string[];
}

export type CategoriesState = Record<CategoryKey, CategoryState>;

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  overview: "Overview & Maturity",
  security: "Security & Vulnerabilities",
  maintenance: "Maintenance & Health",
  alternatives: "Alternatives & Comparison",
  community: "Community & Adoption",
  licensing: "Licensing & Compliance",
  github_data: "GitHub metrics (API)",
};

export const CATEGORY_ORDER: CategoryKey[] = [
  "overview",
  "security",
  "maintenance",
  "alternatives",
  "community",
  "licensing",
  "github_data",
];

export const PHASE_LABELS: Record<ResearchPhase, string> = {
  planning: "Planning",
  searching: "Searching",
  analyzing: "Analyzing",
  generating: "Generating",
};

export function initialCategoriesState(): CategoriesState {
  const blank: CategoryState = {
    status: "pending",
    data: null,
    sources: [],
    progressMessage: "",
    phase: null,
    queries: [],
  };
  const state: Partial<CategoriesState> = {};
  for (const key of CATEGORY_ORDER) {
    state[key] = { ...blank };
  }
  return state as CategoriesState;
}
