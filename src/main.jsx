import { lazy, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Layout from './layouts/Layout'
import { FavProvider, FAQ, Grid, useFav, ext } from './components/ui'
import { ProductSkeleton, Reveal } from './components/fx'
import { products, bestSellers, SHOP, WA } from './data/products'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import './styles/index.css'
const Product = lazy(() => import('./pages/Product'))

const Page = ({ title, children }) => <div className="wrap page"><Reveal as="h1">{title}</Reveal>{children}</div>
function Favorites() {
  const { fav } = useFav()
  const list = products.filter(p => fav.includes(p.id))
  return <Page title="Favoritmu">{list.length ? <div className="mt-6"><Grid items={list} /></div> : <div className="empty"><p>Belum ada yang disimpan. Ketuk ikon hati pada hadiah yang kamu suka.</p><Link className="btn" to="/koleksi">Lihat koleksi</Link></div>}</Page>
}

function App() {
  const location = useLocation(), { pathname } = location
  useEffect(() => { if (!pathname.startsWith('/produk/')) document.title = 'Ainispesialgift | Bouquet, Hampers & Hadiah Custom' }, [pathname])
  return <Layout>
    <motion.i key={'s' + pathname} className="sweep" initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ duration: .5, ease: 'easeInOut' }} />
    <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
      <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
        <Suspense fallback={<ProductSkeleton />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/koleksi" element={<Page title="Koleksi"><Catalog /></Page>} />
            <Route path="/produk/:slug" element={<Product />} />
            <Route path="/terlaris" element={<Page title="Terlaris"><div className="mt-6"><Grid items={bestSellers} /></div></Page>} />
            <Route path="/favorit" element={<Favorites />} />
            <Route path="/tentang" element={<Page title="Dirangkai dengan Perhatian."><p className="mt-5 max-w-xl text-lg">Setiap hadiah membawa pesan. Ainispesialgift menghadirkan bouquet dan hadiah custom untuk membantu kamu menyampaikan perhatian dengan cara yang lebih personal.</p></Page>} />
            <Route path="/faq" element={<Page title="FAQ"><div className="mt-6 max-w-2xl"><FAQ /></div></Page>} />
            <Route path="/toko" element={<Page title="Informasi toko"><p className="my-4">Pesan lewat Shopee, atau tanya dulu lewat WhatsApp di +62 858-9455-4761.</p><div className="flex flex-wrap gap-3"><a className="btn" href={SHOP} {...ext}>Toko Shopee</a><a className="btn ghost" href={WA} {...ext}>WhatsApp</a><Link className="btn ghost" to="/faq">FAQ</Link><Link className="btn ghost" to="/tentang">Tentang</Link></div></Page>} />
            <Route path="*" element={<Page title="Halaman tidak ditemukan"><Link className="btn mt-6" to="/">Ke beranda</Link></Page>} />
          </Routes>
        </Suspense>
      </motion.main>
    </AnimatePresence>
  </Layout>
}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><BrowserRouter><FavProvider><App /></FavProvider></BrowserRouter></MotionConfig>)
