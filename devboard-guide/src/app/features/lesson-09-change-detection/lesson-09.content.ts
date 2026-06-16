import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_09_CONTENT: LessonContent = {
  id: '09-change-detection',
  title: 'Change Detection: OnPush & Zoneless',
  summary:
    'OnPush reduz verificações desnecessárias; zoneless remove a dependência de Zone.js e favorece atualizações explícitas por signals.',
  importance: 'Aula 9 · Renderização previsível e menos trabalho por interação',

  theory: [
    {
      heading: 'Zone.js e o problema',
      body:
        'Historicamente, Zone.js interceptava eventos, timers e promises para avisar o Angular que talvez algo tivesse mudado. Era conveniente, mas amplo demais: uma interação pequena podia iniciar uma rodada grande de verificação. Em zoneless, a aplicação depende de sinais explícitos como signals, inputs e eventos controlados.',
    },
    {
      heading: 'CheckAlways vs OnPush',
      body:
        'O modo padrão antigo, CheckAlways, verifica o componente sempre que o ancestral é verificado. `OnPush` muda a regra: o componente é verificado quando um input muda, um evento nele acontece, um signal lido no template muda, ou quando você marca explicitamente com `markForCheck`.',
    },
    {
      heading: 'Sinais como atalho de CD',
      body:
        'Quando um template lê um signal, o Angular sabe exatamente qual view depende daquele valor. Se o signal muda, a view certa é marcada. Isso combina naturalmente com OnPush: menos varredura global, mais atualização local.',
    },
    {
      heading: 'markForCheck — quando ainda é necessário',
      body:
        '`markForCheck()` ainda é útil ao integrar APIs externas que não são signals: callbacks de bibliotecas, observers manuais ou eventos fora do Angular. A regra prática: se a mudança não passa por signal/input/evento Angular, marque a view explicitamente.',
    },
    {
      heading: 'Zoneless — o futuro',
      body:
        'Zoneless incentiva arquitetura explícita: estado em services signal-first, componentes OnPush e efeitos colaterais em `effect()`. A aplicação fica mais previsível porque cada atualização tem uma origem clara.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-09.component.ts — CheckAlways legado vs OnPush',
      language: 'typescript',
      code: `@Component({
  selector: 'app-cd-legacy-demo',
  // sem changeDetection: Angular usa CheckAlways por padrão // [1]
  template: \`checks: {{ checkCount }}\`,
})
export class CdDefaultDemoComponent implements DoCheck {
  @Input() sharedValue = 0;
  @Input() noise = 0;
  checkCount = 0;

  ngDoCheck(): void {
    this.checkCount += 1; // [2]
  }
}

@Component({
  selector: 'app-cd-on-push-demo',
  changeDetection: ChangeDetectionStrategy.OnPush, // [3]
  template: \`shared: {{ sharedValue }} checks: {{ checkCount }}\`,
})
export class CdOnPushDemoComponent implements DoCheck {
  @Input() sharedValue = 0;
  checkCount = 0;

  ngDoCheck(): void {
    this.checkCount += 1; // [4]
  }
}`,
      annotations: [
        {
          id: '[1]',
          text:
            'Omitir `changeDetection` usa o modo legado CheckAlways. Esta aula mostra o contraste sem recomendar esse padrão para código novo.',
        },
        {
          id: '[2]',
          text:
            'O contador sobe quando o componente é verificado, inclusive por mudanças irrelevantes vindas do pai.',
        },
        {
          id: '[3]',
          text:
            'OnPush restringe verificações a mudanças relevantes: input novo, evento local, signal lido ou marcação explícita.',
        },
        {
          id: '[4]',
          text:
            'Neste componente, o contador não muda quando apenas o “ruído” do pai muda. Ele muda quando `sharedValue` muda.',
        },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'Zone.js + CheckAlways',
    afterLabel: 'Zoneless + OnPush',
    before: {
      language: 'typescript',
      code: `@Component({
  selector: 'app-dashboard-panel',
  template: \`{{ mutableStats.total }}\`,
})
export class DashboardPanel {
  mutableStats = { total: 0 };

  refresh(): void {
    this.mutableStats.total++;
  }
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `@Component({
  selector: 'app-dashboard-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`{{ total() }}\`,
})
export class DashboardPanel {
  readonly total = signal(0);

  refresh(): void {
    this.total.update(value => value + 1);
  }
}`,
      annotations: [],
    },
  },

  interviewQA: [
    {
      question: 'OnPush quer dizer que a tela nunca atualiza sozinha?',
      answer:
        'Não. Ela atualiza quando há uma razão rastreável: input mudou, evento local aconteceu, signal lido no template mudou, ou você chamou `markForCheck()`.',
    },
    {
      question: 'Zoneless remove Change Detection?',
      answer:
        'Não. Remove o mecanismo amplo de notificação do Zone.js. A Change Detection continua existindo, mas é acionada por fontes explícitas como signals e eventos Angular.',
    },
    {
      question: 'Quando usar markForCheck?',
      answer:
        'Use ao integrar fontes externas que não notificam o Angular: callback de biblioteca, WebSocket manual, observer criado fora do Angular ou API imperativa que muda estado fora de signals.',
    },
    {
      question: 'Por que signals combinam tão bem com OnPush?',
      answer:
        'Porque signals contam ao Angular quais views leram qual estado. Quando o signal muda, a view dependente é marcada sem precisar varrer a árvore inteira.',
    },
  ],

  devBoardContribution:
    'Esta aula explica por que o laboratório usa components OnPush e estado em signals: cada busca, filtro, favorito e formulário atualiza apenas o que depende daquele estado.',
};
