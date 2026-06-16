import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BeforeAfter } from '../../../core/models/lesson.model';
import { CodeBlockComponent } from '../code-block/code-block.component';

// CONCEITO: componente puramente de apresentação — recebe dados via input(), sem estado local.
// Compõe CodeBlockComponent para reutilizar highlight.js sem duplicar lógica.
@Component({
  selector: 'app-before-after',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlockComponent],
  template: `
    <section class="ba" aria-label="Antes vs Agora">
      <h3 class="ba__heading">Antes vs Agora</h3>
      <div class="ba__grid">
        <div class="ba__col">
          <p class="ba__col-label ba__col-label--before">
            {{ data().beforeLabel ?? 'Antes (padrão antigo)' }}
          </p>
          <app-code-block [snippet]="data().before" />
        </div>
        <div class="ba__col">
          <p class="ba__col-label ba__col-label--after">
            {{ data().afterLabel ?? 'Agora (Angular moderno)' }}
          </p>
          <app-code-block [snippet]="data().after" />
        </div>
      </div>
    </section>
  `,
  styles: [`
    .ba__heading {
      font-size: 1rem;
      font-weight: 600;
      color: var(--color-text);
      margin: 0 0 var(--space-3);
    }
    .ba__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
    }
    @media (max-width: 768px) {
      .ba__grid { grid-template-columns: 1fr; }
    }
    .ba__col-label {
      margin: 0 0 var(--space-2);
      font-size: 0.8125rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ba__col-label--before { color: var(--color-red); }
    .ba__col-label--after { color: var(--color-green); }
    .ba__col {
      min-width: 0;
    }
  `],
})
export class BeforeAfterComponent {
  readonly data = input.required<BeforeAfter>();
}
