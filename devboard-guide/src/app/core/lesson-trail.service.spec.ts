import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { LessonTrailService } from './lesson-trail.service';
import { LESSONS } from './lessons.registry';

describe('LessonTrailService', () => {
  let service: LessonTrailService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    service = TestBed.inject(LessonTrailService);
  });

  it('expõe todas as aulas carregadas', () => {
    expect(service.lessons()).toHaveLength(LESSONS.length);
  });

  it('inicia sem progresso registrado', () => {
    expect(Object.keys(service.progress())).toHaveLength(0);
    expect(service.completedCount()).toBe(0);
    expect(service.isTrailComplete()).toBe(false);
  });

  it('markInProgress muda status para in_progress', () => {
    service.markInProgress('01-standalone');
    expect(service.progressFor('01-standalone').status).toBe('in_progress');
  });

  it('markInProgress não regride status de completed para in_progress', () => {
    service.markCompleted('01-standalone');
    service.markInProgress('01-standalone');
    expect(service.progressFor('01-standalone').status).toBe('completed');
  });

  it('markCompleted incrementa completedCount', () => {
    service.markCompleted('01-standalone');
    expect(service.completedCount()).toBe(1);
  });

  it('isTrailComplete só é true quando todas as aulas estão concluídas', () => {
    LESSONS.forEach(l => service.markCompleted(l.id));
    expect(service.isTrailComplete()).toBe(true);
  });

  it('progressFor retorna status not_started para id desconhecido', () => {
    expect(service.progressFor('inexistente').status).toBe('not_started');
  });

  it('prevLesson retorna undefined para a primeira aula', () => {
    const first = LESSONS[0]!;
    expect(service.prevLesson(first.id)).toBeUndefined();
  });

  it('nextLesson retorna undefined para a última aula', () => {
    const last = LESSONS[LESSONS.length - 1]!;
    expect(service.nextLesson(last.id)).toBeUndefined();
  });

  it('prevLesson e nextLesson retornam as aulas adjacentes corretas', () => {
    const second = LESSONS[1]!;
    expect(service.prevLesson(second.id)?.id).toBe(LESSONS[0]!.id);
    expect(service.nextLesson(second.id)?.id).toBe(LESSONS[2]!.id);
  });

  it('lessonById encontra a aula pelo id', () => {
    expect(service.lessonById('01-standalone')?.title).toBeDefined();
  });
});
