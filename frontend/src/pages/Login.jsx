import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const API = '/api'

export default function Login({ setUser }) {
  const [form, setForm]     = useState({ username: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res  = await fetch(`${API}/login`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')
      setUser(data.username)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      padding:20
    }}>
      {/* Background decoration */}
      <div style={{
        position:'fixed', inset:0, zIndex:-1,
        background:'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(0,229,255,.07) 0%, transparent 70%)'
      }} />

      <motion.div
        initial={{ opacity:0, y:30, scale:.96 }}
        animate={{ opacity:1, y:0, scale:1 }}
        transition={{ duration:.5, ease:'easeOut' }}
        style={{ width:'100%', maxWidth:420 }}
      >
        {/* Logo block */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{
            width:72, height:72, borderRadius:18,
            background:'linear-gradient(135deg,#00e5ff,#b2ff59)',
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            fontSize:36, marginBottom:16,
            boxShadow:'0 12px 40px rgba(0,229,255,.3)'
          }}>🚗</div>
          <h1 style={{ fontSize:30, fontWeight:800, marginBottom:4 }}>ParkSense AI</h1>
          <p style={{ color:'var(--muted)', fontSize:14 }}>
            Smart License Plate Recognition · Mall Parking
          </p>
        </div>

        <div className="card" style={{ padding:32 }}>
          <h2 style={{ marginBottom:4, fontSize:20 }}>Admin Login</h2>
          <p style={{ color:'var(--muted)', fontSize:13, marginBottom:24 }}>
            Sign in to access the parking management console
          </p>

          <form onSubmit={submit}>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'var(--muted)' }}>
                USERNAME
              </label>
              <input
                className="input"
                type="text" placeholder="admin"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                required
              />
            </div>

            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'var(--muted)' }}>
                PASSWORD
              </label>
              <input
                className="input"
                type="password" placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>

            {error && (
              <div style={{
                background:'rgba(255,82,82,.1)', border:'1px solid rgba(255,82,82,.3)',
                borderRadius:10, padding:'12px 16px', marginBottom:16,
                color:'var(--danger)', fontSize:14
              }}>
                ⚠️ {error}
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width:'100%', justifyContent:'center', padding:'13px 0', fontSize:15 }}
              disabled={loading}
              type="submit"
            >
              {loading ? <span className="spinner" style={{ width:20, height:20, borderWidth:2 }} /> : '🔐 Sign In'}
            </button>
          </form>

          <div className="grad-line" />
          <p style={{ textAlign:'center', color:'var(--muted)', fontSize:12 }}>
            Default: <code style={{ color:'var(--cyan)' }}>admin</code> / <code style={{ color:'var(--cyan)' }}>admin123</code>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
