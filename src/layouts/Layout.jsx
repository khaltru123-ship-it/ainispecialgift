import { useEffect, useRef, useState } from 'react'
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
    {results.slice(0, 5).map(p => <Link key={p.id} to={'/produk/' + p.slug} onClick={() => { remember(q); close() }} className="mb-3 flex items-center gap-3"><span className="w-16 shrink-0"><Img p={p} imgIndex={0} /></span><span><b className="block">{p.short}</b><small>{harga(p)}</small></span></Link>)}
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
  const cmsMode = useRef('focus') // mode editor CMS, tetap diingat saat pindah halaman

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

  // Universal Auto-CMS (Teks + Gambar + Mode Test Website) untuk semua halaman termasuk /produk/...
  useEffect(() => {
    const isInsideCMS = window.self !== window.top
    const TEXT_TAGS = 'h1, h2, h3, h4, h5, h6, p, a, button, li, figcaption, small, span, b, em'
    const cleanups = []

    const textNodes = el => Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim())
    const ownText = el => textNodes(el).map(n => n.textContent.trim()).join(' ')
    const pagePrefix = pathname.replace(/[^a-z0-9]/gi, '_')

    const collectTexts = () => {
      const list = []
      let pageIdx = 0
      let globalIdx = 0
      document.querySelectorAll(TEXT_TAGS).forEach(el => {
        if (el.closest('script, style, .bottomnav, .count')) return
        const raw = ownText(el)
        if (!raw || (raw.length < 2 && !el.dataset.cmsKey)) return
        const key = el.closest('[data-cms-global]') ? 'ag_global_' + globalIdx++ : `ag_${pagePrefix}_${pageIdx++}`
        el.dataset.cmsKey = key
        list.push({ el, key, label: raw.slice(0, 28) + (raw.length > 28 ? '…' : '') })
      })
      return list
    }

    const collectImages = () => {
      const list = []
      let pageImgIdx = 0
      let globalImgIdx = 0
      document.querySelectorAll('img').forEach(img => {
        if (img.closest('.bottomnav')) return
        // Prioritaskan data-cms-img-key dari komponen Img agar sinkron antara katalog & halaman produk
        const key = img.dataset.cmsImgKey
          || (img.closest('[data-cms-global]') ? `img_ag_global_${globalImgIdx++}` : `img_ag_${pagePrefix}_${pageImgIdx++}`)
        const label = img.dataset.cmsImgLabel || (img.alt ? `Foto: ${img.alt.slice(0, 22)}` : `Foto #${pageImgIdx || globalImgIdx}`)
        img.dataset.cmsImgKey = key
        list.push({ img, key, label })
      })
      return list
    }

    const timer = setTimeout(() => {
      const items = collectTexts()
      const images = collectImages()
      const ct = settings?.custom_texts || {}

      // Terapkan teks yang tersimpan di Supabase
      items.forEach(({ el, key }) => {
        if (!ct[key] || el === document.activeElement) return
        const [first, ...rest] = textNodes(el)
        if (!first) return
        first.textContent = ct[key]
        rest.forEach(n => { n.textContent = '' })
      })

      // Terapkan gambar non-produk yang tersimpan di Supabase
      images.forEach(({ img, key }) => {
        if (!ct[key] || key.startsWith('img_prod_')) return
        img.removeAttribute('srcset')
        img.src = ct[key]
      })

      if (!isInsideCMS) return

      const styleId = 'cms-auto-style'
      if (!document.getElementById(styleId)) {
        const st = document.createElement('style')
        st.id = styleId
        st.textContent = `
          .cms-auto { cursor: pointer !important; transition: outline 0.15s, background 0.15s; border-radius: 4px; }
          .cms-auto:hover { outline: 2px dashed rgba(116,61,76,0.55); outline-offset: 2px; }
          .cms-auto[contenteditable="true"] { cursor: text !important; outline: 2px solid #16a34a !important; background: rgba(255,255,255,0.45); }
          img.cms-img-auto { cursor: pointer !important; transition: outline 0.15s, filter 0.15s; }
          img.cms-img-auto:hover { outline: 3px dashed #16a34a; outline-offset: 2px; filter: brightness(0.95); }
        `
        document.head.appendChild(st)
      }

      items.forEach(({ el, key, label }) => {
        const onClick = e => {
          if (cmsMode.current === 'test') return
          if (cmsMode.current === 'focus') {
            e.preventDefault()
            e.stopPropagation()
            window.parent.postMessage({
              type: 'CMS_FOCUS_FIELD',
              field: key,
              isCustom: true,
              label,
              currentValue: ownText(el) || el.innerText.trim()
            }, '*')
          } else if (el.closest('a, button')) {
            e.preventDefault()
            e.stopPropagation()
          }
        }

        const onInput = () => {
          if (cmsMode.current !== 'inline') return
          window.parent.postMessage({
            type: 'CMS_INLINE_UPDATE',
            field: key,
            isCustom: true,
            label,
            value: el.children.length ? ownText(el) : el.innerText.trim()
          }, '*')
        }

        el.addEventListener('click', onClick, true)
        el.addEventListener('input', onInput)
        cleanups.push(() => {
          el.removeEventListener('click', onClick, true)
          el.removeEventListener('input', onInput)
        })
      })

      images.forEach(({ img, key, label }) => {
        const onImgClick = e => {
          if (cmsMode.current === 'test') return
          e.preventDefault()
          e.stopPropagation()
          window.parent.postMessage({
            type: 'CMS_FOCUS_FIELD',
            field: key,
            isImage: true,
            label,
            currentValue: img.currentSrc || img.getAttribute('src') || ''
          }, '*')
        }

        img.addEventListener('click', onImgClick, true)
        cleanups.push(() => {
          img.removeEventListener('click', onImgClick, true)
        })
      })

      const applyMode = mode => {
        cmsMode.current = mode
        const isTest = mode === 'test'
        items.forEach(({ el }) => {
          el.classList.toggle('cms-auto', !isTest)
          if (mode === 'inline') el.setAttribute('contenteditable', 'true')
          else el.removeAttribute('contenteditable')
        })
        images.forEach(({ img }) => {
          img.classList.toggle('cms-img-auto', !isTest)
          img.title = isTest ? '' : 'Klik untuk ganti foto (Upload / URL)'
        })
      }

      const onMsg = e => { if (e.data?.type === 'CMS_SET_MODE') applyMode(e.data.mode) }
      window.addEventListener('message', onMsg)
      cleanups.push(() => window.removeEventListener('message', onMsg))
      applyMode(cmsMode.current)
      window.parent.postMessage({ type: 'CMS_READY' }, '*')
    }, 350)

    return () => {
      clearTimeout(timer)
      cleanups.forEach(fn => fn())
    }
  }, [pathname, settings?.custom_texts])

  useMotionValueEvent(scrollY, 'change', v => setSmall(v > 30))
  const again = to => () => { if (to === pathname) toTop() }
  const tabs = [['/', 'Home', House], ['/koleksi', 'Koleksi', LayoutGrid], ['/terlaris', 'Terlaris', Award], ['/favorit', 'Favorit', Heart], ['/toko', 'Profil', Store]]
  return <>
    <p data-cms-global className="bg-mulberry px-4 py-1.5 text-center text-xs text-porcelain">Hadiah spesial untuk setiap cerita.</p>
    <header data-cms-global className={'header ' + (small ? 'small' : '')}>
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
    <footer data-cms-global className="mt-16 bg-cocoa text-porcelain md:mt-20">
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
