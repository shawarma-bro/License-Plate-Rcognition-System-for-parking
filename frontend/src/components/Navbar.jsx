import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogIn, LogOut as ExitIcon, ClipboardList, Car, LogOut } from 'lucide-react'

const API = '/api'

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate()

  const logout = async () => {
    await fetch(`${API}/logout`, { method: 'POST', credentials: 'include' })
    setUser(null)
    navigate('/login')
  }

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/entry',     label: 'Entry',     icon: LogIn },
    { to: '/exit',      label: 'Exit',      icon: ExitIcon },
    { to: '/records',   label: 'Records',   icon: ClipboardList },
  ]

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
          <div style={{
            width:38, height:38, borderRadius:10,
            background:'linear-gradient(135deg,#00e5ff,#b2ff59)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:20, flexShrink:0
          }}>🚗</div>
          <div>
            <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:17, lineHeight:1.1 }}>ParkSense</div>
            <div style={{ fontSize:11, color:'var(--muted)', fontWeight:500 }}>AI · LPR System</div>
          </div>
        </div>
        <div className="grad-line" style={{ margin:'16px 0 0' }} />
      </div>

      {/* Nav links */}
      <nav style={{ flex:1 }}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            style={{ marginBottom:4, display:'flex' }}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      {user && (
        <div>
          <div className="grad-line" />
          <div style={{
            display:'flex', alignItems:'center',
            gap:10, padding:'8px 0', marginBottom:8
          }}>
            <div style={{
              width:34, height:34, borderRadius:8,
              background:'linear-gradient(135deg,#00e5ff22,#b2ff5922)',
              border:'1px solid var(--border)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:16
            }}>👤</div>
            <div>
              <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:14 }}>{user}</div>
              <div style={{ fontSize:11, color:'var(--muted)' }}>Administrator</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ width:'100%', justifyContent:'center' }} onClick={logout}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
    </aside>
  )
}
