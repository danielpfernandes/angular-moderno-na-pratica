<!--
SYNC IMPACT REPORT
==================
Version change:   [TEMPLATE] → 1.0.0
Bump rationale:   MAJOR — first real population; blank template with 5 placeholder principles
                  replaced with 9 concrete, Angular-specific principles and two new sections
                  (Validação de Aderência, Resolução de Conflitos).

Modified principles: none (all are new — template placeholders fully replaced)

Added sections:
  - I.   Angular Moderno (Zero Legado)
  - II.  Reatividade Explícita (Signal-First)
  - III. Change Detection OnPush e Zoneless
  - IV.  TypeScript Strict Total
  - V.   Código Pedagógico (// CONCEITO)
  - VI.  Testabilidade (Vitest + Lógica Fora dos Componentes)
  - VII. Acessibilidade (ARIA + Teclado)
  - VIII.Arquitetura por Feature
  - IX.  Disciplina de Commits
  - Validação de Aderência (compliance gates)
  - Resolução de Conflitos (learning-over-deadline policy)

Removed sections: [SECTION_2_NAME], [SECTION_3_NAME] (generic template placeholders)

Templates requiring updates:
  ✅ .specify/memory/constitution.md          — updated (this file)
  ⚠  .specify/templates/plan-template.md     — Constitution Check section (line 31-34)
     should list the 9 Angular gates by name; no structural change needed — gates are
     filled per-feature by /speckit.plan, but reviewers should know what to check.
  ✅ .specify/templates/spec-template.md      — no structural changes required
  ✅ .specify/templates/tasks-template.md     — no structural changes required
  ✅ .specify/templates/commands/             — no command files found; nothing to update

Deferred TODOs: none — all placeholders resolved.
-->

# Angular Study Project Constitution

## Core Principles

### I. Angular Moderno (Zero Legado)

Nenhum NgModule DEVE ser criado ou importado. Todo componente, diretiva, pipe e guard
DEVE ser `standalone: true`. A API de bootstrapping DEVE usar `bootstrapApplication`
com `provideRouter`, `provideHttpClient` e equivalentes standalone — nunca `AppModule`.

Se um conceito tiver forma antiga e forma nova, o código DEVE usar a nova e DEVE incluir
um comentário na primeira ocorrência do arquivo:

```typescript
// LEGADO: <nome do padrão antigo> foi descartado porque <motivo>.
```

**Rationale**: NgModules são a principal fonte de confusão em projetos Angular legados.
Demonstrar domínio da API standalone é central em qualquer entrevista sobre Angular 17+.

### II. Reatividade Explícita (Signal-First)

Estado local DEVE ser modelado com `signal()`, `computed()` e `effect()`.
Dados assíncronos DEVEM usar a Resource API (`resource`, `httpResource`, `rxResource`)
como primeira escolha.

RxJS PODE ser usado apenas quando streams realmente agregam valor (multicasting,
combinação complexa de eventos, WebSockets). Todo uso de RxJS DEVE ser via interop
(`toSignal` / `toObservable`) e DEVE incluir um comentário justificando por que a
Resource API não foi suficiente.

`async pipe` NÃO DEVE ser usado — usar `toSignal()` no lugar, para manter consistência
com o modelo signal-first.

**Rationale**: Signals são o modelo reativo canônico do Angular moderno. Saber articular
quando RxJS ainda faz sentido é um diferencial importante em entrevistas.

### III. Change Detection OnPush e Zoneless

Todo componente DEVE declarar `changeDetection: ChangeDetectionStrategy.OnPush`.
A aplicação DEVE ser configurada com
`provideExperimentalZonelessChangeDetection()` (ou, como fallback mínimo,
`provideZoneChangeDetection({ eventCoalescing: true })`).

`zone.js` NÃO DEVE constar na lista `polyfills` do `angular.json`.

**Rationale**: Change detection padrão (CheckAlways + Zone.js) mascara problemas de
desempenho. OnPush + zoneless força o desenvolvedor a entender exatamente quando e por
que a UI atualiza — habilidade exigida de candidatos seniores.

### IV. TypeScript Strict Total

`tsconfig.json` DEVE ativar:

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "exactOptionalPropertyTypes": true
}
```

`any` explícito NÃO DEVE ser usado sem um comentário na mesma linha:

```typescript
// any: <justificativa técnica específica>
```

Supressões via `// @ts-ignore` ou `// @ts-expect-error` seguem a mesma regra.

**Rationale**: Strict mode total é o padrão de mercado para novos projetos.
`noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` cobrem categorias de bugs que
`strict` sozinho não detecta. Entrevistadores verificam o tsconfig.

### V. Código Pedagógico (// CONCEITO)

Todo arquivo que introduz um conceito Angular pela primeira vez no projeto DEVE incluir
um comentário imediatamente antes da primeira declaração que exemplifica o conceito:

```typescript
// CONCEITO: <nome> — <por que usamos> | trade-off: <o que abrimos mão>
```

Esse conjunto de comentários serve como material de revisão: antes de uma sabatina,
basta executar `grep -r "// CONCEITO:" src/` para listar todos os conceitos cobertos.

**Rationale**: Código pedagógico transforma o projeto de exercício em material de estudo
ativo. O trade-off é verbosidade — aceitável porque o objetivo é aprendizado, não
produção.

### VI. Testabilidade (Vitest + Lógica Fora dos Componentes)

Cada feature DEVE ter ao menos um teste cobrindo o comportamento principal.
A ferramenta de teste DEVE ser Vitest.

Lógica de negócio DEVE residir em services ou funções puras — nunca diretamente em
componentes. Componentes DEVEM ser finos: recebem dados via `input()`, emitem via
`output()`, delegam para services.

Funções puras DEVEM ser testadas sem `TestBed`. Services com injeção DEVEM ser testados
com `TestBed` mínimo ou via `inject()` dentro de `runInInjectionContext`.

**Rationale**: Testar componentes gordos é trabalhoso e frágil. Separar lógica de
apresentação é o padrão verificado em code reviews de entrevista — e torna o código
testável por natureza.

### VII. Acessibilidade (ARIA + Teclado)

Componentes interativos DEVEM ter roles ARIA corretos (`role`, `aria-label`,
`aria-describedby`, etc.) e DEVEM ser operáveis por teclado (Tab, Enter, Space,
setas quando aplicável).

Formulários DEVEM associar `<label>` a controles via `for`/`id` ou `aria-labelledby`.
Imagens informativas DEVEM ter `alt`; imagens decorativas DEVEM ter `alt=""`.

Angular CDK `a11y` (`FocusTrap`, `LiveAnnouncer`) DEVE ser usado onde aplicável.

**Rationale**: Acessibilidade é exigência legal em muitos clientes enterprise. Demonstrar
conhecimento de ARIA diferencia candidatos em entrevistas de nível sênior.

### VIII. Arquitetura por Feature

O código DEVE ser organizado por feature, não por tipo de artefato:

```
src/app/
  features/
    <nome-da-feature>/
      <nome>.component.ts       # componente de apresentação (dumb)
      <nome>.store.ts           # estado da feature (signal-based)
      <nome>.service.ts         # I/O externo (HTTP, storage)
      <nome>.component.spec.ts
      <nome>.service.spec.ts
  shared/
    components/   # componentes reutilizáveis sem estado próprio
    pipes/
    directives/
```

Componentes de apresentação DEVEM ser "dumb": aceitam `input()`, emitem `output()`,
sem injeção direta de services que façam I/O externo.

Services de estado DEVEM expor sinais públicos `readonly` e métodos de mutação
explícitos.

**Rationale**: Arquitetura por feature é o padrão recomendado pelo Angular team (Angular
Style Guide). Separar apresentação de estado é a base para escalar qualquer aplicação e
é verificado em code reviews de entrevista.

### IX. Disciplina de Commits

Cada commit DEVE introduzir exatamente um conceito ou uma mudança coesa.
A mensagem DEVE seguir Conventional Commits:

```
<tipo>(<escopo>): <descrição imperativa curta>

// CONCEITO introduzido: <nome>  ← opcional, quando o commit introduz conceito novo
```

Tipos permitidos: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.

O histórico DEVE ser legível como trilha de estudo: lendo `git log --oneline`, deve ser
possível reconstruir a ordem de aprendizado dos conceitos Angular.

**Rationale**: Um histórico limpo serve de portfólio técnico. Entrevistadores
frequentemente pedem para navegar o histórico de um projeto próprio.

## Validação de Aderência

### Gates Automáticos (CI / pre-commit)

| Gate | Ferramenta | O que verifica |
|------|------------|----------------|
| TypeScript strict | `tsc --noEmit` | Sem erros; tsconfig com as três flags obrigatórias |
| Lint | ESLint + `@angular-eslint` | NgModules proibidos; `async pipe` ausente; `any` sem comentário |
| Testes | `vitest run` | Todos os testes passam |
| Build | `ng build` | Sem warnings de deprecação Angular |

### Gates Manuais (revisão por feature)

- [ ] Nenhum componente usa `ChangeDetectionStrategy.Default`
- [ ] Nenhum `async pipe` em templates (`grep -r "| async"` nos arquivos `.html`)
- [ ] Todo arquivo com conceito inédito tem comentário `// CONCEITO:`
- [ ] Todo componente interativo é navegável por teclado (teste manual)
- [ ] Histórico de commits: um conceito por commit (`git log --oneline`)
- [ ] Lógica de negócio fora dos componentes (nenhum `HttpClient` injetado diretamente
  em componentes de apresentação)

## Resolução de Conflitos

**Regra geral**: Neste projeto, **aprendizado vence prazo**.

| Conflito | Resolução |
|----------|-----------|
| Implementar rápido com padrão legado vs. aprender o moderno | SEMPRE usar o padrão moderno. Documentar o legado como `// LEGADO:` |
| Usar `any` para desbloquear vs. modelar corretamente os tipos | Modelar corretamente. Se bloquear por mais de 30 min, adicionar `// any: investigar` e criar anotação |
| Pular teste para avançar a feature | Proibido. Ao menos um teste de comportamento antes de considerar a feature completa |
| Commitar vários conceitos juntos | Proibido. Usar `git add -p` para separar commits |
| Acessibilidade "implementar depois" | Acessibilidade é critério de done — não é opcional |

Quando dois princípios desta constituição conflitarem entre si, registrar o conflito
no código como:

```typescript
// CONFLITO: Princípio <A> vs Princípio <B> — decisão: <resolução adotada>
```

para servir de material de estudo e eventual emenda da constituição.

## Governance

Esta constituição é a fonte de verdade para todas as decisões técnicas do projeto.
Em caso de dúvida sobre uma abordagem, consultar este documento antes de qualquer
outra fonte.

**Procedimento de emenda**:
1. Identificar o princípio a alterar e a motivação (preferencialmente com referência à
   documentação oficial do Angular ou RFC do framework).
2. Atualizar este arquivo via `/speckit-constitution` com a justificativa completa.
3. Incrementar a versão conforme SemVer:
   - MAJOR: remoção ou redefinição incompatível de um princípio existente.
   - MINOR: adição de princípio ou expansão material de seção existente.
   - PATCH: clarificações, exemplos, correções de redação.
4. Criar um commit `docs(constitution): amend to vX.Y.Z — <motivo>`.

**Compliance**: Toda revisão de feature (plan / spec / tasks) DEVE incluir um
Constitution Check verificando os 9 princípios antes de iniciar a implementação.
A tabela de gates manuais acima é o checklist de referência.

**Version**: 1.0.0 | **Ratified**: 2026-06-15 | **Last Amended**: 2026-06-15