import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import Table from '../components/Table'
import { Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'

const API = '/api'

export default function Records() {
  const [rows,    setRows]    = useState([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(false)
  const limit = 15

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const qs  = new URLSearchParams({ page, limit, search })
      const res = await fetch(`${API}/records?${qs}`, { credentials:'include' })
      const d   = await res.json()
      setRows(d.records || [])
      setTotal(d.total  || 0)
    } finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { load() }, [load])

  // debounce search
  const [searchInput, setSearchInput] = useState('')
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [searchInput])

  const del = async (id) => {
    if (!window.confirm('Delete this record?')) return
    await fetch(`${API}/record/${id}`, { method:'DELETE', credentials:'include' })
    load()
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div>
      <h1 className="page-title">Parking Records</h1>
      <p className="page-sub">Full history · Search · Manage entries</p>

      {/* Toolbar */}
      <div style={{
        display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center'
      }}>
        <div style={{ position:'relative', flex:'1 1 260px' }}>
          <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }} />
          <input
            className="input"
            style={{ paddingLeft:36 }}
            placeholder="Search by plate…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
        <div style={{ color:'var(--muted)', fontSize:13, marginLeft:'auto' }}>
          {total} record{total !== 1 ? 's' : ''}
        </div>
      </div>

      <motion.div
        className="card" style={{ padding:0, overflow:'hidden' }}
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:.4 }}
      >
        {loading && (
          <div style={{
            position:'absolute', top:0, left:0, right:0,
            height:2, background:'var(--cyan)',
            animation:'progress 1s ease infinite',
            zIndex:1
          }} />
        )}
        <style>{`@keyframes progress{0%{opacity:.6;transform:scaleX(0) translateX(0)}50%{opacity:1}100%{opacity:.6;transform:scaleX(1) translateX(0)}}`}</style>

        <div style={{ padding:'20px 20px 0' }}>
          <Table rows={rows} onDelete={del} />
        </div>

        {/* Pagination */}
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'16px 20px',
          borderTop:'1px solid var(--border)'
        }}>
          <div style={{ fontSize:13, color:'var(--muted)' }}>
            Page {page} of {totalPages}
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <button className="btn btn-ghost"
              style={{ padding:'7px 12px' }}
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}>
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = i + 1
              return (
                <button key={p}
                  className={`btn ${page === p ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding:'7px 13px', minWidth:36 }}
                  onClick={() => setPage(p)}>
                  {p}
                </button>
              )
            })}
            <button className="btn btn-ghost"
              style={{ padding:'7px 12px' }}
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
