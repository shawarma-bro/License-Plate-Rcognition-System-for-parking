import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DetectWidget from '../components/DetectWidget'
import { X, Receipt } from 'lucide-react'

const API = '/api'

function BillModal({ data, onClose }) {
  const duration = parseFloat(data.duration || 0)
  const hours    = Math.ceil(duration)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-box"
        initial={{ opacity:0, scale:.85, y:30 }}
        animate={{ opacity:1, scale:1, y:0 }}
        exit={{ opacity:0, scale:.9, y:20 }}
        transition={{ type:'spring', stiffness:220, damping:22 }}
        onClick={e => e.stopPropagation()}
        style={{ minWidth:380 }}
      >
        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:52, marginBottom:8 }}>🧾</div>
          <h2 style={{ fontSize:22 }}>Parking Receipt</h2>
          <p style={{ color:'var(--muted)', fontSize:13 }}>Thank you for visiting!</p>
        </div>

        {/* Plate */}
        <div style={{ textAlign:'center', marginBottom:20 }}>
          <div className="plate-box">{data.plate}</div>
        </div>

        {/* Bill breakdown */}
        <div style={{
          background:'rgba(255,255,255,.04)',
          border:'1px solid var(--border)',
          borderRadius:12, padding:16, marginBottom:20
        }}>
          {[
            { label:'Entry Time',    value: data.entry_time },
            { label:'Exit Time',     value: data.exit_time },
            { label:'Duration',      value: `${duration.toFixed(1)} hrs (${hours} hr billed)` },
            { label:'First Hour',    value: '₹50.00' },
            ...(hours > 1 ? [{ label:`Extra ${hours-1} hr(s) × ₹20`, value:`₹${(hours-1)*20}.00` }] : []),
          ].map(row => (
            <div key={row.label} style={{
              display:'flex', justifyContent:'space-between',
              padding:'8px 0', borderBottom:'1px solid var(--border)',
              fontSize:14
            }}>
              <span style={{ color:'var(--muted)' }}>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}

          {/* Total */}
          <div style={{
            display:'flex', justifyContent:'space-between',
            padding:'14px 0 4px', alignItems:'center'
          }}>
            <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:15 }}>TOTAL DUE</span>
            <span style={{
              fontFamily:'Syne', fontWeight:800, fontSize:28,
              color:'var(--lime)'
            }}>₹{data.cost}</span>
          </div>
        </div>

        {/* SMS note */}
        <div style={{
          background:'rgba(0,229,255,.06)', border:'1px solid rgba(0,229,255,.15)',
          borderRadius:8, padding:'10px 14px', fontSize:13, color:'var(--cyan)',
          marginBottom:20
        }}>
          📱 SMS receipt sent to registered number
        </div>

        <button
          className="btn btn-primary"
          style={{ width:'100%', justifyContent:'center', padding:'13px 0', fontSize:15 }}
          onClick={onClose}
        >
          ✅ Done
        </button>
      </motion.div>
    </div>
  )
}

export default function Exit() {
  const [bill,  setBill]  = useState(null)
  const [error, setError] = useState('')

  const handleConfirm = async ({ plate }) => {
    setError('')
    try {
      const res  = await fetch(`${API}/exit`, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ plate })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Exit failed')
      setBill(data)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="page-title">Vehicle Exit</h1>
      <p className="page-sub">Detect plate · Calculate bill · Process exit</p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, alignItems:'start' }}>

        <div className="card">
          <h3 style={{ marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
            <span>🚪</span> Upload Exit Image
          </h3>
          <DetectWidget
            onConfirm={handleConfirm}
            confirmLabel="Process Exit & Bill"
            confirmColor="btn-danger"
          />
          {error && (
            <div style={{
              marginTop:16, background:'rgba(255,82,82,.1)',
              border:'1px solid rgba(255,82,82,.3)', borderRadius:10,
              padding:'12px 16px', color:'var(--danger)'
            }}>
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Info side */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="card">
            <h4 style={{ marginBottom:14, color:'var(--orange)', fontSize:14 }}>📋 Exit Process</h4>
            {[
              { n:'01', label:'Upload exit photo',     sub:'Rear or front with visible plate' },
              { n:'02', label:'AI reads plate',        sub:'Matches against active entries' },
              { n:'03', label:'Duration calculated',   sub:'Entry to exit, rounded to hour' },
              { n:'04', label:'Bill generated + SMS',  sub:'Payment at booth · Receipt printed' },
            ].map(s => (
              <div key={s.n} style={{ display:'flex', gap:12, marginBottom:12 }}>
                <div style={{
                  width:30, height:30, borderRadius:8,
                  background:'rgba(255,145,0,.1)', flexShrink:0,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:'Syne', fontWeight:800, fontSize:12, color:'var(--orange)'
                }}>{s.n}</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:13 }}>{s.label}</div>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>{s.sub}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ background:'linear-gradient(135deg,#1a1000,#2a1c00)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <Receipt size={16} color="var(--orange)" />
              <h4 style={{ color:'var(--orange)', fontSize:14 }}>Billing Formula</h4>
            </div>
            <div style={{ fontSize:14, lineHeight:1.8 }}>
              <div>🕐 First hour: <strong style={{ color:'var(--lime)' }}>₹50</strong></div>
              <div>🕑 Each extra hour: <strong style={{ color:'var(--orange)' }}>₹20</strong></div>
              <div style={{ marginTop:8, color:'var(--muted)', fontSize:12 }}>
                Time is rounded up to the nearest hour.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bill modal */}
      <AnimatePresence>
        {bill && (
          <BillModal data={bill} onClose={() => setBill(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
