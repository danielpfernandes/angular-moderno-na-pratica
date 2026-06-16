import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_06_CONTENT: LessonContent = {
  id: '06-defer',
  title: '@defer: Carregamento Sob Demanda',
  summary:
    '@defer adia partes pesadas da tela até o usuário precisar delas, reduzindo o JavaScript inicial sem criar rotas extras.',
  importance: 'Aula 6 · Performance percebida com carregamento progressivo',

  theory: [
    {
      heading: '@defer e seus gatilhos',
      body:
        '`@defer` cria um bloco de template carregado sob demanda. O gatilho pode ser `on idle`, `on viewport`, `on interaction`, `on hover`, `on timer` ou `when algumaCondicao()`. Nesta aula usamos `on interaction`: o painel de estatísticas só entra no DOM depois que o usuário interage com o placeholder.',
    },
    {
      heading: 'prefetch on idle',
      body:
        '`prefetch on idle` pede ao Angular para baixar o chunk quando o navegador estiver ocioso, mas sem renderizar o conteúdo ainda. É um meio-termo útil: o bundle inicial continua menor, e a interação posterior tende a ser mais rápida porque o código já pode estar no cache.',
    },
    {
      heading: '@placeholder, @loading e @error',
      body:
        '`@placeholder` mostra uma UI leve antes do carregamento. `@loading` aparece enquanto o chunk é resolvido e pode ter `minimum 200ms` para evitar flashes. `@error` cobre falhas de carregamento do chunk. Esses blocos tornam o adiamento explícito e acessível para o usuário.',
    },
    {
      heading: 'Quando usar @defer',
      body:
        'Use `@defer` para componentes abaixo da dobra, painéis analíticos, visualizações pesadas, editores ricos ou blocos opcionais. Evite adiar conteúdo essencial do primeiro viewport, controles críticos ou algo necessário para entender a página. Performance boa também é clareza: adie o que é secundário, não o que orienta.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-06.component.ts — painel adiado por interação',
      language: 'typescript',
      code: `@Component({
  selector: 'app-lesson-06',
  imports: [ConceptLessonComponent, LessonNavComponent, RepoStatsPanelComponent],
  template: \`
    <app-concept-lesson [content]="content">
      <section class="defer-demo">
        @defer (on interaction; prefetch on idle) { // [1]
          <app-repo-stats-panel /> // [2]
        } @placeholder {
          <button type="button">Carregar painel de estatísticas</button> // [3]
        } @loading (minimum 200ms) {
          <p role="status">Carregando...</p> // [4]
        } @error {
          <p role="alert">Erro ao carregar.</p>
        }
      </section>
    </app-concept-lesson>
  \`,
})
export class Lesson06Component {
  // CONCEITO: @defer — adiamento de carregamento de componente; reduz bundle inicial
}`,
      annotations: [
        {
          id: '[1]',
          text:
            '`on interaction` renderiza o bloco quando o usuário interage com o placeholder; `prefetch on idle` baixa o chunk quando o browser estiver livre.',
        },
        {
          id: '[2]',
          text:
            'O componente pesado fica dentro do bloco diferido. Em produção, ele pode virar um chunk separado em vez de entrar no bundle inicial.',
        },
        {
          id: '[3]',
          text:
            'O placeholder é leve, acessível e explícito: o usuário entende que há um painel opcional a carregar.',
        },
        {
          id: '[4]',
          text:
            '`minimum 200ms` evita piscar rapidamente entre placeholder e conteúdo quando o carregamento é quase instantâneo.',
        },
      ],
    },
  ],

  interviewQA: [
    {
      question: 'Qual a diferença entre lazy route e @defer?',
      answer:
        'Lazy route adia uma página inteira até a navegação. `@defer` adia um pedaço dentro de uma página já carregada. Use lazy route para limites de navegação; use `@defer` para painéis, widgets e conteúdo secundário dentro da rota.',
    },
    {
      question: 'prefetch on idle renderiza o componente?',
      answer:
        'Não. Prefetch baixa o código quando o browser está ocioso, mas o conteúdo só aparece quando o gatilho principal acontece. Nesta aula, o gatilho principal é a interação com o placeholder.',
    },
    {
      question: 'Quando @defer pode piorar a experiência?',
      answer:
        'Quando você adia conteúdo crítico, causa layout shift, esconde ações principais ou transforma uma tela simples em uma sequência de esperas. `@defer` é para conteúdo secundário ou pesado, não para o coração da página.',
    },
    {
      question: 'O que testar em um bloco @defer?',
      answer:
        'Teste o contrato visível: placeholder inicial, conteúdo ausente antes do gatilho, conteúdo presente depois do carregamento e estados de loading/error quando relevantes. Não vale testar detalhes internos do compilador Angular.',
    },
  ],

  devBoardContribution:
    'Esta aula adiciona ao laboratório um painel de estatísticas carregado sob demanda: distribuição por linguagem, média de estrelas e totais agregados aparecem apenas quando o estudante solicita o painel.',
};
