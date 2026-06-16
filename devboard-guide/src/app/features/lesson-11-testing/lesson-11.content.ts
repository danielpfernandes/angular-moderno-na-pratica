import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_11_CONTENT: LessonContent = {
  id: '11-testing',
  title: 'Testes com Vitest',
  summary:
    'Vitest valida serviços, signals e componentes Angular mantendo os testes perto do comportamento que importa.',
  importance: 'Aula 11 · A trilha se testa enquanto ensina',

  theory: [
    {
      heading: 'Vitest no Angular 22 — setup',
      body:
        'Vitest roda testes rápidos em ambiente Vite e integra bem com TypeScript moderno. No projeto, cada aula tem uma spec focada na fatia vertical: conteúdo, comportamento interativo e contrato essencial do conceito.',
    },
    {
      heading: 'runInInjectionContext para services simples',
      body:
        '`runInInjectionContext` é útil quando você quer testar lógica que usa `inject()` sem montar um componente. Nesta base, muitos services também podem ser testados com `TestBed.inject(...)`, que é direto e claro para singletons com `providedIn: root`.',
    },
    {
      heading: 'TestBed para componentes',
      body:
        '`TestBed.createComponent(...)` monta componentes standalone, permite `overrideComponent` para isolar templates complexos e dá acesso ao DOM. É a ferramenta certa quando o contrato envolve renderização, inputs, eventos e ARIA.',
    },
    {
      heading: 'O que NÃO testar',
      body:
        'Não teste o framework Angular. Em vez de provar que `@for` itera ou que `computed()` recalcula, teste o comportamento da sua aula: contador dobra, favorito persiste, anúncio é chamado, formulário valida.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-trail.service.spec.ts — service singleton com TestBed',
      language: 'typescript',
      code: `describe('LessonTrailService', () => {
  let service: LessonTrailService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()], // [1]
    });
    service = TestBed.inject(LessonTrailService); // [2]
  });

  it('markInProgress muda status para in_progress', () => {
    service.markInProgress('01-standalone'); // [3]
    expect(service.progressFor('01-standalone').status)
      .toBe('in_progress'); // [4]
  });
});`,
      annotations: [
        {
          id: '[1]',
          text:
            'O teste usa a mesma estratégia zoneless da aplicação, reduzindo diferença entre teste e runtime.',
        },
        {
          id: '[2]',
          text:
            'Para service singleton, `TestBed.inject` obtém a instância real registrada no injector.',
        },
        {
          id: '[3]',
          text:
            'O teste chama a API pública do service, não mexe em signals privados.',
        },
        {
          id: '[4]',
          text:
            'A assertiva verifica comportamento observável: o status lido pela app mudou.',
        },
      ],
    },
    {
      label: 'interview-qa.component.spec.ts — componente standalone isolado',
      language: 'typescript',
      code: `describe('InterviewQaComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [InterviewQaComponent], // [1]
      schemas: [NO_ERRORS_SCHEMA], // [2]
    });
  });

  it('componente pode ser instanciado sem erros', () => {
    const fixture = TestBed.createComponent(InterviewQaComponent); // [3]
    expect(fixture.componentInstance).toBeTruthy(); // [4]
  });
});`,
      annotations: [
        {
          id: '[1]',
          text:
            'Componentes standalone entram em `imports`, não em `declarations`.',
        },
        {
          id: '[2]',
          text:
            'Quando o foco é lógica local, schemas ou overrides podem isolar dependências de template.',
        },
        {
          id: '[3]',
          text:
            '`createComponent` cria fixture, instância e DOM testável.',
        },
        {
          id: '[4]',
          text:
            'Smoke tests são úteis quando o objetivo é garantir que a página monta sem quebrar.',
        },
      ],
    },
  ],

  interviewQA: [
    {
      question: 'Quando usar TestBed vs runInInjectionContext?',
      answer:
        'Use `TestBed` para componentes, DOM, providers e integração. Use `runInInjectionContext` quando quer testar uma função/service que usa `inject()` sem montar componente.',
    },
    {
      question: 'O que é um spy no Vitest?',
      answer:
        '`vi.fn()` ou `vi.spyOn(...)` registra chamadas de uma função. É útil para checar efeitos observáveis, como `LiveAnnouncer.announce` ou `localStorage.setItem`.',
    },
    {
      question: 'Como testar um signal?',
      answer:
        'Leia o signal depois da ação: `service.add(repo); expect(service.favorites()).toHaveLength(1)`. Para computed, mude as dependências e leia o valor derivado.',
    },
    {
      question: 'Devo testar o Angular framework?',
      answer:
        'Não. Teste o comportamento do seu código. Não vale provar que `@if` funciona; vale provar que sua tela mostra o estado vazio quando a lista filtrada está vazia.',
    },
  ],

  devBoardContribution:
    'Esta aula fecha a trilha mostrando que o próprio Angular Moderno na Prática contém specs para cada conceito: services, components, forms, a11y e change detection.',
};
