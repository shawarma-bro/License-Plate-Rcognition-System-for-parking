import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

function AnimCounter({ target }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const step = () => {
      start += Math.ceil((target - start) / 8) || 1
      if (start >= target) { setVal(target); return }
      setVal(start)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target])
  return val
}

const CARDS = [
  {
    key: 'total_today',
    label: 'Total Today',
    icon: '🚘',
    grad: 'linear-gradient(135deg,#0d2137,#0a3d5c)',
    accent: '#00e5ff',
    prefix: '',
    suffix: '',
  },
  {
    key: 'active',
    label: 'Active Vehicles',
    icon: '🟢',
    grad: 'linear-gradient(135deg,#0b2a1a,#0a4028)',
    accent: '#00e676',
    prefix: '',
    suffix: '',
  },
  {
    key: 'completed',
    label: 'Completed',
    icon: '✅',
    grad: 'linear-gradient(135deg,#2a1f0a,#3d2f08)',
    accent: '#b2ff59',
    prefix: '',
    suffix: '',
  },
  {
    key: 'revenue_today',
    label: "Today's Revenue",
    icon: '💰',
    grad: 'linear-gradient(135deg,#1e0d28,#300a3a)',
    accent: '#f548a0',
    prefix: '₹',
    suffix: '',
  },
]

export default function StatsCards({ data }) {
  return (
    <div className="grid-4">
      {CARDS.map((c, i) => (
        <motion.div
          key={c.key}
          className="stat-card"
          style={{ background: c.grad, border: `1px solid ${c.accent}22` }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.45, ease: 'easeOut' }}
        >
          <div className="icon">{c.icon}</div>
          <div className="value" style={{ color: c.accent }}>
            {c.prefix}<AnimCounter target={Math.round(data?.[c.key] || 0)} />
          </div>
          <div className="label">{c.label}</div>
          <div style={{
            position:'absolute', bottom:0, left:0, right:0, height:3,
            background:`linear-gradient(90deg,${c.accent},transparent)`,
            borderRadius:'0 0 var(--radius) var(--radius)'
          }} />
        </motion.div>
      ))}
    </div>
  )
}
