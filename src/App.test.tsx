import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, notesApi } from './api/notesApi';
import App from './App';
import { makeNote, makePage } from './test/factories';

const note = makeNote();

beforeEach(() => {
  vi.spyOn(notesApi, 'getAll').mockResolvedValue(makePage([note]));
  vi.spyOn(notesApi, 'create').mockResolvedValue(note);
  vi.spyOn(notesApi, 'update').mockResolvedValue(note);
  vi.spyOn(notesApi, 'remove').mockResolvedValue(undefined);
});

async function renderLoaded() {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole('heading', { name: 'Groceries' });
  return user;
}

describe('App loading', () => {
  it('loads the first page of notes', async () => {
    await renderLoaded();

    expect(notesApi.getAll).toHaveBeenCalledWith(1, 10);
  });

  it('explains when the API cannot be reached', async () => {
    vi.mocked(notesApi.getAll).mockRejectedValue(new TypeError('Failed to fetch'));

    render(<App />);

    expect(await screen.findByText('Failed to load notes. Is the API running?')).toBeInTheDocument();
  });

  it('loads another page', async () => {
    vi.mocked(notesApi.getAll).mockResolvedValue(makePage([note], { totalPages: 2 }));
    const user = await renderLoaded();

    await user.click(screen.getByRole('button', { name: /next/i }));

    expect(notesApi.getAll).toHaveBeenLastCalledWith(2, 10);
  });
});

describe('App saving', () => {
  it('creates a note and reloads the list', async () => {
    const user = await renderLoaded();

    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Books');
    await user.click(screen.getByRole('button', { name: 'Create note' }));

    expect(notesApi.create).toHaveBeenCalledWith({ title: 'Books', content: '' });
    expect(notesApi.getAll).toHaveBeenCalledTimes(2);
  });

  it('updates the selected note with its row version and leaves edit mode', async () => {
    const user = await renderLoaded();

    await user.click(screen.getByText('Oat milk', { selector: 'p' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(notesApi.update).toHaveBeenCalledWith(note.id, {
      title: note.title,
      content: note.content,
      rowVersion: note.rowVersion,
    });
    expect(await screen.findByRole('heading', { name: 'New note' })).toBeInTheDocument();
  });

  it('keeps edit mode and warns on a concurrency conflict', async () => {
    vi.mocked(notesApi.update).mockRejectedValue(new ApiError(409, 'Conflict'));
    const user = await renderLoaded();

    await user.click(screen.getByText('Oat milk', { selector: 'p' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText(/changed elsewhere/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Edit note #1' })).toBeInTheDocument();
  });

  it('leaves edit mode and reloads when the note no longer exists', async () => {
    vi.mocked(notesApi.update).mockRejectedValue(new ApiError(404, 'Not Found'));
    const user = await renderLoaded();

    await user.click(screen.getByText('Oat milk', { selector: 'p' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('heading', { name: 'New note' })).toBeInTheDocument();
    expect(notesApi.getAll).toHaveBeenCalledTimes(2);
  });
});

describe('App deleting', () => {
  it('deletes after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const user = await renderLoaded();

    await user.click(screen.getByRole('button', { name: 'Delete note Groceries' }));

    expect(window.confirm).toHaveBeenCalledWith('Delete "Groceries"?');
    expect(notesApi.remove).toHaveBeenCalledWith(note.id);
  });

  it('does nothing when the confirmation is dismissed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const user = await renderLoaded();

    await user.click(screen.getByRole('button', { name: 'Delete note Groceries' }));

    expect(notesApi.remove).not.toHaveBeenCalled();
  });
});
