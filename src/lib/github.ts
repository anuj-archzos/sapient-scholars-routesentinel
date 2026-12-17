const REPO = 'anuj-archzos/sapient-scholars-routesentinel';
const API = 'https://api.github.com';

function ghHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return token
    ? { Authorization: `Bearer ${token}`, 'User-Agent': 'SchruteLogistics/1.0' }
    : { 'User-Agent': 'SchruteLogistics/1.0' };
}

export interface GitHubPR {
  number: number;
  title: string;
  body: string | null;
  state: string;
  merged_at: string | null;
  created_at: string;
  html_url: string;
  user: { login: string; html_url: string };
  labels: { name: string }[];
}

export interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: { name: string; email: string; date: string };
  };
  author: { login: string } | null;
  html_url: string;
}

export async function getMergedPRs(): Promise<GitHubPR[]> {
  try {
    const res = await fetch(
      `${API}/repos/${REPO}/pulls?state=closed&per_page=100&sort=created&direction=asc`,
      { headers: ghHeaders(), next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const prs: GitHubPR[] = await res.json();
    return prs.filter(p => p.merged_at !== null);
  } catch {
    return [];
  }
}

export async function getCommitsByAuthor(login: string): Promise<GitHubCommit[]> {
  try {
    const res = await fetch(
      `${API}/repos/${REPO}/commits?author=${login}&per_page=50`,
      { headers: ghHeaders(), next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function getAllCommits(): Promise<GitHubCommit[]> {
  try {
    const res = await fetch(
      `${API}/repos/${REPO}/commits?per_page=100`,
      { headers: ghHeaders(), next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}
