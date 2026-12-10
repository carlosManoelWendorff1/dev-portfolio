export type Save = {
  name: string;
  description: string;
  url: string;
  language: string | null;
  stars: number;
  blocks: number;
};

const LOGIN = "carlosManoelWendorff1";

const QUERY = `{ user(login: "${LOGIN}") { pinnedItems(first: 3, types: REPOSITORY) { nodes { ... on Repository {
  name description url stargazerCount diskUsage primaryLanguage { name }
} } } } }`;

// 1 memory-card block per MB of repo, 1–15 like a real card.
const toBlocks = (kb: number) => Math.min(15, Math.max(1, Math.ceil(kb / 1024)));

type RepoNode = {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  diskUsage: number | null;
  primaryLanguage: { name: string } | null;
};

/**
 * The 3 repos pinned on GitHub. Pinned items only exist in the GraphQL API, which needs a token
 * (a fine-grained token with public read-only access is enough). Returns null without a token or on any error,
 * so the page falls back to the projects in the dictionary.
 */
export async function getPinnedRepos(): Promise<Save[] | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY }),
      next: { revalidate: 3600 }, // re-check GitHub at most once an hour
    });
    if (!res.ok) return null;
    const json = await res.json();
    const nodes = json?.data?.user?.pinnedItems?.nodes;
    if (!Array.isArray(nodes) || nodes.length === 0) return null;
    return (nodes as RepoNode[]).map((n) => ({
      name: n.name,
      description: n.description ?? "",
      url: n.url,
      language: n.primaryLanguage?.name ?? null,
      stars: n.stargazerCount,
      blocks: toBlocks(n.diskUsage ?? 0),
    }));
  } catch {
    return null;
  }
}
