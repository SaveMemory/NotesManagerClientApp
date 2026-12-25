import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeNote } from '../test/factories';
import { NoteList } from './NoteList';

describe('NoteList', () => {
  it('shows an empty state when there are no notes', () => {
    render(<NoteList notes={[]} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText(/no notes yet/i)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders each note and marks only the selected one', () => {
    const notes = [makeNote({ id: 1, title: 'First' }), makeNote({ id: 2, title: 'Second' })];

    render(<NoteList notes={notes} selectedId={2} onEdit={vi.fn()} onDelete={vi.fn()} />);

    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('First');
    expect(first).not.toHaveClass('selected');
    expect(second).toHaveTextContent('Second');
    expect(second).toHaveClass('selected');
  });
});
