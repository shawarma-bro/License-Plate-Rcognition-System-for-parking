import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DetectWidget from '../components/DetectWidget'

const API = '/api'

export default function Entry() {
  const [success, setSuccess] = useState(null)
  const [error,   setError]   = useState('')

  const handleConfirm = async ({ plate, phone }) => {
    setError('')
    try {
      const res  = await fetch(`${API}/entry`, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ plate, phone })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Entry failed')
      setSuccess(data)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="page-title">Vehicle Entry</h1>
      <p className="page-sub">Capture plate · Verify · Register entry</p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, alignItems:'start' }}>

        {/* Left — detect widget */}
        <div className="card">
          <h3 style={{ marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
            <span>📷</span> Upload Vehicle Image
          </h3>
          <DetectWidget
            onConfirm={handleConfirm}
            confirmLabel="Confirm Entry"
            confirmColor="btn-success"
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

        {/* Right — status / instructions */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <AnimatePresence>
            {success && (
              <motion.div
                key="success"
                initial={{ opacity:0, scale:.9, y:-10 }}
                animate={{ opacity:1, scale:1, y:0 }}
                exit={{ opacity:0, scale:.95 }}
                transition={{ duration:.4, type:'spring', stiffness:200 }}
              >
                <div style={{
                  background:'linear-gradient(135deg,#0b2a1a,#0a3520)',
                  border:'1px solid rgba(0,230,118,.35)',
                  borderRadius:16, padding:28
                }}>
                  <div style={{ fontSize:48, marginBottom:12, textAlign:'center' }}>🎉</div>
                  <div style={{
                    fontFamily:'Syne', fontWeight:800, fontSize:22,
                    color:'var(--success)', textAlign:'center', marginBottom:16
                  }}>
                    Entry Recorded!
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                    {[
                      { label:'Plate Number', value: success.plate, mono: true },
                      { label:'Entry Time',   value: success.entry_time },
                      { label:'Record ID',    value: `#${success.id}` },
                    ].map(row => (
                      <div key={row.label} style={{
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        padding:'10px 14px',
                        background:'rgba(255,255,255,.04)', borderRadius:8
                      }}>
                        <span style={{ color:'var(--muted)', fontSize:13 }}>{row.label}</span>
                        <span style={{
                          fontFamily: row.mono ? 'Syne' : 'inherit',
                          fontWeight: row.mono ? 800 : 600,
                          letterSpacing: row.mono ? 2 : 0,
                          color: row.mono ? 'var(--cyan)' : 'var(--text)'
                        }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-ghost"
                    style={{ width:'100%', justifyContent:'center', marginTop:16 }}
                    onClick={() => setSuccess(null)}
                  >
                    + Register Another
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Instructions */}
          <div className="card">
            <h4 style={{ marginBottom:14, color:'var(--cyan)', fontSize:14 }}>📋 Entry Process</h4>
            {[
              { n:'01', label:'Upload vehicle photo', sub:'Front or rear view with visible plate' },
              { n:'02', label:'AI detects the plate', sub:'YOLOv8 locates · PaddleOCR reads' },
              { n:'03', label:'Verify & edit if needed', sub:'Correct any OCR errors' },
              { n:'04', label:'Confirm entry', sub:'Record is saved with timestamp' },
            ].map(s => (
              <div key={s.n} style={{ display:'flex', gap:12, marginBottom:12 }}>
                <div style={{
                  width:30, height:30, borderRadius:8,
                  background:'rgba(0,229,255,.1)', flexShrink:0,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:'Syne', fontWeight:800, fontSize:12, color:'var(--cyan)'
                }}>{s.n}</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:13 }}>{s.label}</div>
                  <div style={{ fontSize:12, color:'var(--muted)' }}>{s.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Rate card */}
          <div className="card" style={{ background:'linear-gradient(135deg,#1e0d28,#280a38)' }}>
            <h4 style={{ marginBottom:12, color:'var(--pink)' }}>💰 Parking Rates</h4>
            <div style={{ display:'flex', gap:12 }}>
              <div style={{
                flex:1, textAlign:'center', padding:'12px 8px',
                background:'rgba(255,255,255,.05)', borderRadius:8
              }}>
                <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--lime)' }}>₹50</div>
                <div style={{ fontSize:12, color:'var(--muted)' }}>First hour</div>
              </div>
              <div style={{
                flex:1, textAlign:'center', padding:'12px 8px',
                background:'rgba(255,255,255,.05)', borderRadius:8
              }}>
                <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--orange)' }}>₹20</div>
                <div style={{ fontSize:12, color:'var(--muted)' }}>Per extra hour</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
