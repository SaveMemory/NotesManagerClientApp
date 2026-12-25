import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeNote, makePage } from '../test/factories';
import { ApiError, notesApi } from './notesApi';

const fetchMock = vi.fn<typeof fetch>();

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const jsonHeaders = { 'Content-Type': 'application/json' };

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('notesApi requests', () => {
  it('requests a page of notes with default paging', async () => {
    const page = makePage([makeNote()]);
    fetchMock.mockResolvedValue(json(page));

    await expect(notesApi.getAll()).resolves.toEqual(page);
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/notes?page=1&pageSize=20');
  });

  it('requests a single note', async () => {
    fetchMock.mockResolvedValue(json(makeNote({ id: 5 })));

    await expect(notesApi.getById(5)).resolves.toMatchObject({ id: 5 });
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/notes/5');
  });

  it('creates a note with a JSON POST', async () => {
    fetchMock.mockResolvedValue(json(makeNote(), 201));
    const dto = { title: 'T', content: 'C' };

    await notesApi.create(dto);

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/notes', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(dto),
    });
  });

  it('updates a note with a JSON PUT including the row version', async () => {
    fetchMock.mockResolvedValue(json(makeNote()));
    const dto = { title: 'T', content: 'C', rowVersion: 'abc=' };

    await notesApi.update(3, dto);

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/notes/3', {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify(dto),
    });
  });

  it('resolves to undefined when delete returns 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(notesApi.remove(3)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/notes/3', { method: 'DELETE' });
  });
});

describe('notesApi errors', () => {
  it.each([
    [{ title: 'Conflict', detail: 'Row changed' }, 'Row changed'],
    [{ title: 'Conflict' }, 'Conflict'],
  ])('takes the message from problem details %o', async (problem, message) => {
    fetchMock.mockResolvedValue(json(problem, 409));

    const error = await notesApi.getById(1).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, message, problem });
  });

  it('falls back to the status text when the body is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('boom', { status: 500, statusText: 'Internal Server Error' }));

    await expect(notesApi.getById(1)).rejects.toMatchObject({
      status: 500,
      message: 'Internal Server Error',
      problem: undefined,
    });
  });
});
