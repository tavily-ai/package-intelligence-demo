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
  | "licensing";

export type CategoryStatus = "pending" | "in_progress" | "completed" | "error";

export interface CategoryState {
  status: CategoryStatus;
  data: Record<string, any> | null;
  sources: Source[];
  progressMessage: string;
}

export type CategoriesState = Record<CategoryKey, CategoryState>;

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  overview: "Overview & Maturity",
  security: "Security & Vulnerabilities",
  maintenance: "Maintenance & Health",
  alternatives: "Alternatives & Comparison",
  community: "Community & Adoption",
  licensing: "Licensing & Compliance",
};

export const CATEGORY_ORDER: CategoryKey[] = [
  "overview",
  "security",
  "maintenance",
  "alternatives",
  "community",
  "licensing",
];

export function initialCategoriesState(): CategoriesState {
  const blank = { status: "pending" as const, data: null, sources: [] as Source[], progressMessage: "" };
  const state: Partial<CategoriesState> = {};
  for (const key of CATEGORY_ORDER) {
    state[key] = { ...blank };
  }
  return state as CategoriesState;
}
