import './NoteItem.css';
import type { Note } from '../types';

interface NoteItemProps {
  note: Note;
  isSelected: boolean;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export function NoteItem({ note, isSelected, onEdit, onDelete }: NoteItemProps) {
  return (
    <li className={isSelected ? 'selected' : ''}>
      <div className="note-list-item-body" onClick={() => onEdit(note)}>
        <h3>{note.title}</h3>
        <p>{note.content.length > 120 ? `${note.content.slice(0, 120)}…` : note.content}</p>
        <span className="note-meta">
          Updated {new Date(note.updatedAt).toLocaleString()}
        </span>
      </div>
      <button
        type="button"
        className="danger"
        onClick={() => onDelete(note)}
        aria-label={`Delete note ${note.title}`}
      >
        Delete
      </button>
    </li>
  );
}
