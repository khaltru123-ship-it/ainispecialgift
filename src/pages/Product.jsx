import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams, Link } from 'react-router-dom'
import { products, harga, WA } from '../data/products'
import { Img, Rail, Sheet, Heartbtn, ext } from '../components/ui'
import { Reveal } from '../components/fx'

export default function Product() {
  const id = useParams().slug.split('-').pop()
  const p = products.find(x => x.id === id)
  const [open, setOpen] = useState(false)
  const [n, setN] = useState(0)
  useEffect(() => { if (p) document.title = p.short + ' | Ainispesialgift' }, [p])
  if (!p) return <div className="wrap empty"><p>Produk tidak ditemukan.</p><Link className="btn" to="/koleksi">Lihat koleksi</Link></div>
  const buy = <a className="btn flex-1" href={p.url} {...ext}>Beli di Shopee</a>
  return <div className="wrap page">
    {p.price && <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.images, offers: { '@type': p.max ? 'AggregateOffer' : 'Offer', priceCurrency: 'IDR', ...(p.max ? { lowPrice: p.price, highPrice: p.max } : { price: p.price }), url: p.url } })}</script>}
    <div className="grid gap-5 md:grid-cols-2 md:gap-8">
      <div>
        <div className="gallery" onScroll={e => setN(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {p.images.map((src, i) => <Img key={src} src={src} p={p} imgIndex={i} eager />)}
        </div>
        {p.images.length > 1 && <p className="text-center text-soft">{n + 1} / {p.images.length}</p>}
      </div>
      <div>
        <div className="flex items-start justify-between gap-3"><h1 className="product-title">{p.name}</h1><Heartbtn id={p.id} /></div>
        <p className="my-3 font-serif text-2xl text-mulberry md:my-4">{harga(p)}</p>
        <p>{p.desc}</p>
        <div className="my-4 flex flex-wrap gap-2">{[p.category, ...p.moments].map(t => <span key={t} className="chip">{t}</span>)}</div>
        {p.custom && <p className="note">Bisa custom. Kirim nama, foto, atau desainmu lewat chat.</p>}
        <div className="mt-5 flex gap-3"><span className="hidden flex-1 md:flex">{buy}</span><button className="btn ghost flex-1 md:flex-none" onClick={() => setOpen(true)}>Info pemesanan</button></div>
      </div>
    </div>
    <Reveal as="h2" className="mt-12 md:mt-16">Mungkin juga cocok</Reveal>
    <Rail items={products.filter(x => x.id !== p.id && x.category === p.category).concat(products.filter(x => x.category !== p.category && x.moments.some(m => p.moments.includes(m)))).slice(0, 8)} />
    {createPortal(<div className="buybar"><p><small>Harga</small><b>{p.price ? harga(p) : 'Lihat di Shopee'}</b></p>{buy}</div>, document.body)}
    <Sheet open={open} onClose={() => setOpen(false)} title="Info pemesanan">
      <p>Cek varian dan pilihan warna di halaman Shopee. Sampaikan kebutuhan custom lewat chat sebelum membayar.</p>
      <a className="btn ghost mt-5 w-full" href={WA + '?text=' + encodeURIComponent('Halo, saya mau tanya tentang ' + p.name)} {...ext}>Tanya lewat WhatsApp</a>
    </Sheet>
  </div>
}
