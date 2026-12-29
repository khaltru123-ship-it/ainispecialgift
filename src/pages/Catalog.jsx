import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { products, harga, CATS, MOMENTS, PITA_UTAMA } from '../data/products'
import { useCMS } from '../data/cms'
import { Grid, Sheet, Img, ext } from '../components/ui'
import { matches } from '../layouts/Layout'

export default function Catalog({ limit }) {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const { extraProducts } = useCMS()

  const allProducts = [...extraProducts, ...products]
  const get = k => params.get(k) || ''
  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }) }
  const reset = () => setParams({}, { replace: true })
  const sort = get('urut')
  let list = allProducts.filter(p => matches(p, get('q')) && (!get('kategori') || p.category === get('kategori')) && (!get('momen') || p.moments.includes(get('momen'))) && (!get('custom') || p.custom) && (!get('best') || p.rank))
  if (sort === 'nama') list = [...list].sort((a, b) => a.short.localeCompare(b.short))
  if (sort === 'murah' || sort === 'mahal') list = [...list].sort((a, b) => !a.price - !b.price || (sort === 'murah' ? 1 : -1) * ((a.price || 0) - (b.price || 0)))
  // Sorotan hanya tampil saat belum mencari atau memfilter.
  const utama = ['q', 'kategori', 'momen', 'urut', 'custom', 'best'].some(get) ? [] : PITA_UTAMA.map(id => products.find(p => p.id === id))
  const lainnya = list.filter(p => !utama.includes(p))
  const select = (k, label, opts) => <label className="block"><span className="mb-1 block text-soft">{label}</span><select className="field" value={get(k)} onChange={e => set(k, e.target.value)}><option value="">{k === 'urut' ? 'Urutan toko' : 'Semua'}</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  return <div className="mt-5">
    {utama.length > 0 && <section className="utama" aria-label="Produk utama">
      <h3>Produk utama</h3>
      <div>{utama.map(p => <article key={p.id}>
        <Link to={'/produk/' + p.slug}><Img p={p} /></Link>
        <div>
          <Link to={'/produk/' + p.slug}><h4>{p.short}</h4></Link>
          <p>{harga(p)}</p>
          <a className="btn" href={p.url} {...ext}>Beli di Shopee</a>
        </div>
      </article>)}</div>
    </section>}
    <div className="mb-5 flex gap-2"><input className="field flex-1" value={get('q')} onChange={e => set('q', e.target.value)} placeholder="Cari nama atau momen" aria-label="Cari di koleksi" /><button className="btn ghost" onClick={() => setOpen(true)}><SlidersHorizontal size={17} />Filter</button></div>
    <div className="scroller mb-5">{CATS.map(c => <button key={c} className="chip" aria-pressed={get('kategori') === c} onClick={() => set('kategori', get('kategori') === c ? '' : c)}>{c}</button>)}</div>
    <p className="mb-3 text-soft" aria-live="polite">{list.length} produk</p>
    {list.length ? <Grid items={lainnya.slice(0, limit)} /> : <div className="empty"><p>Tidak ada produk dengan pilihan ini.</p><button className="btn" onClick={reset}>Reset filter</button></div>}
    {limit < lainnya.length && <Link className="btn ghost mt-8" to={'/koleksi?' + params}>Lihat semua {list.length} produk</Link>}
    <Sheet open={open} onClose={() => setOpen(false)} title="Filter & urutkan">
      <div className="space-y-3">
        {select('kategori', 'Kategori', CATS.map(c => [c, c]))}
        {select('momen', 'Momen', MOMENTS.map(c => [c, c]))}
        {select('urut', 'Urutkan', [['murah', 'Harga terendah'], ['mahal', 'Harga tertinggi'], ['nama', 'Nama A–Z']])}
        {[['custom', 'Bisa custom'], ['best', 'Produk terlaris']].map(([k, t]) => <label key={k} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={!!get(k)} onChange={e => set(k, e.target.checked ? '1' : '')} />{t}</label>)}
        <button className="btn w-full" onClick={() => setOpen(false)}>Tampilkan {list.length} produk</button>
        <button className="btn ghost w-full" onClick={reset}>Reset filter</button>
      </div>
    </Sheet>
  </div>
}
