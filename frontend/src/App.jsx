import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar    from './components/Navbar'
import Login     from './pages/Login'
import Dashboard from './pages/Dashboard'
import Entry     from './pages/Entry'
import Exit      from './pages/Exit'
import Records   from './pages/Records'

const API = '/api'

function PrivateLayout({ user, setUser, children }) {
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="layout">
      <Navbar user={user} setUser={setUser} />
      <main className="main-content">{children}</main>
    </div>
  )
}

export default function App() {
  const [user,    setUser]    = useState(null)
  const [checked, setChecked] = useState(false)

  // Check if already logged in (session cookie)
  useEffect(() => {
    fetch(`${API}/dashboard`, { credentials:'include' })
      .then(r => {
        if (r.ok) setUser('admin')   // session exists
      })
      .catch(() => {})
      .finally(() => setChecked(true))
  }, [])

  if (!checked) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="spinner" style={{ width:48, height:48 }} />
    </div>
  )

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to="/dashboard" replace /> : <Login setUser={setUser} />
        } />
        <Route path="/dashboard" element={
          <PrivateLayout user={user} setUser={setUser}>
            <Dashboard />
          </PrivateLayout>
        } />
        <Route path="/entry" element={
          <PrivateLayout user={user} setUser={setUser}>
            <Entry />
          </PrivateLayout>
        } />
        <Route path="/exit" element={
          <PrivateLayout user={user} setUser={setUser}>
            <Exit />
          </PrivateLayout>
        } />
        <Route path="/records" element={
          <PrivateLayout user={user} setUser={setUser}>
            <Records />
          </PrivateLayout>
        } />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
