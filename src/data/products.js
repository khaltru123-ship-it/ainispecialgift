export const SHOP = 'https://shopee.co.id/shop/3513368'
export const WA = 'https://wa.me/6285894554761'
export const CATS = ['Bouquet', 'Bouquet Hijab', 'Hampers', 'Mug Custom', 'Dekorasi Hadiah', 'Stiker Custom']
export const MOMENTS = ['Wisuda', 'Hari Guru', 'Hari Ibu', 'Ulang Tahun', 'Lebaran', 'Hadiah Personal']
const DESC = [
  'Buket untuk diberikan langsung di hari yang berarti.',
  'Jilbab yang dirangkai menjadi buket, cantik diberikan dan bisa dipakai.',
  'Hadiah dalam satu kemasan, siap diserahkan.',
  'Mug untuk hadiah yang dipakai setiap hari.',
  'Pelengkap untuk menghias hampers dan kado.',
  'Stiker nama untuk menandai barang kesayangan.'
]
export const BEST = [58003098475, 23113066678, 22666952728, 22442098295, 19690619079, 16194685427]
// Produk utama Januari sampai Lebaran. Setelah Lebaran, ganti MUSIM_PITA jadi false.
export const MUSIM_PITA = true
export const PITA_UTAMA = ['58003098475', '24557653666'] // tampil paling besar di beranda
export const PITA_LAIN = ['48055567547', '48271708329']
// Foto lokal: { idProduk: ['/products/a.jpg', '/products/b.jpg'] }
const GALLERY = {}
// [id produk, id gambar, nama asli, nama kartu, kategori, momen, harga, harga maks]
const ROWS = [
[42201510307,'id-11134207-7rbke-m9zeijf5yk25cf','Buket Bouquet Wisuda Boneka Teddy Bunga Artificial FREE Kartu Ucapan Custom','Buket Wisuda Teddy',0,'0',125000],
[29251546129,'id-11134207-7r98q-lvzhdjs20izye6','Bouquet Buket Jilbab Syari Motif Polos + Bross','Buket Jilbab Syar\'i + Bros',1,'025',129000],
[26336154717,'id-11134207-7rbkd-m9fa4r92hb32e2','Bouquet Buket MINI Single Mawar Artificial + Topper + Kartu Ucapan','Mawar Mini + Kartu',0,'03',45000],
[28077385851,'id-11134207-822wg-mpiofhzzozcwd1','Bouquet Keranjang Parcel Mug Custom Cetak Nama Logo Animasi FREE DESAIN','Parcel Keranjang Mug',2,'35',58500,78500],
[20538986830,'b502f4fd4699355754f21d6313534e0e','Tabung Boneka Buket Bunga LED Custom Stiker','Tabung Boneka LED',0,'03'],
[20437297870,'id-11134207-7rbk0-m6p90fgyn3jb62','Hampers Mukena Sajadah Tasbih Idul Fitri Custom','Hampers Mukena & Sajadah',2,'4'],
[27416207951,'id-11134207-7rasc-m21xangnek1984','Buket Bouquet Jilbab Mini Hari Guru Hari Ibu Terima Kasih Guru','Buket Jilbab Mini',1,'12'],
[20693356396,'id-11134207-7r98v-llxjzkvtb484c5','Mug Cetak Foto Tulisan Wisuda Graduation FREE DESAIN','Mug Foto Wisuda',3,'0'],
[45513439284,'id-11134207-81zte-mqa8qsdx6k265f','Stiker Nama Buku Custom Nama dan Karakter 60 pcs','Stiker Nama 60 pcs',5,'5'],
[24300937462,'id-11134207-7r98r-lo2im52xjw46ae','Buket Hari Guru Bouquet Cokelat Bunga','Buket Cokelat Bunga',0,'1'],
[57471344080,'id-11134201-81ztf-mvb6p7zvpvr686','Kado Jilbab Hari Guru dalam Box Mika dengan Lampu LED dan Kartu Ucapan Custom','Kado Jilbab Box LED',2,'1'],
[25238359426,'id-11134207-7rasi-m2ltv3gwj8e79b','Buket Mawar Single Hari Guru Dengan Topper Kartu','Mawar Single Guru',0,'1'],
[23113066678,'sg-11134201-8258d-mvyk889u2mf85d','Buket Hijab Bouquet Kerudung Motif Polos FREE BROSS','Buket Hijab + Bros',1,'023'],
[16194685427,'id-11134207-7r98w-lvfrvu4lsypvb6','Buket Bouquet Wisuda Graduation Boneka Bunga Artificial','Buket Boneka Wisuda',0,'0'],
[26886123211,'id-11134207-7rbka-m9fa4r92ehy624','Buket Kosong Bouquet Uang Kosongan 5 Slot','Buket Uang 5 Slot',0,'03'],
[56053940035,'id-11134207-8224u-mivf19wwrh8i66','Mug Custom Lebaran Spesial Foto Nama 9 Oz','Mug Lebaran 9 Oz',3,'4'],
[19690619079,'id-11134207-81ztq-mumut5qy4tfnee','Buket Bouquet Jilbab Keranjang Mini Hadiah Wisuda Ultah Guru Unik','Jilbab Keranjang Mini',1,'013'],
[47771368521,'id-11134201-81ztn-mv8hzbbks1s24e','Buket Bouquet Hari Guru Mawar Single Topper','Mawar Topper Guru',0,'1'],
[48271708329,'id-11134201-81ztd-mviclyrvgnwpb7','Pita Satin Siap Pakai Parcel Lebaran Pita Idul Fitri Hampers Ada Perekat dan Hangtag','Pita Parcel Siap Pakai',4,'4'],
[16683451352,'e3bc8c3321c07d3cdd20ff1f8fd30071','Hampers Wisuda Tabung Boneka Lampu LED 23cm','Hampers Wisuda LED',2,'0'],
[14718011089,'id-11134207-7r98z-ll969vylp1qqd0','Bouquet Jilbab Polos Syar\'i Free Bross Custom','Jilbab Syar\'i Custom',1,'02'],
[24557653666,'id-11134207-82252-mj2beej37thf86','Pita Instan Satin 3 Layer Lem Hangtag','Pita 3 Layer + Hangtag',4,'45'],
[42878396000,'id-11134207-8224q-mk0h22vosq9s63','Box Hampers Idul Fitri Handle Pita Hangtag Lebaran 20x20x10cm','Box Hampers 20 cm',4,'4'],
[10286267353,'id-11134207-81zte-mumut5r3int276','Bouquet Jilbab Polos Lasercut Bebas Warna','Jilbab Lasercut',1,'25'],
[48055567547,'id-11134207-82252-mj2beej37thf86','Pita Instan Satin 3 Layer Dengan Perekat','Pita 3 Layer Perekat',4,'45'],
[22442098295,'id-11134201-81ztk-muijou5umlfle6','MUG CETAK CUSTOM FOTO ANIMASI LOGO Bebas Desain Sehari Jadi','Mug Foto & Logo',3,'35'],
[25758552704,'id-11134207-7r98t-lqip2uyfvi0eeb','MUG CUSTOM Hampers Lebaran Idul Fitri Gable Box 2 pcs Mug','Gable Box 2 Mug',3,'4'],
[22666952728,'id-11134201-81ztc-muikqkiasp3edb','Mug Cangkir Custom Foto Karakter Kartun Unik Sehari Jadi','Mug Karakter Custom',3,'35'],
[58003098475,'id-11134201-81ztg-mw8gbggptxjd42','Pita Instan Satin Idul Fitri Ramadhan Ada Lem Perekat Hangtag Hiasan Hampers Kado','Pita Instan Lebaran',4,'4']
]
export const products = ROWS.map(([id, img, name, short, c, m, price, max]) => {
  const images = GALLERY[id] || ['https://down-id.img.susercontent.com/file/' + img]
  return {
    id: String(id), name, short, price, max, images, category: CATS[c], desc: DESC[c],
    moments: [...m].map(i => MOMENTS[i]), rank: BEST.indexOf(id) + 1,
    custom: /custom|desain|cetak/i.test(name),
    slug: short.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + id,
    url: `https://shopee.co.id/product/3513368/${id}`
  }
})
// Selama musim pita, semua produk pita diurutkan paling depan.
const urutan = [...PITA_UTAMA, ...PITA_LAIN]
const posisi = p => (urutan.indexOf(p.id) + 1) || 99
if (MUSIM_PITA) products.sort((a, b) => posisi(a) - posisi(b))
export const bestSellers = BEST.map(id => products.find(p => p.id === String(id)))
const rp = n => 'Rp' + n.toLocaleString('id-ID')
export const harga = p => !p.price ? 'Cek harga di Shopee' : p.max ? `${rp(p.price)} – ${rp(p.max)}` : rp(p.price)
