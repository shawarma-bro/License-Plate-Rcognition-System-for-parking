import { Trash2 } from 'lucide-react'

export default function Table({ rows, onDelete }) {
  return (
    <div style={{ overflowX:'auto' }}>
      <table className="tbl">
        <thead>
          <tr>
            {['Plate','Entry Time','Exit Time','Duration','Cost','Status',''].map(h => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} style={{ textAlign:'center', color:'var(--muted)', padding:'40px 0' }}>
                No records found
              </td>
            </tr>
          )}
          {rows.map(r => (
            <tr key={r.id}>
              <td>
                <span style={{
                  fontFamily:'Syne', fontWeight:700, fontSize:13,
                  letterSpacing:1, color:'var(--cyan)'
                }}>{r.plate}</span>
              </td>
              <td style={{ color:'var(--muted)', fontSize:13 }}>{r.entry_time}</td>
              <td style={{ color:'var(--muted)', fontSize:13 }}>{r.exit_time || '—'}</td>
              <td>{r.duration ? `${r.duration.toFixed(1)}h` : '—'}</td>
              <td style={{ color:'var(--lime)', fontWeight:600 }}>
                {r.cost ? `₹${r.cost}` : '—'}
              </td>
              <td>
                <span className={`badge badge-${r.status === 'IN' ? 'in' : 'out'}`}>
                  {r.status}
                </span>
              </td>
              <td>
                <button
                  className="btn btn-danger"
                  style={{ padding:'6px 10px', fontSize:13 }}
                  onClick={() => onDelete(r.id)}
                >
                  <Trash2 size={13} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
