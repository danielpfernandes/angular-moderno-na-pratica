import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  OnInit,
  viewChild,
} from '@angular/core';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import { CodeSnippet } from '../../../core/models/lesson.model';

// CONCEITO: highlight.js slim build — importamos apenas as linguagens necessárias.
// O bundle completo tem ~800 KB; o slim com 5 linguagens fica em ~100 KB.
// trade-off: precisamos registrar cada linguagem explicitamente.
// Fazemos isso uma vez no módulo (inicialização estática em nível de arquivo).
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);

// LEGADO: costumávamos usar PrismJS com um loader async por linguagem.
// Problema: assíncrono complicava a inicialização; highlight.js síncrono é mais simples aqui.
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="code-block">
      @if (snippet().label) {
        <figcaption class="code-block__label">{{ snippet().label }}</figcaption>
      }
      <pre class="code-block__pre"><code
        #codeEl
        class="code-block__code hljs language-{{ snippet().language }}"
        [innerHTML]="highlighted()"
      ></code></pre>
      @if (snippet().annotations.length > 0) {
        <ol class="code-block__annotations" aria-label="Anotações do código">
          @for (ann of snippet().annotations; track ann.id) {
            <li class="code-block__annotation">
              <span class="code-block__ann-id" aria-hidden="true">{{ ann.id }}</span>
              {{ ann.text }}
            </li>
          }
        </ol>
      }
    </figure>
  `,
  styles: [`
    .code-block {
      margin: 0;
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      overflow: hidden;
      background: var(--color-mantle);
      box-shadow: var(--shadow-sm);
    }
    .code-block__label {
      padding: var(--space-2) var(--space-3);
      background: #eef3fb;
      color: var(--color-subtext-1);
      font-size: 0.75rem;
      font-family: var(--font-mono);
      border-bottom: 1px solid var(--color-surface-1);
    }
    .code-block__pre {
      margin: 0;
      overflow-x: auto;
    }
    .code-block__code {
      display: block;
      padding: var(--space-4);
      font-family: var(--font-mono);
      font-size: 0.875rem;
      line-height: 1.75;
      background: #f6f8fc;
    }
    .code-block__annotations {
      list-style: none;
      margin: 0;
      padding: var(--space-3) var(--space-4);
      border-top: 1px solid var(--color-surface-1);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .code-block__annotation {
      display: flex;
      gap: var(--space-2);
      font-size: 0.875rem;
      color: var(--color-subtext-1);
      line-height: 1.6;
    }
    .code-block__ann-id {
      font-family: var(--font-mono);
      color: var(--color-blue);
      font-weight: 600;
      flex-shrink: 0;
    }
  `],
})
export class CodeBlockComponent {
  readonly snippet = input.required<CodeSnippet>();

  // CONCEITO: computed() para derivar o HTML de destaque de sintaxe a partir do snippet.
  // Roda apenas quando o signal snippet() muda — não a cada render.
  readonly highlighted = computed(() => {
    const { code, language } = this.snippet();
    try {
      return hljs.highlight(code, { language }).value;
    } catch {
      // Linguagem não registrada ou código vazio — retorna escapeado
      return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  });
}
