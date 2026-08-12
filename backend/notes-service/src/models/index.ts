import Stream from './Stream.model';
import NoteSubject from './NoteSubject.model';
import Note from './Note.model';
import NotePurchase from './NotePurchase.model';

// ─── Associations ─────────────────────────────────────────────────────────────

Stream.hasMany(NoteSubject, { foreignKey: 'streamId', as: 'subjects' });
NoteSubject.belongsTo(Stream, { foreignKey: 'streamId', as: 'stream' });

NoteSubject.hasMany(Note, { foreignKey: 'subjectId', as: 'notes' });
Note.belongsTo(NoteSubject, { foreignKey: 'subjectId', as: 'subject' });

// NotePurchase belongs to Note (no User model in this service — FK exists in DB)
Note.hasMany(NotePurchase, { foreignKey: 'noteId', as: 'purchases' });
NotePurchase.belongsTo(Note, { foreignKey: 'noteId', as: 'note' });

export { Stream, NoteSubject, Note, NotePurchase };
export default { Stream, NoteSubject, Note, NotePurchase };