import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { GitHubRepository } from '../../../core/models/github.model';

const STATS_REPOS: readonly GitHubRepository[] = [
  {
    id: 1,
    name: 'angular',
    full_name: 'angular/angular',
    description: 'Deliver web apps with confidence',
    html_url: 'https://github.com/angular/angular',
    stargazers_count: 96000,
    language: 'TypeScript',
    owner: { login: 'angular', avatar_url: '' },
    updated_at: '2026-06-15T10:00:00Z',
  },
  {
    id: 2,
    name: 'react',
    full_name: 'facebook/react',
    description: 'The library for web and native user interfaces',
    html_url: 'https://github.com/facebook/react',
    stargazers_count: 228000,
    language: 'JavaScript',
    owner: { login: 'facebook', avatar_url: '' },
    updated_at: '2026-06-14T08:00:00Z',
  },
  {
    id: 3,
    name: 'vue',
    full_name: 'vuejs/vue',
    description: 'The Progressive JavaScript Framework',
    html_url: 'https://github.com/vuejs/vue',
    stargazers_count: 207000,
    language: 'TypeScript',
    owner: { login: 'vuejs', avatar_url: '' },
    updated_at: '2026-06-10T12:00:00Z',
  },
  {
    id: 4,
    name: 'typescript',
    full_name: 'microsoft/TypeScript',
    description: 'TypeScript is a superset of JavaScript',
    html_url: 'https://github.com/microsoft/TypeScript',
    stargazers_count: 100000,
    language: 'TypeScript',
    owner: { login: 'microsoft', avatar_url: '' },
    updated_at: '2026-06-16T06:00:00Z',
  },
] as const;

@Component({
  selector: 'app-repo-stats-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="stats-panel" aria-label="Estatísticas dos repositórios">
      <header class="stats-panel__header">
        <h3 class="stats-panel__title">Painel de estatísticas</h3>
        <p class="stats-panel__subtitle">Componente carregado sob demanda pelo bloco &#64;defer.</p>
      </header>

      <div class="stats-panel__metrics" role="list">
        <div class="stats-panel__metric" role="listitem">
          <span class="stats-panel__metric-label">Repositórios</span>
          <strong class="stats-panel__metric-value">{{ repoCount() }}</strong>
        </div>
        <div class="stats-panel__metric" role="listitem">
          <span class="stats-panel__metric-label">Média de estrelas</span>
          <strong class="stats-panel__metric-value">{{ averageStars().toLocaleString() }}</strong>
        </div>
        <div class="stats-panel__metric" role="listitem">
          <span class="stats-panel__metric-label">Mais popular</span>
          <strong class="stats-panel__metric-value">{{ mostStarred()?.full_name }}</strong>
        </div>
      </div>

      <ul class="stats-panel__languages" role="list" aria-label="Distribuição por linguagem">
        @for (entry of languageDistribution(); track entry.language) {
          <li class="stats-panel__language">
            <span>{{ entry.language }}</span>
            <span>{{ entry.count }}</span>
          </li>
        }
      </ul>
    </section>
  `,
  styles: [`
    .stats-panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
    }
    .stats-panel__header {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    .stats-panel__title {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
      font-weight: 700;
    }
    .stats-panel__subtitle {
      margin: 0;
      color: var(--color-subtext-0);
      font-size: 0.8125rem;
      line-height: 1.5;
    }
    .stats-panel__metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-2);
    }
    .stats-panel__metric {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      padding: var(--space-3);
      background: var(--color-surface-0);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .stats-panel__metric-label {
      color: var(--color-subtext-0);
      font-size: 0.75rem;
    }
    .stats-panel__metric-value {
      color: var(--color-blue);
      font-size: 0.9375rem;
      overflow-wrap: anywhere;
    }
    .stats-panel__languages {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .stats-panel__language {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-2) var(--space-3);
      background: var(--color-surface-0);
      border-radius: var(--border-radius);
      color: var(--color-subtext-1);
      font-size: 0.875rem;
    }
    @media (max-width: 640px) {
      .stats-panel__metrics {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class RepoStatsPanelComponent {
  protected readonly repos = signal(STATS_REPOS);

  readonly repoCount = computed(() => this.repos().length);

  readonly averageStars = computed(() => {
    const repos = this.repos();
    const total = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    return Math.round(total / repos.length);
  });

  readonly mostStarred = computed(() =>
    [...this.repos()].sort((a, b) => b.stargazers_count - a.stargazers_count)[0]
  );

  readonly languageDistribution = computed(() => {
    const counts = new Map<string, number>();

    for (const repo of this.repos()) {
      const language = repo.language ?? 'Other';
      counts.set(language, (counts.get(language) ?? 0) + 1);
    }

    return [...counts.entries()]
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
  });
}
