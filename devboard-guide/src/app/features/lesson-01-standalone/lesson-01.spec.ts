// NOTA: Em JIT (npx vitest), signal inputs não funcionam em template bindings.
// TestBed.overrideComponent substitui o template por um vazio para isolar a lógica.
// Use `ng test` (Node.js ≥ v24.15.0) para testes de template completo.
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { Lesson01Component } from './lesson-01.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_01_CONTENT } from './lesson-01.content';

describe('Lesson01Component', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
      ],
      imports: [Lesson01Component],
    });
    // Substitui o template por um vazio para evitar erros de binding de signal inputs em JIT.
    // A lógica do componente (signals, service calls) continua testável.
    TestBed.overrideComponent(Lesson01Component, { set: { template: '' } });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(Lesson01Component);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson01Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('01-standalone').status).toBe('in_progress');
  });

  it('o conteúdo tem ao menos 3 blocos de teoria', () => {
    expect(LESSON_01_CONTENT.theory.length).toBeGreaterThanOrEqual(3);
  });

  it('o conteúdo tem ao menos 1 snippet de código anotado', () => {
    const snippetsWithAnnotations = LESSON_01_CONTENT.codeSnippets.filter(
      s => s.annotations.length > 0
    );
    expect(snippetsWithAnnotations.length).toBeGreaterThanOrEqual(1);
  });

  it('o conteúdo tem ao menos 1 pergunta de entrevista', () => {
    expect(LESSON_01_CONTENT.interviewQA.length).toBeGreaterThanOrEqual(1);
  });

  it('o conteúdo tem beforeAfter (padrão antigo vs novo)', () => {
    expect(LESSON_01_CONTENT.beforeAfter).toBeDefined();
  });

  it('o id do conteúdo corresponde à rota da aula', () => {
    expect(LESSON_01_CONTENT.id).toBe('01-standalone');
  });
});
