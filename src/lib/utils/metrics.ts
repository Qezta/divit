export interface GitHubRepo {
  name: string;
  stars: number;
  forks: number;
  description: string;
  url: string;
  language: string | null;
  isFork: boolean;
  isArchived: boolean;
}

export interface HuggingFaceModel {
  downloads: number;
  likes: number;
}

export interface HuggingFaceSpace {
  id: string;
  name: string;
  likes: number;
  url: string;
}

export interface KaggleDataset {
  title: string;
  downloads: number;
  views: number;
  url: string;
}

export type RepoCategory =
  | "Infrastructure as Code"
  | "Machine Learning & Data Engineering"
  | "Systems Programming & Developer Tools"
  | "Nix Modules & Dotfiles"
  | "Web & Product Engineering"
  | "Audio DSP & Live Coding"
  | "Docs & Knowledge as Code"
  | "Other"
  | "Archived"
  | "Forks & Upstream Contributions";

export interface Project {
  name: string;
  url?: string;
  type: "github" | "huggingface" | "space" | "kaggle";
  // GitHub fields
  stars?: number;
  forks?: number;
  language?: string | null;
  description?: string;
  isFork?: boolean;
  isPrivate?: boolean;
  // HuggingFace fields
  downloads?: number;
  likes?: number;
  // Kaggle fields
  views?: number;
}

export interface CategorizedRepos {
  category: RepoCategory;
  repos: GitHubRepo[];
}

export interface CategorizedProjects {
  category: RepoCategory;
  projects: Project[];
}

export interface Metrics {
  totalStars: number;
  totalForks: number;
  totalRepos: number;
  followers: number;
  categorizedRepos: CategorizedRepos[];
  categorizedProjects: CategorizedProjects[];
  huggingfaceStats?: HuggingFaceModel;
  huggingfaceSpaces?: HuggingFaceSpace[];
  kaggleStats?: {
    datasets: KaggleDataset[];
    totalDownloads: number;
    totalViews: number;
  };
  lastUpdated: Date;
}

const GITHUB_USERNAME = "DivitMittal";
// Org repos are shown as "Qezta/<name>" next to the personal ones.
const GITHUB_ORG = "Qezta";
// The org profile repo holds no work of its own.
const ORG_REPOS_HIDDEN = [".github"];
const CACHE_KEY = "divit_metrics_cache_v4";
const CACHE_DURATION_MS = 1000 * 60 * 60;

interface CachedMetrics {
  data: Metrics;
  timestamp: number;
}

// Repos are matched by lower-case "owner/name". Personal repos keep their bare
// name as the key's suffix; org repos are listed with the org prefix.
const CATEGORY_REPOS: [RepoCategory, string[]][] = [
  [
    "Infrastructure as Code",
    [
      // Multi-host nix-darwin / NixOS / nix-on-droid fleet with secrets and CI
      "divitmittal/infra-nixcfg",
      // OpenTofu + Terragrunt for GitHub repos, branch protection and DNS
      "divitmittal/forge-tofu",
      "qezta/infra",
      // Typed Nix model of a company, compiled to policy and config files
      "qezta/company-framework",
    ],
  ],
  [
    "Machine Learning & Data Engineering",
    [
      "divitmittal/carla-autonomous-driving",
      "divitmittal/docassist-llm",
      "divitmittal/driver-drowsiness-detection",
      "divitmittal/blinkit-churn-analysis",
      "divitmittal/zesta-car-app",
      "divitmittal/datathon-bigdata",
      "divitmittal/hybridtransformer-mfif",
    ],
  ],
  [
    "Systems Programming & Developer Tools",
    [
      "divitmittal/citestage",
      "divitmittal/android-kvm",
      "divitmittal/tltr",
      "divitmittal/wled-assitant",
      "divitmittal/audioresswitcher-raycast",
      "divitmittal/kanata-service",
    ],
  ],
  [
    "Nix Modules & Dotfiles",
    [
      "divitmittal/ai-nixcfg",
      "divitmittal/firefox-nixcfg",
      "divitmittal/term-nixcfg",
      "divitmittal/hammerspoon-nix",
      "divitmittal/vim-cfg",
      "divitmittal/emacs-cfg",
      "divitmittal/sync-windows",
      "divitmittal/sync-macos",
      "divitmittal/sync-android",
    ],
  ],
  [
    "Web & Product Engineering",
    [
      "qezta/divit",
      "qezta/site",
      "qezta/ui",
      "qezta/ssh",
      "divitmittal/zestaads",
      "divitmittal/merinetworth",
    ],
  ],
  [
    "Audio DSP & Live Coding",
    ["divitmittal/hs-faust", "divitmittal/tidalcycles-nix"],
  ],
  [
    "Docs & Knowledge as Code",
    [
      "divitmittal/pkms",
      "divitmittal/cv-nixcfg",
      "divitmittal/awesome",
      "divitmittal/divitmittal",
    ],
  ],
];

const REPO_CATEGORY = new Map<string, RepoCategory>(
  CATEGORY_REPOS.flatMap(([category, names]) =>
    names.map((name) => [name, category] as const),
  ),
);

export interface PrivateRepo {
  name: string;
  category: RepoCategory;
  language?: string;
}

// Private repos aren't returned by the unauthenticated GitHub API; list them
// explicitly so they still appear under their category, labelled as private.
export const PRIVATE_REPOS: PrivateRepo[] = [
  {
    name: "OS-nixCfg-secrets",
    category: "Infrastructure as Code",
    language: "Nix",
  },
  {
    name: "CUDA-Transformer",
    category: "Machine Learning & Data Engineering",
    language: "TeX",
  },
  {
    name: "answerci",
    category: "Systems Programming & Developer Tools",
    language: "Rust",
  },
  {
    name: "pedal-thoughtd",
    category: "Systems Programming & Developer Tools",
    language: "Rust",
  },
  {
    name: "quant-nixCfg",
    category: "Nix Modules & Dotfiles",
    language: "Python",
  },
  {
    name: "cv-data",
    category: "Docs & Knowledge as Code",
    language: "Nix",
  },
];

function repoKey(repo: GitHubRepo): string {
  return repo.name.includes("/")
    ? repo.name.toLowerCase()
    : `${GITHUB_USERNAME}/${repo.name}`.toLowerCase();
}

export function categorizeRepo(repo: GitHubRepo): RepoCategory {
  if (repo.isFork) return "Forks & Upstream Contributions";
  if (repo.isArchived) return "Archived";

  const listed = REPO_CATEGORY.get(repoKey(repo));
  if (listed) return listed;

  const lang = (repo.language || "").toLowerCase();
  if (["typescript", "javascript", "svelte", "html", "css"].includes(lang))
    return "Web & Product Engineering";
  if (["rust", "go", "c", "c++", "zig"].includes(lang))
    return "Systems Programming & Developer Tools";
  if (lang === "jupyter notebook") return "Machine Learning & Data Engineering";
  if (lang === "hcl") return "Infrastructure as Code";

  return "Other";
}

function getCachedMetrics(): Metrics | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const { data, timestamp }: CachedMetrics = JSON.parse(cached);
    const age = Date.now() - timestamp;

    if (age < CACHE_DURATION_MS) {
      data.lastUpdated = new Date(data.lastUpdated);
      return data;
    }

    return null;
  } catch {
    return null;
  }
}

function setCachedMetrics(metrics: Metrics): void {
  try {
    const cached: CachedMetrics = {
      data: metrics,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch (error) {
    console.warn("Failed to cache metrics:", error);
  }
}

interface GitHubApiRepo {
  name: string;
  stargazers_count: number;
  forks_count: number;
  description: string | null;
  html_url: string;
  language: string | null;
  fork: boolean;
  archived: boolean;
}

const GITHUB_HEADERS = { Accept: "application/vnd.github.v3+json" };

function toRepo(repo: GitHubApiRepo, prefix = ""): GitHubRepo {
  return {
    name: prefix + repo.name,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    description: repo.description || "",
    url: repo.html_url,
    language: repo.language,
    isFork: repo.fork,
    isArchived: repo.archived,
  };
}

async function fetchRepoPages(
  path: string,
  total: number,
): Promise<GitHubApiRepo[]> {
  const pages = Math.max(Math.ceil(total / 100), 1);
  const responses = await Promise.all(
    Array.from({ length: pages }, (_, i) =>
      fetch(
        `https://api.github.com/${path}?per_page=100&page=${i + 1}&sort=updated`,
        {
          headers: GITHUB_HEADERS,
        },
      ),
    ),
  );
  const repos: GitHubApiRepo[] = [];
  for (const response of responses) {
    if (response.ok) repos.push(...(await response.json()));
  }
  return repos;
}

// Org repos are a bonus: if the org request fails, the personal repos still show.
async function fetchOrgRepos(): Promise<GitHubRepo[]> {
  try {
    const orgResponse = await fetch(
      `https://api.github.com/orgs/${GITHUB_ORG}`,
      {
        headers: GITHUB_HEADERS,
      },
    );
    const total = orgResponse.ok
      ? (await orgResponse.json()).public_repos || 0
      : 0;
    const repos = await fetchRepoPages(`orgs/${GITHUB_ORG}/repos`, total);
    return repos
      .filter(
        (repo) =>
          !repo.fork && !repo.archived && !ORG_REPOS_HIDDEN.includes(repo.name),
      )
      .map((repo) => toRepo(repo, `${GITHUB_ORG}/`));
  } catch (error) {
    console.warn("Error fetching GitHub org repos:", error);
    return [];
  }
}

export async function fetchGitHubStats(): Promise<{
  repos: GitHubRepo[];
  followers: number;
}> {
  const orgRepos = fetchOrgRepos();

  try {
    const userResponse = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}`,
      {
        headers: GITHUB_HEADERS,
      },
    );

    let followers = 0;
    let totalRepoCount = 0;

    if (userResponse.ok) {
      const userData = await userResponse.json();
      followers = userData.followers || 0;
      totalRepoCount = userData.public_repos || 0;
    }

    const userRepos = await fetchRepoPages(
      `users/${GITHUB_USERNAME}/repos`,
      totalRepoCount,
    );
    const repos = [
      ...userRepos.map((repo) => toRepo(repo)),
      ...(await orgRepos),
    ];

    return { repos, followers };
  } catch (error) {
    console.warn("Error fetching GitHub stats:", error);
    return { repos: await orgRepos, followers: 0 };
  }
}

export async function fetchHuggingFaceStats(): Promise<HuggingFaceModel | null> {
  try {
    const response = await fetch(
      "https://huggingface.co/api/models/divitmittal/HybridTransformer-MFIF",
    );

    if (!response.ok) {
      console.warn("Failed to fetch HuggingFace stats:", response.status);
      return null;
    }

    const data = await response.json();

    return {
      downloads: data.downloads || 0,
      likes: data.likes || 0,
    };
  } catch (error) {
    console.warn("Error fetching HuggingFace stats:", error);
    return null;
  }
}

export async function fetchKaggleStats(): Promise<{
  datasets: KaggleDataset[];
  totalDownloads: number;
  totalViews: number;
} | null> {
  try {
    const response = await fetch(
      "https://www.kaggle.com/api/v1/datasets/list?user=divitmittal",
    );

    if (!response.ok) {
      console.warn("Failed to fetch Kaggle stats:", response.status);
      return null;
    }

    const data = await response.json();

    const datasets: KaggleDataset[] = data.map(
      (ds: {
        titleNullable?: string;
        downloadCount?: number;
        viewCount?: number;
        urlNullable?: string;
      }) => ({
        title: ds.titleNullable || "Untitled",
        downloads: ds.downloadCount || 0,
        views: ds.viewCount || 0,
        url: ds.urlNullable || "",
      }),
    );

    const totalDownloads = datasets.reduce((sum, ds) => sum + ds.downloads, 0);
    const totalViews = datasets.reduce((sum, ds) => sum + ds.views, 0);

    return { datasets, totalDownloads, totalViews };
  } catch (error) {
    console.warn("Error fetching Kaggle stats:", error);
    return null;
  }
}

export async function fetchHuggingFaceSpaces(): Promise<HuggingFaceSpace[]> {
  try {
    const response = await fetch(
      "https://huggingface.co/api/spaces?author=divitmittal&limit=100",
    );

    if (!response.ok) {
      console.warn("Failed to fetch HuggingFace Spaces:", response.status);
      return [];
    }

    const data = await response.json();

    return data.map((space: { id: string; likes: number }) => ({
      id: space.id,
      name: space.id.split("/")[1] || space.id,
      likes: space.likes || 0,
      url: `https://huggingface.co/spaces/${space.id}`,
    }));
  } catch (error) {
    console.warn("Error fetching HuggingFace Spaces:", error);
    return [];
  }
}

const CATEGORY_DISPLAY_ORDER: RepoCategory[] = [
  "Infrastructure as Code",
  "Machine Learning & Data Engineering",
  "Systems Programming & Developer Tools",
  "Nix Modules & Dotfiles",
  "Web & Product Engineering",
  "Audio DSP & Live Coding",
  "Docs & Knowledge as Code",
  "Other",
  "Archived",
  "Forks & Upstream Contributions",
];

export async function fetchMetrics(useCache = true): Promise<Metrics> {
  if (useCache) {
    const cached = getCachedMetrics();
    if (cached) return cached;
  }

  const [githubData, hfStats, hfSpaces, kaggleStats] = await Promise.all([
    fetchGitHubStats(),
    fetchHuggingFaceStats().catch(() => null),
    fetchHuggingFaceSpaces().catch(() => []),
    fetchKaggleStats().catch(() => null),
  ]);

  const { repos, followers } = githubData;

  const totalStars = repos.reduce((sum, repo) => sum + repo.stars, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks, 0);

  const categoryMap = new Map<RepoCategory, GitHubRepo[]>();

  for (const repo of repos) {
    const category = categorizeRepo(repo);
    if (!categoryMap.has(category)) {
      categoryMap.set(category, []);
    }
    categoryMap.get(category)!.push(repo);
  }

  for (const categoryRepos of categoryMap.values()) {
    categoryRepos.sort((a, b) => b.stars - a.stars);
  }

  const categorizedRepos: CategorizedRepos[] = CATEGORY_DISPLAY_ORDER.filter(
    (cat) => categoryMap.has(cat),
  ).map((category) => ({
    category,
    repos: categoryMap.get(category)!,
  }));

  // Build categorizedProjects that includes GitHub repos + HF + Kaggle
  const projectCategoryMap = new Map<RepoCategory, Project[]>();

  // Add GitHub repos as projects
  const publicRepoNames = new Set(repos.map((r) => r.name.toLowerCase()));
  for (const repo of repos) {
    const category = categorizeRepo(repo);
    if (!projectCategoryMap.has(category)) {
      projectCategoryMap.set(category, []);
    }
    projectCategoryMap.get(category)!.push({
      name: repo.name,
      url: repo.url,
      type: "github",
      stars: repo.stars,
      forks: repo.forks,
      language: repo.language,
      description: repo.description,
      isFork: repo.isFork,
    });
  }

  // Add private repos (skip any that have since been made public)
  for (const repo of PRIVATE_REPOS) {
    if (publicRepoNames.has(repo.name.toLowerCase())) continue;
    if (!projectCategoryMap.has(repo.category)) {
      projectCategoryMap.set(repo.category, []);
    }
    projectCategoryMap.get(repo.category)!.push({
      name: repo.name,
      type: "github",
      language: repo.language ?? null,
      isPrivate: true,
    });
  }

  // Add HuggingFace model to AI/ML category
  if (hfStats) {
    if (!projectCategoryMap.has("Machine Learning & Data Engineering")) {
      projectCategoryMap.set("Machine Learning & Data Engineering", []);
    }
    projectCategoryMap.get("Machine Learning & Data Engineering")!.push({
      name: "HybridTransformer-MFIF",
      url: "https://huggingface.co/divitmittal/HybridTransformer-MFIF",
      type: "huggingface",
      downloads: hfStats.downloads,
      likes: hfStats.likes,
    });
  }

  // Add HuggingFace Spaces to AI/ML category
  if (hfSpaces.length > 0) {
    if (!projectCategoryMap.has("Machine Learning & Data Engineering")) {
      projectCategoryMap.set("Machine Learning & Data Engineering", []);
    }
    hfSpaces.forEach((space) => {
      projectCategoryMap.get("Machine Learning & Data Engineering")!.push({
        name: space.name,
        url: space.url,
        type: "space",
        likes: space.likes,
      });
    });
  }

  // Add Kaggle datasets to AI/ML category
  if (kaggleStats && kaggleStats.datasets.length > 0) {
    if (!projectCategoryMap.has("Machine Learning & Data Engineering")) {
      projectCategoryMap.set("Machine Learning & Data Engineering", []);
    }
    kaggleStats.datasets.forEach((ds) => {
      projectCategoryMap.get("Machine Learning & Data Engineering")!.push({
        name: ds.title,
        url: ds.url,
        type: "kaggle",
        downloads: ds.downloads,
        views: ds.views,
      });
    });
  }

  // Sort projects within each category
  for (const projects of projectCategoryMap.values()) {
    projects.sort((a, b) => {
      const aMetric = a.stars || a.downloads || a.views || 0;
      const bMetric = b.stars || b.downloads || b.views || 0;
      return bMetric - aMetric;
    });
  }

  const categorizedProjects: CategorizedProjects[] =
    CATEGORY_DISPLAY_ORDER.filter((cat) => projectCategoryMap.has(cat)).map(
      (category) => ({
        category,
        projects: projectCategoryMap.get(category)!,
      }),
    );

  const metrics: Metrics = {
    totalStars,
    totalForks,
    totalRepos: repos.length,
    followers,
    categorizedRepos,
    categorizedProjects,
    huggingfaceStats: hfStats || undefined,
    huggingfaceSpaces: hfSpaces.length > 0 ? hfSpaces : undefined,
    kaggleStats: kaggleStats || undefined,
    lastUpdated: new Date(),
  };

  setCachedMetrics(metrics);

  return metrics;
}
