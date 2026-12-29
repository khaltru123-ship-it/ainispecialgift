import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import { products, bestSellers, CATS, MOMENTS, SHOP, WA } from '../data/products'
import { useCMS } from '../data/cms'
import { Img, Rail, FAQ, ext } from '../components/ui'
import { Fx, Reveal } from '../components/fx'
import Catalog from './Catalog'

const byId = id => products.find(p => p.id === id)
const wipe = { initial: { clipPath: 'inset(100% 0 0 0)' }, animate: { clipPath: 'inset(0% 0 0 0)' } }

export default function Home() {
  const { scrollY } = useScroll()
  const up = useTransform(scrollY, [0, 600], [0, -70])
  const teddy = byId('42201510307'), mini = byId('19690619079')
  const { settings, waBase } = useCMS()

  const heroTitle = settings?.hero_title || 'Untuk Momen yang Layak Diingat.'
  const heroSubtitle = settings?.hero_subtitle || 'Bouquet, hampers, dan hadiah custom untuk orang-orang yang berarti.'
  const ctaText = settings?.cta_text || 'Temukan Hadiah'
  const aboutText = settings?.about_text || 'Setiap hadiah membawa pesan. Ainispesialgift menghadirkan bouquet dan hadiah custom untuk membantu kamu menyampaikan perhatian dengan cara yang lebih personal.'
  const bannerImg = settings?.banner_url || ''
  const waLink = waBase || WA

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
    `
  }, [settings?.primary_color])

  // Bridge untuk mode Click-to-Focus & Ketik Langsung (hanya aktif di iframe Admin Panel)
  useEffect(() => {
    if (window.self === window.top) return

    const targets = [
      ['.hero h1', 'hero_title', true],
      ['.hero-text p', 'hero_subtitle', false],
      ['.hero-actions .btn:first-child', 'cta_text', false],
      ['.hero-main img', 'banner_url', false],
      ['#koleksi + section p.mt-4', 'about_text', false]
    ]

    const styleId = 'cms-bridge-style'
    let style = document.getElementById(styleId)
    if (!style) {
      style = document.createElement('style')
      style.id = styleId
      style.textContent = `
        .cms-editable { cursor: pointer !important; outline: 2px dashed rgba(116,61,76,0.45); outline-offset: 4px; border-radius: 6px; transition: outline-color 0.2s, background 0.2s; }
        .cms-editable:hover { outline-color: #743D4C; }
        .cms-editable[contenteditable="true"] { cursor: text !important; outline: 2px solid #16a34a !important; background: rgba(255,255,255,0.45); }
      `
      document.head.appendChild(style)
    }

    let mode = 'focus'
    const cleanups = []

    const applyMode = (newMode) => {
      mode = newMode
      targets.forEach(([selector]) => {
        const el = document.querySelector(selector)
        if (!el) return
        el.classList.add('cms-editable')
        const isText = el.tagName !== 'IMG'
        if (mode === 'inline' && isText) {
          el.setAttribute('contenteditable', 'true')
          el.title = 'Ketik langsung di sini'
        } else {
          el.removeAttribute('contenteditable')
          el.title = 'Klik untuk edit di Admin Panel'
        }
      })
    }

    targets.forEach(([selector, field, multiline]) => {
      const el = document.querySelector(selector)
      if (!el) return
      el.classList.add('cms-editable')

      const onClick = (e) => {
        if (mode === 'focus' || el.tagName === 'IMG') {
          e.preventDefault()
          e.stopPropagation()
          window.parent.postMessage({ type: 'CMS_FOCUS_FIELD', field }, '*')
        } else if (el.tagName === 'A') {
          e.preventDefault()
        }
      }

      const onInput = () => {
        if (mode !== 'inline' || el.tagName === 'IMG') return
        const val = multiline ? el.innerText.trim() : el.textContent.replace(/\s+/g, ' ').trim()
        window.parent.postMessage({ type: 'CMS_INLINE_UPDATE', field, value: val }, '*')
      }

      el.addEventListener('click', onClick, true)
      if (el.tagName !== 'IMG') el.addEventListener('input', onInput)

      cleanups.push(() => {
        el.removeEventListener('click', onClick, true)
        if (el.tagName !== 'IMG') el.removeEventListener('input', onInput)
        el.classList.remove('cms-editable')
        el.removeAttribute('contenteditable')
        el.removeAttribute('title')
      })
    })

    const onMessage = (e) => {
      if (e.data && e.data.type === 'CMS_SET_MODE') applyMode(e.data.mode)
    }
    window.addEventListener('message', onMessage)

    applyMode('focus')
    window.parent.postMessage({ type: 'CMS_READY' }, '*')

    return () => {
      window.removeEventListener('message', onMessage)
      cleanups.forEach(fn => fn())
      style?.remove()
    }
  }, [])

  const heroWords = heroTitle.replace(/\n/g, ' ').split(/\s+/).filter(Boolean)

  return <>
    <section className="wrap hero">
      <div className="hero-text">
        <h1 aria-label={heroTitle}>
          {heroWords.map((w, i) => (
            <span aria-hidden key={w + '-' + i} className="mask">
              <motion.span initial={{ y: '110%', rotate: 6 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: .1 + i * .09, duration: .5, ease: [.2, .7, .2, 1] }}>
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .6 }}>
          <p className="mt-4 max-w-sm text-lg text-soft">{heroSubtitle}</p>
          <div className="hero-actions mt-6 flex flex-wrap gap-3"><Link className="btn" to="/koleksi">{ctaText}</Link><a className="btn ghost" href={SHOP} {...ext}>Lihat di Shopee</a></div>
        </motion.div>
      </div>
      <figure className="hero-main">
        <motion.div {...wipe} transition={{ duration: .5, delay: .2 }}>
          <Fx tilt={10} className="rounded-md">
            <Link to={'/produk/' + teddy.slug}>
              {bannerImg ? <img src={bannerImg} alt={heroTitle} /> : <Img p={teddy} eager />}
            </Link>
          </Fx>
        </motion.div>
        <figcaption>{teddy.short}, dengan kartu ucapan</figcaption>
        <Link to={'/produk/' + teddy.slug} className="swing">Rp125.000</Link>
      </figure>
      <motion.div className="hero-mini" style={{ y: up }}><motion.div {...wipe} transition={{ duration: .5, delay: .5 }}><Link to={'/produk/' + mini.slug}><Img p={mini} eager /></Link></motion.div></motion.div>
    </section>

    <div className="ribbon-wrap"><div className="ribbon" aria-hidden="true"><div>{[0, 1].map(n => <span key={n}>{['Hadiah kecil, arti yang besar', 'Dirangkai dengan perhatian', 'Untuk orang-orang yang berarti', 'Rayakan dengan sesuatu yang personal'].map(t => <em key={t}>{t} ✿</em>)}</span>)}</div></div></div>

    <section id="momen" className="wrap section">
      <Reveal as="h2">Hadiah untuk momen apa?</Reveal>
      <div className="moments">{MOMENTS.map((m, i) => {
        const list = products.filter(p => p.moments.includes(m))
        return <Reveal key={m} delay={(i % 3) * .07}>
          <Fx as={Link} to={'/koleksi?momen=' + m} className="moment"><span><Img p={list[0]} /></span><b>{m}</b><small>{list.length} produk</small></Fx>
        </Reveal>
      })}</div>
    </section>

    <section id="jenis" className="wrap section">
      <Reveal as="h2">Pilih jenis hadiahnya</Reveal>
      <Reveal className="cats">{CATS.map(c => <Fx as={Link} tilt={12} key={c} to={'/koleksi?kategori=' + c}><Img p={products.find(p => p.category === c)} /><span>{c}</span></Fx>)}</Reveal>
    </section>

    <section id="favorit" className="section dark py-12 md:py-14"><div className="wrap"><Reveal><h2>Pilihan Favorit</h2><p className="opacity-75">Produk yang paling banyak diminati.</p></Reveal><Rail items={bestSellers} /></div></section>

    <section id="koleksi" className="wrap section"><Reveal as="h2">Temukan Hadiahmu</Reveal><Catalog limit={8} /></section>

    <section className="wrap section grid items-center gap-8 md:grid-cols-[2fr_3fr]">
      <Reveal className="mx-auto w-full max-w-[280px] md:max-w-none"><Fx tilt={14} className="polaroid"><Img p={byId('23113066678')} /></Fx></Reveal>
      <Reveal><h2 className="text-4xl italic md:text-7xl">Dirangkai dengan Perhatian.</h2><p className="mt-4 max-w-md md:mt-5 md:text-lg">{aboutText}</p></Reveal>
    </section>

    <section id="cara-pesan" className="wrap section">
      <Reveal as="h2">Cara pesan</Reveal>
      <motion.div className="thread" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1 }} />
      <Reveal as="ol" className="steps">{['Pilih hadiah', 'Tentukan varian', 'Lanjutkan ke Shopee', 'Sampaikan kebutuhan custom jika perlu'].map((s, i) => <Fx as="li" tilt={10} key={s}><b className="font-serif text-4xl text-mulberry">{i + 1}</b><p className="font-semibold">{s}</p></Fx>)}</Reveal>
    </section>

    <section id="faq" className="wrap section grid gap-5 md:grid-cols-[1fr_2fr] md:gap-6"><Reveal as="h2">Yang sering ditanyakan</Reveal><Reveal><FAQ /></Reveal></section>

    <Reveal as="section" className="wrap section"><Fx className="closing"><h2>Jadikan Momen Lebih Berarti.</h2><div className="mt-6 flex flex-wrap justify-center gap-3"><a className="btn" href={SHOP} {...ext}>Kunjungi Toko Shopee</a><a className="btn ghost" href={waLink} {...ext}>Tanya lewat WhatsApp</a></div></Fx></Reveal>
  </>
}
