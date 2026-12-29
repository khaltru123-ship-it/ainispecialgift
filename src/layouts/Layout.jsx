import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { House, LayoutGrid, Award, Heart, Store, Search, MessageCircle } from 'lucide-react'
import { products, harga, SHOP, WA, CATS, MOMENTS } from '../data/products'
import { useCMS } from '../data/cms'
import { Sheet, Img, useFav, read, save, ext } from '../components/ui'
import { BackToTop, PullToRefresh, Reveal, toTop } from '../components/fx'
import Menu from '../components/Menu'

export const matches = (p, q) => (p.name + ' ' + p.short + ' ' + p.category + ' ' + p.moments.join(' ') + (p.custom ? ' custom' : '')).toLowerCase().includes(q.toLowerCase().trim())

function formatWaLabel(waUrl) {
  const num = (waUrl || '').replace(/[^0-9]/g, '')
  if (!num) return '+62 858-9455-4761'
  return '+' + num.replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4')
}

function SearchSheet({ open, close, extraProducts }) {
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const allProducts = [...(extraProducts || []), ...products]
  const results = q ? allProducts.filter(p => matches(p, q)) : []
  const remember = v => save('ag-recent', [v, ...read('ag-recent').filter(x => x !== v)].slice(0, 5))
  const go = v => { if (v) remember(v); close(); nav('/koleksi?q=' + encodeURIComponent(v)) }
  const chips = list => <div className="mb-4 flex flex-wrap gap-2">{list.map(x => <button key={x} className="chip" onClick={() => go(x)}>{x}</button>)}</div>
  return <Sheet open={open} onClose={close} title="Cari hadiah">
    <form onSubmit={e => { e.preventDefault(); go(q) }}><input className="field mb-4" value={q} onChange={e => setQ(e.target.value)} placeholder="Coba “wisuda” atau “mug”" aria-label="Cari produk" /></form>
    {!q && <>{read('ag-recent').length > 0 && <><p className="mb-2 text-soft">Pencarian terakhir</p>{chips(read('ag-recent'))}</>}<p className="mb-2 text-soft">Saran</p>{chips([...MOMENTS.slice(0, 5), ...CATS.slice(2, 4)])}</>}
    {q && !results.length && <p>Belum ada yang cocok dengan “{q}”. Coba nama momen atau jenis hadiahnya.</p>}
    {results.slice(0, 5).map(p => <Link key={p.id} to={'/produk/' + p.slug} onClick={() => { remember(q); close() }} className="mb-3 flex items-center gap-3"><span className="w-16 shrink-0"><Img p={p} /></span><span><b className="block">{p.short}</b><small>{harga(p)}</small></span></Link>)}
    {results.length > 5 && <button className="btn ghost" onClick={() => go(q)}>Lihat semua {results.length} hasil</button>}
  </Sheet>
}

export default function Layout({ children }) {
  const { fav } = useFav()
  const { pathname } = useLocation()
  const [small, setSmall] = useState(false)
  const [search, setSearch] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  const { settings, extraProducts, waBase } = useCMS()

  const waLink = waBase || WA
  const waLabel = formatWaLabel(waLink)

  useEffect(() => {
    if (!settings?.primary_color) return
    const id = 'cms-theme-override'
    let el = document.getElementById(id)
    if (!el) {
      el = document.createElement('style')
      el.id = id
      document.head.appendChild(el)
    }
    el.textContent = `
      .btn:not(.ghost) { background: ${settings.primary_color} !important; border-color: ${settings.primary_color} !important; }
      .bg-mulberry { background-color: ${settings.primary_color} !important; }
    `
  }, [settings?.primary_color])

  useMotionValueEvent(scrollY, 'change', v => setSmall(v > 30))
  // Menekan menu halaman yang sedang dibuka = gulir halus ke atas.
  const again = to => () => { if (to === pathname) toTop() }
  const tabs = [['/', 'Home', House], ['/koleksi', 'Koleksi', LayoutGrid], ['/terlaris', 'Terlaris', Award], ['/favorit', 'Favorit', Heart], ['/toko', 'Profil', Store]]
  return <>
    <p className="bg-mulberry px-4 py-1.5 text-center text-xs text-porcelain">Hadiah spesial untuk setiap cerita.</p>
    <header className={'header ' + (small ? 'small' : '')}>
      <div className="wrap header-row">
        <Link to="/" aria-label="Ainispesialgift, beranda" className="brand" onClick={again('/')}><img src="/logo.webp" alt="" className="logo" /><span>Ainispesialgift</span></Link>
        <nav className="hidden gap-5 md:flex lg:gap-7">{[['/', 'Home'], ['/koleksi', 'Koleksi'], ['/terlaris', 'Terlaris'], ['/tentang', 'Tentang'], ['/faq', 'FAQ']].map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} className="link" onClick={again(to)}>{t}</NavLink>)}</nav>
        <div className="flex items-center md:gap-1">
          <NavLink to="/" end className="round md:hidden!" aria-label="Home" onClick={again('/')}><House size={20} /></NavLink>
          <button className="round" aria-label="Cari" onClick={() => setSearch(true)}><Search size={20} /></button>
          <Link className="round relative" to="/favorit" aria-label={`Favorit, ${fav.length} produk`}><Heart size={20} />{fav.length > 0 && <motion.b key={fav.length} initial={{ scale: 0 }} animate={{ scale: 1 }} className="count">{fav.length}</motion.b>}</Link>
          <a className="btn mr-1 hidden! lg:inline-flex!" href={SHOP} {...ext}>Shopee</a>
          <Menu />
        </div>
      </div>
      <motion.i className="progress" style={{ scaleX: scrollYProgress }} />
    </header>
    <PullToRefresh />
    {children}
    <footer className="mt-16 bg-cocoa text-porcelain md:mt-20">
      <Reveal className="wrap grid gap-6 py-10 md:grid-cols-3 md:gap-8 md:py-12">
        <div><p className="font-serif text-3xl">Ainispesialgift</p><p className="mt-2 max-w-xs opacity-80">Bouquet, hampers, dan hadiah custom. Dirangkai dengan perhatian.</p></div>
        <div className="foot-links grid grid-cols-2 gap-x-3"><Link to="/koleksi">Koleksi</Link><Link to="/terlaris">Produk terlaris</Link><Link to="/faq">FAQ</Link><Link to="/favorit">Favorit</Link><Link to="/tentang">Tentang</Link><Link to="/toko">Informasi toko</Link></div>
        <div className="foot-links flex flex-col"><a href={SHOP} {...ext}>Toko Shopee</a><a href={waLink} {...ext}>WhatsApp {waLabel}</a><small className="mt-2 opacity-70">© {new Date().getFullYear()} Ainispesialgift</small></div>
      </Reveal>
    </footer>
    <div className="fabs">
      <BackToTop />
      <a className="fab wa" href={waLink} {...ext} aria-label="Chat WhatsApp"><MessageCircle size={22} /></a>
    </div>
    <motion.nav layoutRoot className="bottomnav" aria-label="Navigasi utama">{tabs.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={again(to)}>{({ isActive }) => <>
      <span className="ico">{isActive && <motion.i layoutId="tab" />}<Icon size={20} />{to === '/favorit' && fav.length > 0 && <b className="count">{fav.length}</b>}</span>
      <span>{label}</span>
    </>}</NavLink>)}</motion.nav>
    <SearchSheet open={search} close={() => setSearch(false)} extraProducts={extraProducts} />
  </>
}
