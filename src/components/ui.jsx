import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { Heart, X, ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import { harga } from '../data/products'
import { useCMS } from '../data/cms'
import { Fx } from './fx'

export const read = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
export const ext = { target: '_blank', rel: 'noopener noreferrer' }

const Fav = createContext()
export const useFav = () => useContext(Fav)
export function FavProvider({ children }) {
  const [fav, setFav] = useState(() => read('ag-fav'))
  const [toast, setToast] = useState(null)
  useEffect(() => { save('ag-fav', fav) }, [fav])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t) }, [toast])
  const toggle = id => {
    const has = fav.includes(id)
    setFav(has ? fav.filter(x => x !== id) : [...fav, id])
    setToast({ key: Date.now(), text: has ? 'Dihapus dari favorit' : 'Disimpan ke favorit' })
  }
  return <Fav.Provider value={{ fav, toggle }}>{children}
    <AnimatePresence>{toast && <motion.div key={toast.key} role="status" className="toast" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{toast.text}</motion.div>}</AnimatePresence>
  </Fav.Provider>
}

export function Heartbtn({ id }) {
  const { fav, toggle } = useFav()
  const on = fav.includes(id)
  return <motion.button whileTap={{ scale: .8 }} className="heart" aria-pressed={on} aria-label={on ? 'Hapus dari favorit' : 'Simpan favorit'} onClick={() => toggle(id)}>
    <motion.span key={String(on)} initial={{ scale: .5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}><Heart size={19} fill={on ? 'currentColor' : 'none'} /></motion.span>
  </motion.button>
}

export function Img({ src, p, eager, imgIndex = 0 }) {
  const [state, set] = useState('load')
  const imgRef = useRef(null)
  const { settings } = useCMS()
  const rawSrc = src || p.images[0]
  const cmsKey = `img_prod_${p.id}_${imgIndex}`
  const finalSrc = settings?.custom_texts?.[cmsKey] || rawSrc

  useEffect(() => {
    const el = imgRef.current
    if (el && el.complete) {
      set(el.naturalWidth > 0 ? 'ok' : 'error')
    } else {
      set('load')
    }
  }, [finalSrc])

  return <div className={'ph ' + (state === 'load' ? 'shimmer' : '')}>
    {state === 'error'
      ? <span className="fallback"><i>Foto menyusul</i>{p.short}</span>
      : <img
          ref={imgRef}
          src={finalSrc}
          alt={p.name}
          width="600"
          height="600"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          data-cms-img-key={cmsKey}
          data-cms-img-label={`Foto ${p.short}${imgIndex > 0 ? ' #' + (imgIndex + 1) : ''}`}
          onLoad={() => set('ok')}
          onError={() => set('error')}
          style={{ opacity: state === 'ok' ? 1 : 0 }}
        />}
  </div>
}

export function Card({ p, i = 0 }) {
  return <motion.article className="card" initial={{ clipPath: 'inset(40px -16px -24px -16px)', opacity: 0 }} whileInView={{ clipPath: 'inset(-16px -16px -24px -16px)', opacity: 1 }} viewport={{ once: true }} transition={{ duration: .45, delay: (i % 4) * .08 }}>
    <Fx tilt={14} className="card-body">
      <Link to={'/produk/' + p.slug}>
        <Img p={p} imgIndex={0} />
        <h3>{p.short}</h3>
        <p className="price">{harga(p)}</p>
      </Link>
      {p.rank > 0 && <span className="tag" aria-label={'Terlaris nomor ' + p.rank}>{String(p.rank).padStart(2, '0')}</span>}
      <Heartbtn id={p.id} />
    </Fx>
  </motion.article>
}

export const Grid = ({ items }) => <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{items.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>

export function Rail({ items }) {
  const ref = useRef()
  const [pos, setPos] = useState(0)
  const go = d => ref.current.scrollBy({ left: d * ref.current.clientWidth * .8, behavior: 'smooth' })
  const track = e => { const el = e.currentTarget; setPos(Math.min(1, el.scrollLeft / (el.scrollWidth - el.clientWidth || 1))) }
  return <>
    <div ref={ref} className="rail" onScroll={track}>{items.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
    <div className="rail-bar md:hidden" aria-hidden="true"><i style={{ left: pos * 70 + '%' }} /></div>
    <div className="hidden justify-end gap-2 md:flex">
      <button className="round" aria-label="Geser ke kiri" onClick={() => go(-1)}><ArrowLeft size={18} /></button>
      <button className="round" aria-label="Geser ke kanan" onClick={() => go(1)}><ArrowRight size={18} /></button>
    </div>
  </>
}

export function Sheet({ open, onClose, title, children }) {
  const ref = useRef()
  const drag = useDragControls()
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => ref.current?.focus(), 30)
    const key = e => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab') return
      const f = ref.current.querySelectorAll('a,button,input,select')
      const edge = e.shiftKey ? f[0] : f[f.length - 1]
      if (document.activeElement === edge || document.activeElement === ref.current) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus() }
    }
    addEventListener('keydown', key)
    return () => { clearTimeout(t); removeEventListener('keydown', key); document.body.style.overflow = ''; prev?.focus() }
  }, [open])
  return createPortal(<AnimatePresence>{open && <motion.div key="w" exit={{ opacity: .99 }}>
    <motion.div className="backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
    <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="sheet"
      initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '105%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
      drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: .6 }}
      onDragEnd={(_, info) => info.offset.y > 90 && onClose()}>
      <div className="handle" onPointerDown={e => drag.start(e)} />
      <div className="flex items-center justify-between px-5 pb-2"><h2 className="text-xl">{title}</h2><button className="round" aria-label="Tutup" onClick={onClose}><X size={18} /></button></div>
      <div className="overflow-y-auto px-5 pb-8">{children}</div>
    </motion.div>
  </motion.div>}</AnimatePresence>, document.body)
}

const QA = [
  ['Bagaimana cara memesan?', 'Pilih produk, tekan “Beli di Shopee”, pilih varian, lalu selesaikan pesanan di Shopee.'],
  ['Apakah bisa custom nama atau desain?', 'Beberapa produk bisa, misalnya mug dan stiker nama. Cek keterangannya, lalu kirim detail lewat chat.'],
  ['Apakah tersedia kartu ucapan?', 'Beberapa produk menyertakannya, seperti Buket Wisuda Teddy dan Kado Jilbab Box LED.'],
  ['Apakah semua produk ready stock?', 'Stok dan waktu pengerjaan bisa berbeda. Tanyakan dulu sebelum memesan.'],
  ['Apakah bisa memilih warna?', 'Jilbab Lasercut bisa bebas warna. Untuk produk lain, cek varian di Shopee atau tanyakan.'],
  ['Bagaimana cara mengetahui harga terbaru?', 'Harga yang berlaku selalu yang tertera di halaman Shopee.']
]
export function FAQ() {
  const [open, set] = useState(0)
  return <div className="border-t border-line">{QA.map(([q, a], i) => <div key={q} className="border-b border-line">
    <button className="faq-q flex w-full items-center justify-between gap-4 py-4 text-left font-semibold" aria-expanded={open === i} onClick={() => set(open === i ? -1 : i)}>{q}<motion.span className="shrink-0" animate={{ rotate: open === i ? 45 : 0 }}><Plus size={20} /></motion.span></button>
    <AnimatePresence initial={false}>{open === i && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden"><p className="pb-4 text-soft">{a}</p></motion.div>}</AnimatePresence>
  </div>)}</div>
}
