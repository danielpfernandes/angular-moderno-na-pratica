// NOTA: signal inputs (input.required) requerem AOT — TestBed.overrideComponent para isolar.
// provideHttpClientTesting impede requisições reais da RepoDetailComponent.
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { Lesson05Component } from './lesson-05.component';
import { RepoDetailComponent } from './repo-detail/repo-detail.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_05_CONTENT } from './lesson-05.content';

describe('Lesson05Component — Routing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
      imports: [Lesson05Component],
    });
    TestBed.overrideComponent(Lesson05Component, { set: { template: '' } });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(Lesson05Component);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson05Component);
    fixture.detectChanges();
    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('05-routing').status).toBe('in_progress');
  });

  it('demoRepos contém repos com owner e name', () => {
    const fixture = TestBed.createComponent(Lesson05Component);
    fixture.detectChanges();
    const repos = fixture.componentInstance['demoRepos'];
    expect(repos.length).toBeGreaterThan(0);
    repos.forEach((r: { owner: string; name: string }) => {
      expect(r.owner).toBeTruthy();
      expect(r.name).toBeTruthy();
    });
  });

  it('o conteúdo tem 4 blocos de teoria', () => {
    expect(LESSON_05_CONTENT.theory).toHaveLength(4);
  });

  it('o conteúdo tem beforeAfter (ActivatedRoute vs input())', () => {
    expect(LESSON_05_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_05_CONTENT.beforeAfter?.before.code).toContain('ActivatedRoute');
    expect(LESSON_05_CONTENT.beforeAfter?.after.code).toContain('input.required');
  });

  it('o conteúdo tem 4 perguntas de entrevista', () => {
    expect(LESSON_05_CONTENT.interviewQA).toHaveLength(4);
  });

  it('o snippet menciona withComponentInputBinding e input.required', () => {
    const snippet = LESSON_05_CONTENT.codeSnippets[0]!;
    expect(snippet.code).toContain('withComponentInputBinding');
    expect(snippet.code).toContain('input.required');
  });
});

describe('RepoDetailComponent — rota de detalhe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
      imports: [RepoDetailComponent],
    });
    // Override necessário: template usa signal inputs (owner, name) que não funcionam em JIT
    TestBed.overrideComponent(RepoDetailComponent, { set: { template: '' } });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(RepoDetailComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('goBack() não lança erro', () => {
    const fixture = TestBed.createComponent(RepoDetailComponent);
    fixture.detectChanges();
    expect(() => fixture.componentInstance.goBack()).not.toThrow();
  });
});
