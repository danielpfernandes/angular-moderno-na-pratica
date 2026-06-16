import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_08_CONTENT: LessonContent = {
  id: '08-di-services',
  title: 'Injeção de Dependência & Services com Estado',
  summary:
    '`inject()` deixa dependências explícitas no campo onde são usadas, e services singleton guardam estado compartilhado com signals.',
  importance: 'Aula 8 · DI funcional, singleton e persistência reativa',

  theory: [
    {
      heading: 'inject() vs construtor',
      body:
        '`inject(FavoritesService)` obtém uma dependência dentro do contexto de injeção do Angular sem declarar um construtor só para receber services. Isso deixa a classe mais direta: cada dependência pode ficar próxima do campo ou computed que a usa. O padrão antigo `constructor(private favs: FavoritesService)` ainda funciona, mas costuma adicionar ruído.',
    },
    {
      heading: "providedIn: 'root' e singleton",
      body:
        "Um service com `@Injectable({ providedIn: 'root' })` é registrado no injector raiz e compartilhado por toda a aplicação. No laboratório, isso significa que a lista de favoritos é a mesma entre aulas, cards e rotas: favoritar em uma tela atualiza qualquer outra que leia o mesmo signal.",
    },
    {
      heading: 'effect() para persistência',
      body:
        '`effect()` é o lugar certo para uma ação imperativa que acompanha um signal. O `FavoritesService` lê `favorites()` dentro de um effect e escreve no `localStorage`. Quando `add`, `remove` ou `toggle` mudam o signal, a persistência acontece automaticamente, sem chamadas manuais de `save()`.',
    },
    {
      heading: 'Tree-shaking de services',
      body:
        "`providedIn: 'root'` também permite tree-shaking: se um service nunca for usado, o build pode removê-lo. Quando usado, ele é criado sob demanda pelo injector. Isso combina com lazy routes: cada aula só importa o que precisa.",
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-08.component.ts + favorites.service.ts — DI funcional e estado persistido',
      language: 'typescript',
      code: `@Injectable({ providedIn: 'root' }) // [1]
export class FavoritesService {
  private readonly _favorites = signal<readonly FavoriteRepo[]>([]);
  readonly favorites = this._favorites.asReadonly(); // [2]

  constructor() {
    this.restoreFromStorage();

    effect(() => { // [3]
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(this._favorites()));
    });
  }

  add(repo: GitHubRepository): void { // [4]
    if (this.isFavorite(repo.id)) return;
    this._favorites.update(list => [...list, toFavorite(repo)]);
  }
}

export class Lesson08Component {
  private readonly favs = inject(FavoritesService); // [5]
  readonly favorites = this.favs.favorites;

  toggle(repo: GitHubRepository): void {
    this.favs.toggle(repo);
  }
}`,
      annotations: [
        {
          id: '[1]',
          text:
            "`providedIn: 'root'` registra o service no injector raiz e cria uma instância compartilhada pela aplicação.",
        },
        {
          id: '[2]',
          text:
            'O service expõe leitura readonly e mantém a escrita privada. Componentes chamam métodos explícitos em vez de mutar o signal diretamente.',
        },
        {
          id: '[3]',
          text:
            '`effect()` transforma mudanças do signal em persistência. É um efeito colateral controlado, dentro do service.',
        },
        {
          id: '[4]',
          text:
            'Métodos como `add`, `remove` e `toggle` formam a API pública do estado. Isso facilita testes e evita regras duplicadas em componentes.',
        },
        {
          id: '[5]',
          text:
            '`inject()` substitui o construtor quando a dependência só precisa ser lida como campo da classe.',
        },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'Constructor injection',
    afterLabel: 'inject() funcional',
    before: {
      language: 'typescript',
      code: `@Component({...})
export class RepoCardComponent {
  constructor(private favorites: FavoritesService) {}

  toggle(repo: GitHubRepository): void {
    this.favorites.toggle(repo);
  }
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `@Component({...})
export class RepoCardComponent {
  private readonly favorites = inject(FavoritesService);

  toggle(repo: GitHubRepository): void {
    this.favorites.toggle(repo);
  }
}`,
      annotations: [],
    },
  },

  interviewQA: [
    {
      question: 'Quando usar inject() em vez de construtor?',
      answer:
        'Use `inject()` quando a classe está em um contexto de injeção Angular e você quer dependências como campos, especialmente em componentes standalone e services modernos. Construtor ainda é válido, mas geralmente é mais verboso.',
    },
    {
      question: "O que significa providedIn: 'root'?",
      answer:
        'Significa que o service é registrado no injector raiz. A aplicação inteira compartilha a mesma instância, então o estado em signals dentro do service também é compartilhado.',
    },
    {
      question: 'Por que persistir com effect()?',
      answer:
        '`effect()` reage automaticamente às mudanças de signal. Se `favorites()` muda, o effect roda e escreve no localStorage. O componente não precisa lembrar de chamar `save()` depois de cada ação.',
    },
    {
      question: 'Como testar um service com estado?',
      answer:
        'Teste a API pública: `add`, `remove`, `toggle`, leitura do signal e efeitos observáveis como escrita no localStorage. Não teste detalhes privados como o nome do signal interno.',
    },
  ],

  devBoardContribution:
    'Esta aula transforma os repositórios do laboratório em uma experiência persistente: o estudante pode favoritar repos, ver a lista de favoritos e confiar que ela continua após recarregar a página.',
};
