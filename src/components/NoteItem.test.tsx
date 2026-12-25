import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeNote } from '../test/factories';
import { NoteItem } from './NoteItem';

function setup(note = makeNote(), isSelected = false) {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  render(<NoteItem note={note} isSelected={isSelected} onEdit={onEdit} onDelete={onDelete} />);
  return { note, onEdit, onDelete, user: userEvent.setup() };
}

describe('NoteItem', () => {
  it('shows the title, content and update time', () => {
    const { note } = setup();

    expect(screen.getByRole('heading', { name: 'Groceries' })).toBeInTheDocument();
    expect(screen.getByText('Oat milk')).toBeInTheDocument();
    expect(screen.getByText(`Updated ${new Date(note.updatedAt).toLocaleString()}`)).toBeInTheDocument();
  });

  it('shows content of exactly 120 characters in full', () => {
    setup(makeNote({ content: 'a'.repeat(120) }));

    expect(screen.getByText('a'.repeat(120))).toBeInTheDocument();
  });

  it('truncates content longer than 120 characters', () => {
    setup(makeNote({ content: 'a'.repeat(121) }));

    expect(screen.getByText(`${'a'.repeat(120)}…`)).toBeInTheDocument();
  });

  it.each([
    [true, 'selected'],
    [false, ''],
  ])('sets the class when isSelected is %s', (isSelected, className) => {
    setup(makeNote(), isSelected);

    expect(screen.getByRole('listitem').className).toBe(className);
  });

  it('edits the note when its body is clicked', async () => {
    const { note, onEdit, onDelete, user } = setup();

    await user.click(screen.getByText('Oat milk'));

    expect(onEdit).toHaveBeenCalledExactlyOnceWith(note);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('deletes without editing when Delete is clicked', async () => {
    const { note, onEdit, onDelete, user } = setup();

    await user.click(screen.getByRole('button', { name: 'Delete note Groceries' }));

    expect(onDelete).toHaveBeenCalledExactlyOnceWith(note);
    expect(onEdit).not.toHaveBeenCalled();
  });
});
