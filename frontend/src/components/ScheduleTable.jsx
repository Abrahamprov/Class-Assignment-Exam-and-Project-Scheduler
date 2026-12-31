// A table that becomes stacked cards on phones
export default function ScheduleTable({ columns, rows, onEdit, onDelete }) {
  if (!rows) return <p>Loading...</p>
  if (rows.length === 0) return <p>Nothing is scheduled yet.</p>
  return (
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
  )
}
