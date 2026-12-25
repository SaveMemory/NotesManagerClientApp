import type { Note, PagedResult } from '../types';

export function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: 1,
    title: 'Groceries',
    content: 'Oat milk',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-01-02T10:00:00Z',
    isDeleted: false,
    deletedAt: null,
    rowVersion: 'AAAAAAAAF3E=',
    ...overrides,
  };
}

export function makePage(items: Note[], overrides: Partial<PagedResult<Note>> = {}): PagedResult<Note> {
  return { items, page: 1, pageSize: 10, totalCount: items.length, totalPages: 1, ...overrides };
}
