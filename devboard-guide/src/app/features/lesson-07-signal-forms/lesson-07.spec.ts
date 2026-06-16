import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it, beforeEach } from 'vitest';
import { Lesson07Component } from './lesson-07.component';
import { LESSON_07_CONTENT } from './lesson-07.content';
import { LessonTrailService } from '../../core/lesson-trail.service';

describe('Lesson07Component — Signal Forms', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [Lesson07Component],
    });
    TestBed.overrideComponent(Lesson07Component, { set: { template: '' } });
  });

  it('formulário começa inválido quando título está vazio', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.canSubmit()).toBe(false);
    expect(component.titleError()).toBe('Informe um título.');
  });

  it('título com 2 caracteres falha minLength', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.setField('title', 'Ng');
    fixture.detectChanges();

    expect(component.canSubmit()).toBe(false);
    expect(component.titleError()).toBe('Use pelo menos 3 caracteres.');
  });

  it('URL válida passa no pattern', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.setField('title', 'Angular Signals');
    component.setField('url', 'https://angular.dev');
    fixture.detectChanges();

    expect(component.urlError()).toBe('');
    expect(component.canSubmit()).toBe(true);
  });

  it('URL inválida falha no pattern', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.setField('title', 'Angular Signals');
    component.setField('url', 'angular.dev');
    fixture.detectChanges();

    expect(component.urlError()).toContain('http://');
    expect(component.canSubmit()).toBe(false);
  });

  it('submit válido adiciona item ao signal items', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.setField('title', 'Resource API');
    component.setField('url', 'https://angular.dev/guide/http');
    component.setField('notes', 'Rever httpResource');
    component.setField('tags', 'angular, http, signals');
    fixture.detectChanges();

    component.submitItem();

    expect(component.items()).toHaveLength(1);
    expect(component.items()[0]?.title).toBe('Resource API');
    expect(component.items()[0]?.url).toBe('https://angular.dev/guide/http');
    expect(component.items()[0]?.tags).toEqual(['angular', 'http', 'signals']);
  });

  it('formulário reseta após submit', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.setField('title', 'Signal Forms');
    component.setField('url', 'https://angular.dev');
    fixture.detectChanges();

    component.submitItem();

    expect(component.model()).toEqual({ title: '', url: '', notes: '', tags: '' });
    expect(component.canSubmit()).toBe(false);
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson07Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('07-signal-forms').status).toBe('in_progress');
  });

  it('conteúdo tem teoria, beforeAfter e perguntas de entrevista', () => {
    expect(LESSON_07_CONTENT.theory).toHaveLength(4);
    expect(LESSON_07_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_07_CONTENT.interviewQA).toHaveLength(4);
  });

  it('snippet usa a API real form(signal(model), schema)', () => {
    const snippet = LESSON_07_CONTENT.codeSnippets[0]!;
    expect(snippet.code).toContain('form(this.model');
    expect(snippet.code).toContain('required(path.title)');
    expect(snippet.code).toContain('minLength(path.title, 3)');
    expect(snippet.annotations.length).toBeGreaterThanOrEqual(3);
  });
});
