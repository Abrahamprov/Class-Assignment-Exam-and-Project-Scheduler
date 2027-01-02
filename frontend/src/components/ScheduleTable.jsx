// Wide tables remain usable on phones through their scrollable wrapper.
export default function ScheduleTable({ columns, rows, onEdit, onDelete }) {
  if (!rows) return <p className="workspace-empty-copy">Loading…</p>
  if (rows.length === 0) return <p className="workspace-empty-copy">Nothing is scheduled yet.</p>
  return (
    <div className="schedule-table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map(([title]) => <th key={title}>{title}</th>)}
            {onDelete && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map(([title, value]) => <td key={title} data-label={title}>{value(row)}</td>)}
              {onDelete && (
                <td data-label="Actions">
                  <button type="button" onClick={() => onEdit(row)}>Edit</button>{' '}
                  <button type="button" onClick={() => onDelete(row)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
