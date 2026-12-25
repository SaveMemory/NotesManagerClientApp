import './NoteList.css';
import type { Note } from '../types';
import { NoteItem } from './NoteItem';

interface NoteListProps {
  notes: Note[];
  selectedId?: number;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export function NoteList({ notes, selectedId, onEdit, onDelete }: NoteListProps) {
  if (notes.length === 0) {
    return <p className="empty-state">No notes yet — create your first one.</p>;
  }

  return (
    <ul className="note-list">
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          isSelected={note.id === selectedId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
