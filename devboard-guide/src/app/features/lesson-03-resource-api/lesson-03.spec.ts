// NOTA: TestBed.overrideComponent substitui o template para isolar lógica de signals.
// provideHttpClientTesting() impede requisições reais ao GitHub.
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { Lesson03Component } from './lesson-03.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_03_CONTENT } from './lesson-03.content';

describe('Lesson03Component — lógica de Resource API', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
      imports: [Lesson03Component],
    });
    TestBed.overrideComponent(Lesson03Component, { set: { template: '' } });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('query começa como string vazia', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    expect(fixture.componentInstance.query()).toBe('');
  });

  it('debouncedQuery começa como string vazia (initialValue)', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    expect(fixture.componentInstance.debouncedQuery()).toBe('');
  });

  it('repos não está carregando quando query é vazia (factory retorna undefined)', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    // ResourceStatus é const enum (apagado em build) — comparamos via isLoading()
    expect(fixture.componentInstance.repos.isLoading()).toBe(false);
    expect(fixture.componentInstance.repos.value()).toBeUndefined();
  });

  it('asyncStatus é "empty" quando repos está Idle', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    expect(fixture.componentInstance.asyncStatus()).toBe('empty');
  });

  it('repos.reload() pode ser chamado sem lançar erro', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    expect(() => fixture.componentInstance.repos.reload()).not.toThrow();
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson03Component);
    fixture.detectChanges();
    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('03-resource-api').status).toBe('in_progress');
  });

  it('o conteúdo tem 4 blocos de teoria', () => {
    expect(LESSON_03_CONTENT.theory).toHaveLength(4);
  });

  it('o conteúdo tem beforeAfter (Observable vs httpResource)', () => {
    expect(LESSON_03_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_03_CONTENT.beforeAfter?.before.code).toContain('async');
    expect(LESSON_03_CONTENT.beforeAfter?.after.code).toContain('httpResource');
  });

  it('o conteúdo tem 4 perguntas de entrevista', () => {
    expect(LESSON_03_CONTENT.interviewQA).toHaveLength(4);
  });

  it('o snippet tem ao menos 5 anotações', () => {
    const snippet = LESSON_03_CONTENT.codeSnippets[0]!;
    expect(snippet.annotations.length).toBeGreaterThanOrEqual(5);
  });
});
