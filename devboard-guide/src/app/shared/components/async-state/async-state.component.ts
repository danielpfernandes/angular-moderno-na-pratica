import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// CONCEITO: componente de slot com ng-content — o pai projeta o conteúdo certo
// para cada estado (loading, empty, error, content) e este componente decide qual mostrar.
// Diferente de *ngIf no pai: centraliza o padrão de "async state" em um lugar reutilizável.
// trade-off: ng-content múltiplo sempre renderiza todos os slots no DOM (display: none).
// Para conteúdo pesado, prefira @if no pai. Para estados leves (spinners, mensagens), é ok.
export type AsyncStatus = 'loading' | 'empty' | 'error' | 'content';

@Component({
  selector: 'app-async-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="async-state">
      @if (status() === 'loading') {
        <div class="async-state__loading" role="status" aria-label="Carregando...">
          <span class="async-state__spinner" aria-hidden="true"></span>
          <span>Carregando...</span>
        </div>
      } @else if (status() === 'empty') {
        <div class="async-state__empty">
          <ng-content select="[slot=empty]" />
        </div>
      } @else if (status() === 'error') {
        <div class="async-state__error" role="alert">
          <ng-content select="[slot=error]" />
        </div>
      } @else {
        <ng-content select="[slot=content]" />
      }
    </div>
  `,
  styles: [`
    .async-state__loading {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-6);
      color: var(--color-subtext-1);
      justify-content: center;
    }
    .async-state__spinner {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid var(--color-surface-2);
      border-top-color: var(--color-mauve);
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
      display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .async-state__empty, .async-state__error {
      padding: var(--space-6);
      text-align: center;
      color: var(--color-subtext-1);
    }
    .async-state__error { color: var(--color-red); }
  `],
})
export class AsyncStateComponent {
  readonly status = input.required<AsyncStatus>();
}
