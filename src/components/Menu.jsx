// Dropdown menu di header.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu as MenuIcon, X, ChevronDown, House, LayoutGrid, Award, Heart, Info, CircleHelp, Store } from 'lucide-react'
import { CATS, SHOP, WA } from '../data/products'
import { ext } from './ui'
import { toTop } from './fx'

const LINKS = [
  ['/', 'Home', House], ['/koleksi', 'Koleksi', LayoutGrid], ['/terlaris', 'Terlaris', Award], ['/favorit', 'Favorit', Heart],
  ['/tentang', 'Tentang', Info], ['/faq', 'FAQ', CircleHelp], ['/toko', 'Informasi toko', Store]
]
// Bagian di halaman Home yang bisa dilompati dengan gulir halus.
const SECTIONS = [['momen', 'Momen'], ['jenis', 'Jenis hadiah'], ['favorit', 'Favorit'], ['koleksi', 'Koleksi'], ['cara-pesan', 'Cara pesan'], ['faq', 'Tanya jawab']]

export default function Menu() {
  const [open, setOpen] = useState(false)
  const [cats, setCats] = useState(false)
  const box = useRef()
  const button = useRef()
  const { pathname, search } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname, search])
  useEffect(() => {
    if (!open) return
    const key = e => { if (e.key === 'Escape') { setOpen(false); button.current.focus() } }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open])

  const pick = to => { setOpen(false); if (to.split('?')[0] === pathname) toTop() }
  const jump = id => { setOpen(false); document.getElementById(id)?.scrollIntoView() }

  return <div ref={box} onBlur={e => { if (open && e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false) }}>
    <button ref={button} className="round" aria-label="Menu" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <MenuIcon size={21} />}</button>
    {open && createPortal(<div className="menu-shade" onClick={() => setOpen(false)} data-no-ptr />, document.body)}
    <AnimatePresence>{open && <motion.div id="menu-panel" className="dropdown" data-no-ptr
      initial={{ opacity: 0, y: -10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: .96 }} transition={{ duration: .16 }}>
      <nav aria-label="Menu">
        {LINKS.map(([to, label, Icon]) => <Link key={to} to={to} className="item" aria-current={pathname === to ? 'page' : undefined} onClick={() => pick(to)}><Icon size={18} />{label}</Link>)}
        <button className="item" aria-expanded={cats} onClick={() => setCats(!cats)}><LayoutGrid size={18} />Kategori<ChevronDown size={18} className="ml-auto transition-transform" style={{ rotate: cats ? '180deg' : '0deg' }} /></button>
        <AnimatePresence initial={false}>{cats && <motion.div className="overflow-hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
          {CATS.map(c => <Link key={c} to={'/koleksi?kategori=' + c} className="item sub" onClick={() => pick('/koleksi?kategori=' + c)}>{c}</Link>)}
        </motion.div>}</AnimatePresence>
      </nav>
      {pathname === '/' && <div className="group"><p>Lompat ke bagian</p><div className="jump">{SECTIONS.map(([id, label]) => <button key={id} className="chip small" onClick={() => jump(id)}>{label}</button>)}</div></div>}
      <div className="group flex gap-2"><a className="btn flex-1" href={SHOP} {...ext}>Shopee</a><a className="btn ghost flex-1" href={WA} {...ext}>WhatsApp</a></div>
    </motion.div>}</AnimatePresence>
  </div>
}
