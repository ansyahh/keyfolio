# Keyfolio

[Buka katalog](https://keyfolio-ivory.vercel.app/) · [Lihat animasi mouse](https://keyfolio-ivory.vercel.app/#/noir/s1/design)

Katalog keyboard dan mouse interaktif oleh Ardiansyah. Seluruh gambar, font, audio, model 3D, dan kode tersimpan di dalam HTML. Tautan afiliasi Shopee memerlukan internet.

## Menjalankan proyek

Gunakan Node.js 22 atau 24 dan npm. Jalankan `npm ci` untuk memasang dependensi, lalu `npm test` untuk membangun dan menguji situs. Buka `dist/index.html` di browser atau jalankan `npm run dev` untuk melihat perubahan di http://127.0.0.1:4176.

## Menjelajahi katalog

Pilih All gear, Keyboards, atau Mice. Halaman `#/mice` berisi tiga mouse. Di halaman E1, S1, atau M2-NEX, gulir atau pilih Design untuk memutar mouse dan membuka delapan bagian. Klik komponen, label, atau panah di layar kecil untuk membaca detailnya. Gulir kembali untuk menyatukan model. Bentuk dan posisi komponen internal merupakan ilustrasi berdasarkan foto dan spesifikasi produk. Jika WebGL tidak tersedia, halaman menampilkan diagram SVG berlapis.

Button test menghitung input yang diterima browser. Klik area gambar untuk mengaktifkan tes scroll, lalu gerakkan kursor keluar dari area itu untuk menggulir halaman lagi.

Ketik nama model, merek, atau varian di kolom pencarian. Pilih warna langsung di kartu produk. Ikon hati menyimpan pilihan di browser yang sama bila penyimpanan lokal tersedia. Tiap model punya alamat sendiri, misalnya `#/noir/oddity75` dan `#/noir/timeless82-v2/specs`.

## Model 3D mouse

Enam ekspor GLB Black dan White dari Blender berada di `assets/models`. Saat membangun halaman, `packMice.mjs` memeriksa kesamaan geometri kedua warna, menyimpan kedua set material, dan mengompresi geometri satu kali per model di HTML. Setelah mengubah berkas GLB jalankan `npm test`. Nama dan nomor objek Blender menentukan kelompok animasi. Pertahankan susunan objek, transformasi dan geometri yang identik untuk kedua warna. Impor ini khusus ekspor NOIR statis dengan koordinat dan normal float32 serta indeks uint16.

Di halaman produk, gerakkan kursor untuk melihat bentuk mouse. Gulir untuk membuka komponennya. Gunakan pilihan warna di bagian atas ilustrasi untuk mengganti bahan tanpa menutupnya. Cangkang, tombol, roda dan bagian bawah berasal dari Blender. Komponen internal merupakan ilustrasi tambahan dari Three.js.

## Menambah brand

1. Di `src/catalog.js`, tambahkan entri ke objek `brands` seperti `contoh: { name: 'Contoh' }`. Properti opsional `Logo` menerima komponen React.
2. Taruh foto di `assets`. Buat modul di `src/products` dan impor di `src/catalog.js`. Untuk halaman sederhana, modul cukup mengekspor `shop`, `finishes` dan `specs`.
3. Tambahkan entri ke daftar `products`. Gunakan ID merek dan slug model yang unik dan stabil. Filter merek dan halaman produk akan mengikuti daftar ini.
4. Jalankan `npm ci` saat pertama kali membuka proyek lalu `npm test` untuk menghasilkan HTML baru dan menjalankan pemeriksaan. `npm run dev` menyediakan pratinjau di http://127.0.0.1:4176. Muat ulang browser setelah perubahan.

Contoh modul `src/products/sample.js` dengan foto persegi 1200 px. Nilai `bounds` memuat posisi kiri, atas, lebar dan tinggi keyboard pada foto, lalu panjang sisi foto dalam piksel.

```js
import image from '../../assets/sample.jpg'

export const shop = 'https://s.shopee.co.id/GANTI_LINK'
export const finishes = [
  {name:'Black', image, bounds:[80,380,1040,440,1200], accent:'#272727'}
]
export const specs = [
  ['Layout', [['Format','75%'], ['Keys','81']]],
  ['Connection', [['Wired','USB-C']]]
]
```

Tambahkan `import * as sample from './products/sample'` di `src/catalog.js`, lalu masukkan objek ini ke dalam daftar produk.

```js
{
  brand:'contoh', slug:'sample', name:'Sample', connection:'Wired',
  layout:'75%', keyCount:81, defaultFinish:0, data:sample, background:'#e8e4da'
}
```

Untuk tampilan interaktif, kelima model NOIR memakai data posisi setiap tombol, material, lapisan, foto dan profil audio di `src/products`. Model 3D menggunakan susunan komponen 65% dan 75% yang disesuaikan dengan foto. Untuk keyboard dengan konstruksi lain, sesuaikan geometri di `src/model.js` serta diagram cadangan di `src/FlatAssembly.jsx` sebelum mengaktifkan properti `geometry`. Animasi scroll ada di `src/motion.js`.

## Sumber

Foto dan spesifikasi mouse berasal dari halaman resmi NOIR Gear. Produk E1 dan S1 memakai opsi paket charging dock. Stok tiap warna mengikuti penjual.

| Model | Halaman | Shopee Affiliate |
| --- | --- | --- |
| [Ergonomic E1](https://www.noirgear.com/id/products/noir-e1-mouse) | `#/noir/e1` | [E1](https://s.shopee.co.id/4qIM5ClWW6) |
| [Symmetric S1](https://www.noirgear.com/id/products/noir-s1-mouse) | `#/noir/s1` | [S1](https://s.shopee.co.id/4fyvstm9r5) |
| [M2-NEX](https://www.noirgear.com/id/products/noir-m2-nex) | `#/noir/m2-nex` | [M2-NEX](https://s.shopee.co.id/W9MvF21JI) |

- [Timeless82 V2 Special Edition](https://www.noirgear.com/id/products/noir-timeless82v2-special-edition) dari NOIR Gear menjadi sumber foto dan spesifikasi. Halaman `#/noir/timeless82-v2-se` menampilkan Genesis dengan switch KTT KU Orange. [Tautan Shopee Affiliate](https://s.shopee.co.id/1gLJqjJtTc). Stok mengikuti penjual.

- [N1/X](https://www.noirgear.com/id/products/noir-n1x) dari NOIR Gear menjadi sumber foto dan spesifikasi. Gunakan `#/noir/n1x` untuk membuka halaman produk. Kedua tombol beli memakai [tautan Shopee Affiliate N1/X](https://s.shopee.co.id/7pvxBHKxFm).

- [Spade65 QMK/VIA](https://www.noirgear.com/id/products/noir-spade65-qmk) dari NOIR Gear menjadi sumber foto dan spesifikasi versi rakitan lengkap. Halaman `#/noir/spade65` menggunakan [tautan Shopee Affiliate](https://s.shopee.co.id/3LTXnMuwiq). Stok dan pilihan varian mengikuti penjual.

- [Timeless82 V2](https://www.noirgear.com/id/products/noir-timeless82-v2) dan [Oddity75 Dan Da Dan](https://www.noirgear.com/id/products/noir-oddity75?variant=48715079319806) dari NOIR Gear. Gambar dan logo produk berasal dari kedua proyek NOIR sebelumnya. Studi desain independen. Hak merek dan aset tetap pada pemiliknya.
- Bunyi switch berupa ilustrasi dari rekaman keyboard lain berlisensi CC0. Sumber rekaman [StavSounds](https://freesound.org/people/StavSounds/sounds/766633/), [alpinemesh](https://freesound.org/people/alpinemesh/sounds/627647/) dan [bigmonmulgrew](https://freesound.org/people/bigmonmulgrew/sounds/378083/).
- DM Sans dan Instrument Serif memakai SIL Open Font License di `assets/OFL.txt`. Lisensi dependensi disertakan di HTML. [Lisensi GSAP](https://gsap.com/standard-license/).

