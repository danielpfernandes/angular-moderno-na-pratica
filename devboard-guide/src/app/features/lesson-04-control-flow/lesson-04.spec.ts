// NOTA: TestBed.overrideComponent para isolar lógica dos signals sem template JIT.
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { Lesson04Component } from './lesson-04.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_04_CONTENT } from './lesson-04.content';

describe('Lesson04Component — lógica de filtro e ordenação', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
      ],
      imports: [Lesson04Component],
    });
    TestBed.overrideComponent(Lesson04Component, { set: { template: '' } });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('filter começa como "all" e mostra todos os repositórios', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;
    expect(comp.filter()).toBe('all');
    expect(comp.filtered().length).toBeGreaterThan(0);
  });

  it('filtrar por "TypeScript" retorna apenas repos TypeScript', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.filter.set('TypeScript');
    const result = comp.filtered();

    expect(result.length).toBeGreaterThan(0);
    expect(result.every(r => r.language === 'TypeScript')).toBe(true);
  });

  it('filtrar por "TypeScript" reduz o total de repos', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const total = comp.filtered().length;
    comp.filter.set('TypeScript');
    expect(comp.filtered().length).toBeLessThan(total);
  });

  it('sort "stars" ordena por stargazers_count descendente', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.sort.set('stars');
    const result = comp.filtered();

    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1]!.stargazers_count).toBeGreaterThanOrEqual(result[i]!.stargazers_count);
    }
  });

  it('sort "updated" ordena por updated_at descendente', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.sort.set('updated');
    const result = comp.filtered();

    for (let i = 1; i < result.length; i++) {
      const prev = new Date(result[i - 1]!.updated_at).getTime();
      const curr = new Date(result[i]!.updated_at).getTime();
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });

  it('filtrar por linguagem inexistente retorna lista vazia', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.filter.set('Rust');
    expect(comp.filtered()).toHaveLength(0);
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson04Component);
    fixture.detectChanges();
    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('04-control-flow').status).toBe('in_progress');
  });

  it('o conteúdo tem 3 blocos de teoria', () => {
    expect(LESSON_04_CONTENT.theory).toHaveLength(3);
  });

  it('o conteúdo tem beforeAfter (*ngFor vs @for)', () => {
    expect(LESSON_04_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_04_CONTENT.beforeAfter?.before.code).toContain('*ngFor');
    expect(LESSON_04_CONTENT.beforeAfter?.after.code).toContain('@for');
  });

  it('o conteúdo tem 3 perguntas de entrevista', () => {
    expect(LESSON_04_CONTENT.interviewQA).toHaveLength(3);
  });

  it('o snippet de código contém track e @for', () => {
    const snippet = LESSON_04_CONTENT.codeSnippets[0]!;
    expect(snippet.code).toContain('track repo.id');
    expect(snippet.code).toContain('@for');
    expect(snippet.code).toContain('@switch');
  });
});
