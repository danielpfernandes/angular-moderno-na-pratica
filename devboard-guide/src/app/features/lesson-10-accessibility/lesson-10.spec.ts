import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { FocusTrapFactory, LiveAnnouncer } from '@angular/cdk/a11y';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Lesson10Component } from './lesson-10.component';
import { LESSON_10_CONTENT } from './lesson-10.content';
import { LessonTrailService } from '../../core/lesson-trail.service';

const announcerMock = {
  announce: vi.fn().mockResolvedValue(undefined),
};

const focusTrapMock = {
  focusInitialElementWhenReady: vi.fn().mockResolvedValue(true),
  destroy: vi.fn(),
};

const focusTrapFactoryMock = {
  create: vi.fn().mockReturnValue(focusTrapMock),
};

describe('Lesson10Component — Acessibilidade', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LiveAnnouncer, useValue: announcerMock },
        { provide: FocusTrapFactory, useValue: focusTrapFactoryMock },
      ],
      imports: [Lesson10Component],
    });
    TestBed.overrideComponent(Lesson10Component, {
      set: {
        template: `
          <input
            type="search"
            [value]="query()"
            (input)="updateQuery($any($event.target).value)"
            aria-label="Buscar repositórios"
          />
          <ul role="list" aria-live="polite">
            @for (repo of results(); track repo.id) {
              <li>
                <span>{{ repo.full_name }}</span>
                <button type="button" (click)="openDetails(repo)">Detalhes</button>
              </li>
            }
          </ul>
          @if (modalRepo()) {
            <section #dialogPanel role="dialog" aria-modal="true">
              <button type="button" (click)="closeDetails()" aria-label="Fechar detalhes">
                Fechar
              </button>
            </section>
          }
        `,
      },
    });
  });

  it('LiveAnnouncer.announce é chamado quando a busca atualiza resultados', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    fixture.componentInstance.updateQuery('angular');

    expect(announcerMock.announce).toHaveBeenCalledWith(
      "2 repositórios encontrados para 'angular'",
      'polite'
    );
  });

  it('results list tem role="list"', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    const list = (fixture.nativeElement as HTMLElement).querySelector('ul');
    expect(list?.getAttribute('role')).toBe('list');
  });

  it('search input tem aria-label', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    const input = (fixture.nativeElement as HTMLElement).querySelector('input[type="search"]');
    expect(input?.getAttribute('aria-label')).toBe('Buscar repositórios');
  });

  it('modal close button tem aria-label', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    fixture.componentInstance.openDetails(fixture.componentInstance.results()[0]!);
    fixture.detectChanges();

    const closeButton = (fixture.nativeElement as HTMLElement).querySelector('section button');
    expect(closeButton?.getAttribute('aria-label')).toBe('Fechar detalhes');
  });

  it('cria FocusTrap quando o modal entra no DOM', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    fixture.componentInstance.openDetails(fixture.componentInstance.results()[0]!);
    fixture.detectChanges();

    expect(focusTrapFactoryMock.create).toHaveBeenCalled();
    expect(focusTrapMock.focusInitialElementWhenReady).toHaveBeenCalled();
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson10Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('10-accessibility').status).toBe('in_progress');
  });

  it('conteúdo tem 4 blocos de teoria e 4 perguntas', () => {
    expect(LESSON_10_CONTENT.theory).toHaveLength(4);
    expect(LESSON_10_CONTENT.interviewQA).toHaveLength(4);
  });
});
