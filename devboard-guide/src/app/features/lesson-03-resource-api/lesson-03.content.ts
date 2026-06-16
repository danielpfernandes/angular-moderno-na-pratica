import { LessonContent } from '../../core/models/lesson.model';

// CONCEITO: conteúdo separado da lógica — este arquivo é puro dado.
export const LESSON_03_CONTENT: LessonContent = {
  id: '03-resource-api',
  title: 'Resource API & Debounce',
  summary: 'httpResource transforma uma URL reativa em dados assíncronos com estados gerenciados automaticamente — sem subscribe, sem takeUntil.',
  importance: 'Aula 3 · Dados do mundo real no estilo signal-first',

  theory: [
    {
      heading: 'httpResource vs Observable',
      body: '`httpResource(() => url)` é uma função que recebe uma "URL factory" — uma função que retorna a URL a chamar. Quando qualquer signal lido dentro da factory muda, o Angular faz automaticamente uma nova requisição. O resultado é um objeto com signals: `value()`, `status()`, `error()`, `isLoading()`. Diferente de um Observable com `HttpClient`, você não precisa de `subscribe`, `takeUntil` ou `async pipe` — o signal cuida do ciclo de vida.',
    },
    {
      heading: 'Estados do Resource',
      body: 'Um `httpResource` tem 5 estados principais: `Idle` (factory retornou undefined/null — sem requisição), `Loading` (em voo), `Resolved` (dados chegaram), `Refreshing` (recarregando enquanto exibe dados anteriores) e `Error` (falhou). Esses estados chegam via `repos.status()` como um enum `ResourceStatus`. Seu componente decide o que exibir em cada estado — nesta aula usamos o `AsyncStateComponent` compartilhado para isso.',
    },
    {
      heading: 'Debounce — quando usar RxJS',
      body: 'Signals não têm `debounceTime` nativo — e isso é intencional. O Angular providencia `toObservable()` e `toSignal()` para cruzar a fronteira quando RxJS é genuinamente a ferramenta certa. Debounce é o caso clássico: evitar uma requisição por tecla digitada. O padrão é: `query = signal(\'\')` → `toObservable(query)` → `.pipe(debounceTime(300), distinctUntilChanged())` → `toSignal(...)` → `debouncedQuery`. Esse signal debounced então alimenta o httpResource.',
    },
    {
      heading: 'rxResource para streams complexas',
      body: '`httpResource` cobre 80% dos casos. Para os outros 20% — quando você precisa de WebSocket, long-polling, ou uma cadeia complexa de operadores RxJS — existe `rxResource(() => observable$)`. Ele aceita uma Observable factory e converte o resultado em signals da mesma forma. A filosofia: use o mais simples que resolve; não traga RxJS onde signals bastam.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-03.component.ts — httpResource com debounce',
      language: 'typescript',
      code: `import { signal, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';  // [1]
import { toSignal, toObservable } from '@angular/core/rxjs-interop';  // [2]
import { debounceTime, distinctUntilChanged } from 'rxjs';

// Estado bruto: o que o usuário digitou agora
readonly query = signal('');  // [3]

// Debounce via interop: único lugar justificado para usar RxJS aqui
readonly debouncedQuery = toSignal(  // [4]
  toObservable(this.query).pipe(
    debounceTime(300),
    distinctUntilChanged()
  ),
  { initialValue: '' }
);

// httpResource: factory retorna undefined quando query vazia → status Idle
readonly repos = httpResource<GitHubSearchResult>(  // [5]
  () => this.debouncedQuery()
    ? \`https://api.github.com/search/repositories\` +
      \`?q=\${encodeURIComponent(this.debouncedQuery())}&per_page=10\`
    : undefined
);

// Mapeia ResourceStatus → AsyncStatus do nosso AsyncStateComponent
readonly asyncStatus = computed((): AsyncStatus => {
  if (this.repos.isLoading()) return 'loading';  // [6]
  if (this.repos.status() === ResourceStatus.Error) return 'error';
  if (this.repos.status() === ResourceStatus.Resolved) {
    return (this.repos.value()?.items?.length ?? 0) > 0 ? 'content' : 'empty';
  }
  return 'empty'; // Idle — nenhuma busca ainda
});`,
      annotations: [
        { id: '[1]', text: 'httpResource é de @angular/common/http — integrado ao HttpClient existente com interceptors, autenticação e testing.' },
        { id: '[2]', text: 'toObservable/toSignal são pontes entre o mundo signal e o mundo RxJS. Use com moderação — só quando RxJS tem uma vantagem real.' },
        { id: '[3]', text: 'query é o estado "imediato" — atualizado a cada tecla. Nunca vai direto para o httpResource.' },
        { id: '[4]', text: 'debounceTime(300) espera 300ms de silêncio antes de emitir. distinctUntilChanged evita refetch quando o valor não mudou de fato.' },
        { id: '[5]', text: 'Quando a factory retorna undefined, o httpResource fica em Idle — sem requisição, sem erro, sem loading.' },
        { id: '[6]', text: 'isLoading() é true em Loading E Refreshing — conveniente para não precisar checar dois estados.' },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'Observable + async pipe (Angular 14)',
    afterLabel: 'httpResource + signal (Angular 22)',
    before: {
      language: 'typescript',
      code: `// No componente:
@Component({ template: \`
  @if (loading$ | async) { <p>Carregando...</p> }
  @for (repo of repos$ | async; track repo.id) {
    <p>{{ repo.name }}</p>
  }
\` })
export class SearchComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();
  readonly loading$ = new BehaviorSubject(false);

  readonly repos$ = this.query$.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(q => {
      this.loading$.next(true);
      return this.http.get<GitHubSearchResult>(url(q)).pipe(
        finalize(() => this.loading$.next(false))
      );
    }),
    takeUntil(this.destroy$)
  );

  ngOnDestroy() { this.destroy$.next(); }
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `// No componente — sem subscribe, sem destroy$, sem async pipe:
@Component({ template: \`
  <app-async-state [status]="asyncStatus()">
    <div slot="content">
      @for (repo of repos.value()?.items ?? []; track repo.id) {
        <p>{{ repo.name }}</p>
      }
    </div>
  </app-async-state>
\` })
export class SearchComponent {
  readonly query = signal('');
  readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(debounceTime(300)),
    { initialValue: '' }
  );
  readonly repos = httpResource<GitHubSearchResult>(
    () => this.debouncedQuery() ? url(this.debouncedQuery()) : undefined
  );
}`,
      annotations: [],
    },
  },

  devBoardContribution:
    'Esta aula adiciona a busca real de repositórios no GitHub ao laboratório Angular. O padrão debounce + httpResource aparece novamente na Aula 5 (detalhe do repositório) e os dados buscados aqui servem de base para as Aulas 4 e 6.',

  interviewQA: [
    {
      question: 'Por que usar httpResource em vez de HttpClient + Observable?',
      answer:
        'httpResource integra a requisição HTTP com o sistema de signals: a URL muda → o Angular refaz a requisição automaticamente; sem subscribe, sem takeUntil, sem gerenciamento de ciclo de vida. O código fica mais curto e o padrão de "reactive data fetching" fica explícito na estrutura do componente.',
    },
    {
      question: 'O que acontece com a requisição anterior quando a query muda?',
      answer:
        'O Angular cancela automaticamente a requisição anterior (abort signal). Não é preciso `switchMap` explicitamente — o httpResource faz esse cancelamento por conta própria, similar ao que `switchMap` faz com Observables.',
    },
    {
      question: 'Quando é correto usar RxJS com signals?',
      answer:
        'Quando RxJS tem um operador que não existe em signals nativos: debounceTime, throttleTime, retry com backoff exponencial, combineLatest com múltiplas fontes que precisam de merge semântico específico. Use `toObservable(signal).pipe(...).subscribe()` ou `toSignal(observable$)` para cruzar as fronteiras. Não traga Observable só por hábito — signals são preferíveis quando resolvem.',
    },
    {
      question: 'Como testar um componente que usa httpResource?',
      answer:
        'Use `provideHttpClientTesting()` no TestBed — ele substitui o HttpClient por um mock que não faz requisições reais. O `HttpTestingController` permite interceptar requisições, retornar dados mock ou forçar erros. Para testar o estado Idle, basta não acionar a query: o httpResource fica Idle enquanto a factory retorna undefined.',
    },
  ],
};
