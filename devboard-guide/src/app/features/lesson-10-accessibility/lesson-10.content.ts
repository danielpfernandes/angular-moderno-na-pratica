import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_10_CONTENT: LessonContent = {
  id: '10-accessibility',
  title: 'Acessibilidade com Angular CDK',
  summary:
    'ARIA, anúncios dinâmicos e foco controlado tornam interfaces reativas compreensíveis para teclado e leitores de tela.',
  importance: 'Aula 10 · Interfaces ricas sem abandonar navegação por teclado',

  theory: [
    {
      heading: 'ARIA roles e labels',
      body:
        'ARIA complementa HTML semântico quando o contexto visual não é suficiente. Inputs precisam de label ou `aria-label`; listas dinâmicas podem usar `role="list"`; botões de ação devem dizer exatamente o que fazem. A regra é simples: primeiro HTML correto, depois ARIA apenas para preencher lacunas.',
    },
    {
      heading: 'LiveAnnouncer — anúncios dinâmicos',
      body:
        '`LiveAnnouncer` do CDK escreve mensagens em uma região live invisível. Isso permite anunciar “3 repositórios encontrados” sem mover o foco do campo de busca. É ideal para resultados de pesquisa, status de salvamento e mudanças importantes que não recebem foco.',
    },
    {
      heading: 'FocusTrap — foco em modais',
      body:
        'Um modal aberto deve prender Tab dentro dele até ser fechado. `FocusTrapFactory` cria uma armadilha de foco para um elemento específico e evita que usuários de teclado caiam no conteúdo por trás do diálogo.',
    },
    {
      heading: 'Boas práticas de teclado',
      body:
        'Todo controle interativo precisa ser alcançável por Tab, acionável por teclado e ter foco visível. Ao abrir um modal, mova o foco para dentro; ao fechar, devolva foco quando possível. Acessibilidade é fluxo, não só atributo.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-10.component.ts — LiveAnnouncer + FocusTrapFactory',
      language: 'typescript',
      code: `export class Lesson10Component {
  private readonly announcer = inject(LiveAnnouncer); // [1]
  private readonly focusTrapFactory = inject(FocusTrapFactory); // [2]
  private focusTrap?: FocusTrap;

  updateQuery(value: string): void {
    this.query.set(value);
    const count = this.results().length;
    this.announcer.announce( // [3]
      \`\${count} repositórios encontrados para '\${value}'\`,
      'polite'
    );
  }

  @ViewChild('dialogPanel')
  set dialogPanel(element: ElementRef<HTMLElement> | undefined) {
    this.focusTrap?.destroy();
    if (element) {
      this.focusTrap = this.focusTrapFactory.create(element.nativeElement); // [4]
      void this.focusTrap.focusInitialElementWhenReady();
    }
  }
}`,
      annotations: [
        {
          id: '[1]',
          text:
            '`LiveAnnouncer` cria mensagens para leitores de tela sem mover o foco atual do usuário.',
        },
        {
          id: '[2]',
          text:
            '`FocusTrapFactory` cria a armadilha de foco manualmente para o painel do modal.',
        },
        {
          id: '[3]',
          text:
            'A busca atualiza resultados visualmente e anuncia a contagem em uma região live polite.',
        },
        {
          id: '[4]',
          text:
            'Quando o modal entra no DOM, o foco passa a ficar preso dentro do painel até o modal fechar.',
        },
      ],
    },
  ],

  interviewQA: [
    {
      question: 'Quando usar aria-label?',
      answer:
        'Use quando o controle não tem texto visível suficiente. Um botão só com ícone precisa de `aria-label`; um input com label visível geralmente não precisa.',
    },
    {
      question: 'LiveAnnouncer substitui foco?',
      answer:
        'Não. Ele anuncia mudanças sem mover o foco. Para ações que exigem decisão imediata, como modal, você ainda deve mover o foco para o contexto novo.',
    },
    {
      question: 'Por que prender foco em modal?',
      answer:
        'Porque o conteúdo por trás está inativo enquanto o modal está aberto. Sem focus trap, Tab pode levar o usuário para controles invisíveis ou fora do contexto.',
    },
    {
      question: 'A11y é só para leitores de tela?',
      answer:
        'Não. Inclui teclado, foco, contraste, semântica, redução de movimento e previsibilidade. Leitores de tela são uma parte importante, mas não a única.',
    },
  ],

  devBoardContribution:
    'Esta aula adiciona ao laboratório uma busca acessível com anúncio de resultados e um modal de detalhes que mantém o foco dentro enquanto está aberto.',
};
