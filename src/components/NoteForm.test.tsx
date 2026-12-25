import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeNote } from '../test/factories';
import type { Note } from '../types';
import { NoteForm } from './NoteForm';

function setup(editingNote: Note | null = null, submitting = false) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const onCancel = vi.fn();
  const props = { onSubmit, onCancel, submitting };
  const view = render(<NoteForm editingNote={editingNote} {...props} />);
  const rerender = (note: Note | null) => view.rerender(<NoteForm editingNote={note} {...props} />);
  return { onSubmit, onCancel, rerender, user: userEvent.setup() };
}

const titleBox = () => screen.getByRole('textbox', { name: 'Title' });
const contentBox = () => screen.getByRole('textbox', { name: 'Content' });

describe('NoteForm', () => {
  it('starts empty in create mode, without a Cancel button', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'New note' })).toBeInTheDocument();
    expect(titleBox()).toHaveValue('');
    expect(contentBox()).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
  });

  it('submits the typed title and content', async () => {
    const { onSubmit, user } = setup();

    await user.type(titleBox(), 'Books');
    await user.type(contentBox(), 'Dune');
    await user.click(screen.getByRole('button', { name: 'Create note' }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Books', 'Dune');
  });

  it('does not submit a whitespace-only title', async () => {
    const { onSubmit, user } = setup();

    await user.type(titleBox(), '   ');
    await user.click(screen.getByRole('button', { name: 'Create note' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('fills the fields from the note being edited and clears them afterwards', () => {
    const { rerender } = setup(makeNote({ id: 7 }));

    expect(screen.getByRole('heading', { name: 'Edit note #7' })).toBeInTheDocument();
    expect(titleBox()).toHaveValue('Groceries');
    expect(contentBox()).toHaveValue('Oat milk');

    rerender(null);

    expect(titleBox()).toHaveValue('');
    expect(contentBox()).toHaveValue('');
  });

  it('cancels editing', async () => {
    const { onCancel, onSubmit, user } = setup(makeNote());

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('disables both buttons while submitting', () => {
    setup(makeNote(), true);

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });
});
