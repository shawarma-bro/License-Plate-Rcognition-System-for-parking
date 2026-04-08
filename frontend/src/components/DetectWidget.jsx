// DetectWidget.jsx — shared between Entry and Exit
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Camera, CheckCircle, Edit3 } from 'lucide-react'

const API = '/api'

export default function DetectWidget({ onConfirm, confirmLabel = 'Confirm', confirmColor = 'btn-success' }) {
  const [file,       setFile]       = useState(null)
  const [preview,    setPreview]    = useState(null)
  const [detecting,  setDetecting]  = useState(false)
  const [result,     setResult]     = useState(null)   // { plate, confidence, plate_img }
  const [editPlate,  setEditPlate]  = useState('')
  const [phone,      setPhone]      = useState('')
  const [error,      setError]      = useState('')
  const [drag,       setDrag]       = useState(false)
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null); setError('')
  }

  const detect = async () => {
    if (!file) return
    setDetecting(true); setError('')
    const fd = new FormData()
    fd.append('image', file)
    try {
      const res  = await fetch(`${API}/detect`, { method:'POST', body:fd, credentials:'include' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Detection failed')
      setResult(data)
      setEditPlate(data.plate)
    } catch (err) {
      setError(err.message)
    } finally {
      setDetecting(false)
    }
  }

  const confirm = () => {
    if (!editPlate.trim()) return
    onConfirm({ plate: editPlate.trim().toUpperCase(), phone })
    // reset
    setFile(null); setPreview(null); setResult(null); setEditPlate(''); setPhone(''); setError('')
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Upload zone */}
      <div
        className={`upload-zone${drag ? ' drag' : ''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
        style={{ position:'relative', minHeight:160 }}
      >
        <input ref={inputRef} type="file" accept="image/*" style={{ display:'none' }}
          onChange={e => handleFile(e.target.files[0])} />

        {preview ? (
          <div style={{ position:'relative' }}>
            <img src={preview} alt="uploaded"
              style={{ maxHeight:220, borderRadius:10, objectFit:'contain', maxWidth:'100%' }} />
            <div style={{
              position:'absolute', top:8, right:8,
              background:'rgba(0,0,0,.7)', borderRadius:8, padding:'4px 10px',
              fontSize:12, color:'var(--cyan)', fontWeight:600
            }}>
              📷 Click to change
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize:48, marginBottom:12 }}>📸</div>
            <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:6 }}>
              Drop image or click to upload
            </div>
            <div style={{ color:'var(--muted)', fontSize:13 }}>
              Supports JPG, PNG, HEIC · Max 10MB
            </div>
          </div>
        )}
      </div>

      {/* Detect button */}
      {file && !result && (
        <button className="btn btn-primary" style={{ justifyContent:'center' }}
          onClick={detect} disabled={detecting}>
          {detecting
            ? <><span className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> Detecting plate...</>
            : <><Camera size={16} /> Detect License Plate</>
          }
        </button>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background:'rgba(255,82,82,.1)', border:'1px solid rgba(255,82,82,.3)',
          borderRadius:10, padding:'12px 16px', color:'var(--danger)', fontSize:14
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Detection result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-10 }} transition={{ duration:.35 }}
          >
            <div className="card" style={{ padding:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
                <CheckCircle size={17} color="var(--success)" />
                <span style={{ fontFamily:'Syne', fontWeight:700, color:'var(--success)' }}>
                  Plate Detected
                </span>
              </div>

              <div style={{ display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap', marginBottom:16 }}>
                {/* Plate image */}
                {result.plate_img && (
                  <img
                    src={`data:image/jpeg;base64,${result.plate_img}`}
                    alt="plate crop"
                    style={{ height:56, borderRadius:8, objectFit:'contain', border:'1px solid var(--border)' }}
                  />
                )}
                {/* Plate preview */}
                <div>
                  <div style={{ fontSize:12, color:'var(--muted)', marginBottom:6, fontWeight:600 }}>
                    DETECTED PLATE
                  </div>
                  <div className="plate-box">{result.plate}</div>
                </div>

                {/* Confidence */}
                <div style={{ flex:1, minWidth:140 }}>
                  <div style={{ fontSize:12, color:'var(--muted)', marginBottom:6, fontWeight:600 }}>
                    CONFIDENCE
                  </div>
                  <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--lime)', marginBottom:6 }}>
                    {result.confidence}%
                  </div>
                  <div className="conf-bar-track">
                    <div className="conf-bar-fill" style={{ width:`${result.confidence}%` }} />
                  </div>
                </div>
              </div>

              {/* Editable plate */}
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:12, fontWeight:600, color:'var(--muted)', display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                  <Edit3 size={13} /> EDIT PLATE (if incorrect)
                </label>
                <input
                  className="input"
                  style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, letterSpacing:3, textTransform:'uppercase' }}
                  value={editPlate}
                  onChange={e => setEditPlate(e.target.value.toUpperCase())}
                />
              </div>

              {/* Phone */}
              <div style={{ marginBottom:20 }}>
                <label style={{ fontSize:12, fontWeight:600, color:'var(--muted)', display:'block', marginBottom:8 }}>
                  📱 PHONE (optional, for SMS)
                </label>
                <input className="input" type="tel" placeholder="+91 9xxxxxxxxx"
                  value={phone} onChange={e => setPhone(e.target.value)} />
              </div>

              <button
                className={`btn ${confirmColor}`}
                style={{ width:'100%', justifyContent:'center', padding:'13px 0', fontSize:15 }}
                onClick={confirm}
              >
                ✅ {confirmLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
