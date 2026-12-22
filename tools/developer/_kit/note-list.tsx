/** Box with sentences a visitor should read before using a result; nothing when there are none. */
export const NoteList = ({ notes }: { notes: readonly string[] }) =>
  notes.length > 0 && (
    <ul className="space-y-1 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
