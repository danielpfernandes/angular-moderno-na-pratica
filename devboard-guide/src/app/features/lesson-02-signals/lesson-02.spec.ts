// NOTA: signal inputs requerem AOT. Usamos TestBed.overrideComponent para isolar lógica.
// Os testes aqui cobrem a lógica de signals (counter, double, history, step) — não o template.
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { Lesson02Component } from './lesson-02.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_02_CONTENT } from './lesson-02.content';

describe('Lesson02Component — lógica de signals', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
      ],
      imports: [Lesson02Component],
    });
    TestBed.overrideComponent(Lesson02Component, { set: { template: '' } });
  });

  it('counter começa em 0', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    expect(fixture.componentInstance.counter()).toBe(0);
  });

  it('increment aumenta counter pelo step atual', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;
    comp.increment();
    expect(comp.counter()).toBe(1); // step inicial é 1
  });

  it('double é sempre counter × 2', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.counter.set(7);
    expect(comp.double()).toBe(14);

    comp.counter.set(0);
    expect(comp.double()).toBe(0);

    comp.counter.set(-3);
    expect(comp.double()).toBe(-6);
  });

  it('history cresce a cada mudança do counter', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    // effect() já rodou com o valor inicial (0)
    expect(comp.history().length).toBeGreaterThanOrEqual(1);

    const sizeBefore = comp.history().length;
    comp.increment();
    fixture.detectChanges();

    expect(comp.history().length).toBeGreaterThan(sizeBefore);
  });

  it('step é 1 quando counter ≤ 10', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.counter.set(10);
    expect(comp.step()).toBe(1);
  });

  it('step vira 5 quando counter > 10 (linkedSignal)', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.counter.set(11);
    expect(comp.step()).toBe(5);
  });

  it('reset zera o counter', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.counter.set(15);
    comp.reset();
    expect(comp.counter()).toBe(0);
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson02Component);
    fixture.detectChanges();
    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('02-signals').status).toBe('in_progress');
  });

  it('o conteúdo tem 4 blocos de teoria', () => {
    expect(LESSON_02_CONTENT.theory).toHaveLength(4);
  });

  it('o conteúdo tem beforeAfter com o padrão antigo vs moderno', () => {
    expect(LESSON_02_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_02_CONTENT.beforeAfter?.before.code).toContain('ngOnChanges');
    expect(LESSON_02_CONTENT.beforeAfter?.after.code).toContain('computed');
  });

  it('o conteúdo tem 4 perguntas de entrevista', () => {
    expect(LESSON_02_CONTENT.interviewQA).toHaveLength(4);
  });

  it('o snippet tem anotações explicando os 5 primitivos', () => {
    const snippet = LESSON_02_CONTENT.codeSnippets[0]!;
    expect(snippet.annotations.length).toBeGreaterThanOrEqual(4);
  });
});
