import { useState, useEffect } from 'react'
import { WA } from './products'

const SUPABASE_URL = 'https://eruvhqoxgwfmzpolason.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_dUoWlHMU2KXJSNJd_KY1jA_mB-CrIOv'
const WEBSITE_ID = 'aini-gift'

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`
}

let cache = null
let pending = null

export async function loadCMS() {
  if (cache) return cache
  if (pending) return pending

  pending = (async () => {
    try {
      const [settingsRes, productsRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/site_settings?website_id=eq.${WEBSITE_ID}&select=*`, { headers }),
        fetch(`${SUPABASE_URL}/rest/v1/products?website_id=eq.${WEBSITE_ID}&select=*&order=updated_at.desc`, { headers })
      ])
      const settingsList = settingsRes.ok ? await settingsRes.json() : []
      const productsList = productsRes.ok ? await productsRes.json() : []
      const settings = settingsList[0] || null

      const waNum = (settings?.whatsapp || '').replace(/[^0-9]/g, '')
      const waBase = waNum ? `https://wa.me/${waNum}` : WA

      const extraProducts = (productsList || []).map(item => {
        const name = item.nama_produk || 'Produk Baru'
        const msg = `Halo Ainispesialgift, saya ingin tanya / pesan: ${name}`
        return {
          id: 'cms-' + item.id,
          name,
          short: name,
          price: Number(item.harga || 0),
          images: [item.gambar_url || '/logo.webp'],
          category: 'Hadiah Personal',
          desc: item.deskripsi || 'Produk terbaru dari Ainispesialgift.',
          moments: ['Hadiah Personal'],
          rank: 0,
          custom: true,
          slug: 'cms-' + String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + item.id,
          url: `${waBase}?text=${encodeURIComponent(msg)}`,
          fromCMS: true
        }
      })

      cache = { settings, extraProducts, waBase }
      return cache
    } catch (err) {
      console.warn('CMS sync skipped:', err)
      return { settings: null, extraProducts: [], waBase: WA }
    } finally {
      pending = null
    }
  })()

  return pending
}

export function useCMS() {
  const [data, setData] = useState(cache || { settings: null, extraProducts: [], waBase: WA })

  useEffect(() => {
    let active = true
    loadCMS().then(res => {
      if (active) setData(res)
    })
    return () => { active = false }
  }, [])

  return data
}
