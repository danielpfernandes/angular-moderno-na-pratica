export interface GitHubOwner {
  readonly login: string;
  readonly avatar_url: string;
}

export interface GitHubRepository {
  readonly id: number;
  readonly name: string;
  readonly full_name: string;
  readonly description: string | null;
  readonly html_url: string;
  readonly stargazers_count: number;
  readonly language: string | null;
  readonly owner: GitHubOwner;
  readonly updated_at: string;
}

/** Formato da resposta da GitHub Search API */
export interface GitHubSearchResult {
  readonly total_count: number;
  readonly incomplete_results: boolean;
  readonly items: readonly GitHubRepository[];
}
