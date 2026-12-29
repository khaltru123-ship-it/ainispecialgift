// Efek UI yang dipakai di banyak halaman: spotlight + tilt, scroll reveal,
// tombol kembali ke atas, pull to refresh, dan skeleton loading.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowUp, RefreshCw } from 'lucide-react'

export const toTop = () => window.scrollTo({ top: 0 }) // halus, lewat CSS scroll-behavior

/* Spotlight card + tilt card. Mouse: ikut kursor. Sentuh: menyala di titik yang disentuh.
   tilt = derajat kemiringan maksimum (0 = spotlight saja). */
export function Fx({ as: Tag = 'div', tilt = 0, className = '', children, ...rest }) {
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const light = (el, x, y) => {
    const r = el.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (x - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (y - r.top) / r.height))
    el.style.setProperty('--mx', px * 100 + '%')
    el.style.setProperty('--my', py * 100 + '%')
    if (tilt) {
      el.style.setProperty('--ry', (px - .5) * tilt + 'deg')
      el.style.setProperty('--rx', (.5 - py) * tilt + 'deg')
    }
    el.dataset.lit = 'true'
  }
  const off = el => {
    clearTimeout(timer.current)
    delete el.dataset.lit
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
  }

  return <Tag {...rest} className={`spot ${tilt ? 'tilt ' : ''}${className}`}
    onPointerDown={e => {
      if (e.target.closest('button')) return
      const { currentTarget: el, clientX: x, clientY: y } = e
      clearTimeout(timer.current)
      // Jeda singkat supaya kartu tidak berkedip saat jari hanya menggulir halaman.
      if (e.pointerType === 'mouse') light(el, x, y)
      else timer.current = setTimeout(() => light(el, x, y), 90)
    }}
    onPointerMove={e => { if (e.pointerType === 'mouse' || e.currentTarget.dataset.lit) light(e.currentTarget, e.clientX, e.clientY) }}
    onPointerUp={e => {
      if (e.pointerType === 'mouse' || e.target.closest('button')) return
      const el = e.currentTarget
      clearTimeout(timer.current)
      light(el, e.clientX, e.clientY)
      timer.current = setTimeout(() => off(el), 450)
    }}
    onPointerCancel={e => off(e.currentTarget)}
    onPointerLeave={e => e.pointerType === 'mouse' && off(e.currentTarget)}
  >{children}</Tag>
}

/* Scroll reveal. Sengaja hanya naik (bukan dari samping) supaya halaman tidak melebar di HP. */
export function Reveal({ as = 'div', delay = 0, children, ...rest }) {
  const Tag = motion[as]
  return <Tag initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -40px 0px' }} transition={{ duration: .5, delay }} {...rest}>{children}</Tag>
}

export function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', v => setShow(v > 480))
  return <AnimatePresence>{show && <motion.button key="top" className="fab up" aria-label="Kembali ke atas" onClick={toTop}
    initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .5 }}>
    <svg viewBox="0 0 48 48" aria-hidden="true"><motion.circle cx="24" cy="24" r="22" style={{ pathLength: scrollYProgress }} /></svg>
    <ArrowUp size={20} />
  </motion.button>}</AnimatePresence>
}

/* Tarik layar ke bawah dari paling atas untuk memuat ulang (khusus layar sentuh). */
const PULL_LIMIT = 70
export function PullToRefresh() {
  const [pull, setPull] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let x0 = 0, y0 = null, dist = 0
    const reset = () => { y0 = null; dist = 0; setPull(0) }
    const start = e => {
      y0 = null
      if (window.scrollY > 0 || e.touches.length > 1 || document.body.style.overflow === 'hidden' || e.target.closest('[data-no-ptr], [role=dialog]')) return
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dist = 0
    }
    const move = e => {
      if (y0 === null) return
      if (e.touches.length > 1) return reset()
      const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0
      if (!dist && Math.abs(dx) > Math.abs(dy)) return reset() // geser ke samping = carousel
      dist = window.scrollY > 0 ? 0 : Math.max(0, Math.min(120, (dy - 10) * .45))
      setPull(dist)
    }
    const end = () => {
      if (y0 === null) return
      if (dist < PULL_LIMIT) return reset()
      y0 = null
      setBusy(true)
      setTimeout(() => window.location.reload(), 450)
    }
    addEventListener('touchstart', start, { passive: true })
    addEventListener('touchmove', move, { passive: true })
    addEventListener('touchend', end)
    addEventListener('touchcancel', reset)
    return () => {
      removeEventListener('touchstart', start)
      removeEventListener('touchmove', move)
      removeEventListener('touchend', end)
      removeEventListener('touchcancel', reset)
    }
  }, [])

  const y = busy ? PULL_LIMIT : pull
  if (!y) return null
  return <div className="ptr" role="status" style={{ translate: `-50% ${y}px`, opacity: Math.min(1, y / 40) }}>
    <RefreshCw size={17} className={busy ? 'spin' : ''} style={busy ? undefined : { rotate: y * 3.6 + 'deg' }} />
    {busy ? 'Memuat ulang…' : y >= PULL_LIMIT ? 'Lepas untuk memuat ulang' : 'Tarik untuk memuat ulang'}
  </div>
}

export function ProductSkeleton() {
  const bar = (w, h = 16) => <i className="sk shimmer" style={{ width: w, height: h }} />
  return <div className="wrap page" aria-busy="true" aria-label="Memuat produk">
    <div className="grid gap-6 md:grid-cols-2">
      <i className="sk shimmer aspect-square" />
      <div className="space-y-3">{bar('85%', 28)}{bar('60%', 28)}{bar('35%', 24)}{bar('100%')}{bar('90%')}{bar('100%', 48)}</div>
    </div>
  </div>
}
