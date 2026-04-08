import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import StatsCards from '../components/StatsCards'
import { RefreshCw, TrendingUp, BarChart2 } from 'lucide-react'

const API = '/api'

const CustomTooltip = ({ active, payload, label, prefix='' }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass" style={{ padding:'10px 14px', borderRadius:8, fontSize:13 }}>
      <div style={{ color:'var(--muted)', marginBottom:4 }}>{label}</div>
      <div style={{ color:'var(--cyan)', fontWeight:700 }}>
        {prefix}{payload[0]?.value}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/dashboard`, { credentials:'include' })
      if (res.ok) setData(await res.json())
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t) }, [load])

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub" style={{ margin:0 }}>
            Real-time parking overview · {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ marginBottom:28 }}>
        <StatsCards data={data} />
      </div>

      {/* Charts */}
      <div className="grid-2">
        {/* Hourly bar chart */}
        <motion.div
          className="card"
          initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
          transition={{ delay:.35, duration:.5 }}
        >
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
            <BarChart2 size={18} color="var(--cyan)" />
            <h3 style={{ fontSize:16 }}>Vehicles by Hour (Today)</h3>
          </div>
          {loading ? (
            <div style={{ height:260, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.hourly || []} margin={{ top:4, right:4, bottom:4, left:-20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
                  <XAxis dataKey="hour" tick={{ fill:'#667799', fontSize:12 }} axisLine={false} tickLine={false}
                    tickFormatter={h => `${h}:00`} />
                  <YAxis tick={{ fill:'#667799', fontSize:12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="url(#barGrad)" radius={[6,6,0,0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00e5ff" />
                      <stop offset="100%" stopColor="#00e5ff44" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Weekly revenue line chart */}
        <motion.div
          className="card"
          initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
          transition={{ delay:.4, duration:.5 }}
        >
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
            <TrendingUp size={18} color="var(--lime)" />
            <h3 style={{ fontSize:16 }}>Weekly Revenue (₹)</h3>
          </div>
          {loading ? (
            <div style={{ height:260, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.weekly || []} margin={{ top:4, right:4, bottom:4, left:-20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
                  <XAxis dataKey="day" tick={{ fill:'#667799', fontSize:12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#667799', fontSize:12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip prefix="₹" />} />
                  <Line
                    type="monotone" dataKey="revenue"
                    stroke="#b2ff59" strokeWidth={3}
                    dot={{ fill:'#b2ff59', r:5, strokeWidth:0 }}
                    activeDot={{ r:7, fill:'#fff', stroke:'#b2ff59', strokeWidth:2 }}
                  />
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#b2ff5920" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>
      </div>

      {/* Live status bar */}
      <motion.div
        className="card" style={{ marginTop:20 }}
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
        transition={{ delay:.5, duration:.45 }}
      >
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div className="pulse-dot" />
            <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:15 }}>System Live</span>
            <span style={{ color:'var(--muted)', fontSize:13 }}>· AI-LPR active · Auto-refreshes every 30s</span>
          </div>
          <div style={{ display:'flex', gap:28 }}>
            {[
              { label:'All-time Revenue', value:`₹${data?.all_time_rev?.toFixed(0) || 0}`, color:'var(--lime)' },
              { label:'Model', value:'YOLOv8 + PaddleOCR', color:'var(--cyan)' },
              { label:'DB', value:'SQLite', color:'var(--orange)' },
            ].map(s => (
              <div key={s.label} style={{ textAlign:'right' }}>
                <div style={{ color:s.color, fontWeight:700, fontFamily:'Syne' }}>{s.value}</div>
                <div style={{ fontSize:11, color:'var(--muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
