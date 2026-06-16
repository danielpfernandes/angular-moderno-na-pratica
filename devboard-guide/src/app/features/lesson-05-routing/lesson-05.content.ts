import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_05_CONTENT: LessonContent = {
  id: '05-routing',
  title: 'Roteamento, Lazy Loading & Parâmetros',
  summary: 'loadComponent carrega cada rota como chunk separado; withComponentInputBinding faz parâmetros de rota chegarem como input() signals — sem ActivatedRoute.',
  importance: 'Aula 5 · Navegação sem módulos e parâmetros como signals',

  theory: [
    {
      heading: 'loadComponent vs loadChildren',
      body: '`loadComponent: () => import(...).then(m => m.MyComponent)` é lazy loading por componente individual — cada rota vira um chunk JS separado. O browser baixa esse chunk apenas quando o usuário navega para aquela rota. `loadChildren` (para sub-rotas agrupadas) ainda existe, mas `loadComponent` basta para rotas únicas. O resultado: o bundle inicial do app é menor e o primeiro carregamento mais rápido.',
    },
    {
      heading: 'withComponentInputBinding — params como input()',
      body: 'Ao configurar `provideRouter(routes, withComponentInputBinding())`, o Angular mapeia automaticamente parâmetros de rota (`:owner`, `:name`), query params (`?q=angular`) e dados de rota (`data: { ... }`) para `input()` do componente de destino. Sem isso, você precisaria injetar `ActivatedRoute` e usar `route.snapshot.paramMap.get(\'name\')`. Com isso: `owner = input.required<string>()` e o Angular preenche o valor quando a rota é ativada.',
    },
    {
      heading: 'Rota parametrizada',
      body: 'Uma rota com parâmetros é definida com `:nome` no path: `{ path: \'repo/:owner/:name\', loadComponent: ... }`. O Angular captura esses segmentos e, com `withComponentInputBinding`, os entrega como inputs. O componente de destino declara `owner = input.required<string>()` e `name = input.required<string>()` — sem decorador `@Input()`, sem assinatura de construtor, sem ActivatedRoute.',
    },
    {
      heading: 'Herança de parâmetros',
      body: 'Por padrão, um componente filho não herda os parâmetros de rota do pai. Para habilitar isso: `withComponentInputBinding()` também cobre herança quando você usa `paramsInheritanceStrategy: \'always\'` no `provideRouter`. Mas para rotas simples como esta aula, não é necessário — cada segmento tem seus próprios parâmetros declarados.',
    },
  ],

  codeSnippets: [
    {
      label: 'app.routes.ts + repo-detail.component.ts — route params como input()',
      language: 'typescript',
      code: `// app.routes.ts
export const routes: Routes = [
  {
    path: 'lessons/05-routing',
    loadComponent: () =>  // [1]
      import('./features/lesson-05-routing/lesson-05.component')
        .then(m => m.Lesson05Component),
    title: 'Aula 5 — Roteamento',
  },
  {
    path: 'lessons/05-routing/repo/:owner/:name',  // [2]
    loadComponent: () =>
      import('./features/lesson-05-routing/repo-detail/repo-detail.component')
        .then(m => m.RepoDetailComponent),
    title: 'Detalhe do Repositório',
  },
];

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),  // [3]
  ],
};

// repo-detail.component.ts
export class RepoDetailComponent {
  // Angular preenche estes inputs com os parâmetros da rota — sem ActivatedRoute
  readonly owner = input.required<string>();  // [4]
  readonly name = input.required<string>();

  // httpResource usa owner() e name() para construir a URL dinamicamente
  readonly repo = httpResource<GitHubRepository>(  // [5]
    () => \`https://api.github.com/repos/\${this.owner()}/\${this.name()}\`
  );
}`,
      annotations: [
        { id: '[1]', text: 'loadComponent com import() dinâmico: o bundle deste componente só é baixado quando o usuário navega para /lessons/05-routing.' },
        { id: '[2]', text: ':owner e :name são segmentos dinâmicos. Com withComponentInputBinding, chegam automaticamente nos inputs do componente destino.' },
        { id: '[3]', text: 'withComponentInputBinding() é adicionado uma vez no provideRouter e funciona para todas as rotas da aplicação.' },
        { id: '[4]', text: 'input.required<string>() sem @Input() — o Angular injeta o valor do parâmetro de rota automaticamente via withComponentInputBinding.' },
        { id: '[5]', text: 'httpResource depende dos signals owner() e name(). Quando a rota muda, os inputs mudam, e o httpResource refaz a requisição automaticamente.' },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'ActivatedRoute (Angular 14)',
    afterLabel: 'input() + withComponentInputBinding (Angular 22)',
    before: {
      language: 'typescript',
      code: `@Component({...})
export class RepoDetailComponent implements OnInit {
  repo?: GitHubRepository;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit() {
    const owner = this.route.snapshot.paramMap.get('owner')!;
    const name = this.route.snapshot.paramMap.get('name')!;

    this.http.get<GitHubRepository>(
      \`https://api.github.com/repos/\${owner}/\${name}\`
    ).subscribe({
      next: (data) => { this.repo = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `@Component({...})
export class RepoDetailComponent {
  // Parâmetros chegam como inputs — sem ActivatedRoute, sem construtor
  readonly owner = input.required<string>();
  readonly name = input.required<string>();

  // httpResource reage automaticamente quando owner/name mudam
  readonly repo = httpResource<GitHubRepository>(
    () => \`https://api.github.com/repos/\${this.owner()}/\${this.name()}\`
  );
  // repo.value(), repo.isLoading(), repo.error() — tudo via signal
}`,
      annotations: [],
    },
  },

  devBoardContribution:
    'Esta aula adiciona a navegação de detalhe do repositório — clicar em um repo leva para uma URL única com seus dados carregados via httpResource a partir dos parâmetros de rota.',

  interviewQA: [
    {
      question: 'O que é lazy loading e por que importa?',
      answer:
        'Lazy loading significa que o bundle JS de uma rota é baixado apenas quando o usuário navega para ela. Com `loadComponent`, cada rota vira um chunk separado. O efeito: o bundle inicial do app é menor, o primeiro carregamento mais rápido, e o código de rotas nunca visitadas nunca é baixado.',
    },
    {
      question: 'O que faz withComponentInputBinding?',
      answer:
        'Instrui o Angular a mapear automaticamente parâmetros de rota, query params e dados de rota para `input()` do componente de destino. Sem isso, você precisaria injetar `ActivatedRoute` e ler `route.snapshot.paramMap`. Com isso, você declara `owner = input.required<string>()` e o Angular preenche automaticamente.',
    },
    {
      question: 'Por que usar input.required ao invés de input()?',
      answer:
        '`input.required<string>()` declara que o input NUNCA será undefined — o componente não funciona sem ele. Se o Angular não conseguir fornecer o valor (ex.: rota sem o parâmetro), lança um erro cedo em vez de deixar `undefined` escapar. Para parâmetros de rota obrigatórios, sempre use `input.required`.',
    },
    {
      question: 'Como o httpResource reage quando os parâmetros de rota mudam?',
      answer:
        'Como `owner()` e `name()` são signals (inputs de rota), `httpResource(() => url usando owner() e name())` rastreia essas dependências. Quando a URL muda e o Angular atualiza os inputs, o httpResource detecta a mudança, cancela a requisição anterior e faz uma nova automaticamente.',
    },
  ],
};
