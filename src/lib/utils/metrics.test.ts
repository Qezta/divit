import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PRIVATE_REPOS,
  categorizeRepo,
  fetchMetrics,
  type GitHubRepo,
} from "./metrics";

function makeRepo(overrides: Partial<GitHubRepo> = {}): GitHubRepo {
  return {
    name: "example",
    stars: 0,
    forks: 0,
    description: "",
    url: "https://github.com/DivitMittal/example",
    language: null,
    isFork: false,
    isArchived: false,
    ...overrides,
  };
}

describe("categorizeRepo", () => {
  it("routes archived repos to Archived", () => {
    expect(
      categorizeRepo(
        makeRepo({ name: "playbooks-4-windows", isArchived: true }),
      ),
    ).toBe("Archived");
  });

  it("maps HybridTransformer-MFIF to Machine Learning & Data Engineering", () => {
    expect(categorizeRepo(makeRepo({ name: "HybridTransformer-MFIF" }))).toBe(
      "Machine Learning & Data Engineering",
    );
  });
});

describe("fetchMetrics private repos", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("includes private repos labelled as private without duplicating public ones", async () => {
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes("/users/DivitMittal/repos")) {
        return new Response(
          JSON.stringify([
            {
              name: "answerci",
              stargazers_count: 1,
              forks_count: 0,
              description: "Public now",
              html_url: "https://github.com/DivitMittal/answerci",
              language: "Rust",
              fork: false,
              archived: false,
            },
          ]),
          { status: 200 },
        );
      }
      if (url.includes("/users/DivitMittal")) {
        return new Response(
          JSON.stringify({ followers: 10, public_repos: 1 }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const metrics = await fetchMetrics(false);
    const allProjects = metrics.categorizedProjects.flatMap((c) => c.projects);
    const privateProjects = allProjects.filter((p) => p.isPrivate);

    expect(privateProjects.map((p) => p.name)).not.toContain("answerci");
    expect(privateProjects.length).toBe(PRIVATE_REPOS.length - 1);
    for (const project of privateProjects) {
      expect(project.url).toBeUndefined();
      expect(project.isPrivate).toBe(true);
    }
  });
});
