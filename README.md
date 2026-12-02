# LamarRapi - Landing Page dan Demo Dashboard

LamarRapi adalah konsep **Recruitment Progress Companion** untuk membantu pencari kerja memahami tahapan seleksi, jadwal penting, dan persiapan berikutnya dari beberapa lamaran. Website ini menguji ketertarikan terhadap konsep tersebut. Nilai tambah produk masih berupa hipotesis.

## Cakupan MVP

- Landing page responsif di `/` dengan navigasi, manfaat, preview ringkas, dan tautan ke demo.
- Demo Dashboard terpisah di `/demo` dengan 12 lamaran fiktif, KPI, perbandingan industri dan posisi, tahapan seleksi, insight berbasis aturan sederhana, tips, serta filter interaktif di browser.
- Form minat: email wajib; status pencarian kerja dan feedback opsional; persetujuan wajib.
- Route Handler memvalidasi data, mengecek email duplikat, lalu menyimpan ke Google Sheets. Pesan berhasil hanya muncul setelah API Sheets mengonfirmasi penulisan.
- Demo tidak membaca Google Sheets dan tidak menyimpan lamaran pengguna. Belum ada akun, pelacak lamaran nyata, analisis data nyata, integrasi email, maupun pengiriman kabar otomatis.

## Teknologi dan struktur

Next.js App Router, React, TypeScript, Tailwind CSS, Lucide React, dan Google Sheets API melalui service account di server.

```text
app/                 Landing page, /demo, style, dan POST /api/interest
components/sections/ Bagian landing page dan formulir
components/demo/     Dashboard simulasi dan filter interaktif
components/ui/       Heading section
lib/                 Dataset dan kalkulasi demo, validasi form, integrasi Sheets
tests/               Pengujian demo, validasi form, route, dan mock Sheets
```

Referensi internal (PRD dan mockup) berada di luar folder aplikasi dan tidak termasuk repository publik. Semua perusahaan, tahapan, dan angka pada preview maupun demo adalah ilustrasi. Form minat yang berada di halaman publik tetap satu-satunya fitur yang menyimpan data ke Sheets.

### Definisi metrik demo

- **Aktif, berhasil, ditolak, penawaran tidak diambil** adalah empat kategori hasil yang saling eksklusif; jumlahnya sama dengan total lamaran. Status internal `tidak berhasil` tetap tersedia di dataset dan dipisahkan berdasarkan outcome: penolakan perusahaan berbeda dari keputusan pengguna untuk tidak mengambil penawaran. KPI **Tidak dilanjutkan** merupakan jumlah dua kategori terakhir.
- **Pernah interview** dan **pernah offering** adalah pencapaian historis. Keduanya dapat mencakup lamaran aktif atau selesai, dan offering juga tercakup dalam pernah interview. Jangan jumlahkan keduanya dengan status akhir.
- Semua ringkasan dan grafik dihitung dari hasil filter saat ini. Batang bertumpuk memperlihatkan empat kategori hasil dan total panjangnya sebanding dengan total lamaran. Insight mengikuti data yang difilter; tips persiapan adalah panduan umum dan tidak mengklaim penyebab hasil seleksi.

## Menjalankan lokal

Gunakan Node.js versi 20.9 atau lebih baru (disarankan 22 LTS).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000` untuk Landing Page dan `http://localhost:3000/demo` untuk Demo Dashboard. Tanpa konfigurasi Sheets, kedua halaman dapat dilihat, tetapi pengiriman form akan gagal dengan pesan retry. Jangan menguji pendaftaran nyata sebelum Sheets terkonfigurasi.

Jika shim `npm` pada Windows ini mengarah ke instalasi yang hilang, jalankan CLI npm langsung: `node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" install` (dan ganti `install` dengan `run dev`, `test`, atau perintah lain). Skrip proyek sudah menggunakan path `node` langsung agar folder workspace yang mengandung `&` tidak merusak pemanggilan executable.

## Konfigurasi Google Sheets

1. Buat project Google Cloud dan aktifkan **Google Sheets API**. Buat **service account** beserta JSON key. Batasi siapa yang dapat membaca key dan simpan salinannya di tempat aman.
2. Buat spreadsheet **khusus pendaftaran nyata**, dengan tab misalnya `Interest`. Isi baris pertama persis: `Submission Timestamp | Email | Job Search Status | Feedback | Consent` di kolom A–E. Jangan ubah urutan kolom.
3. Bagikan spreadsheet dengan akses **Editor** ke email service account. Jangan atur spreadsheet sebagai publik.
4. Isi `.env.local`: `GOOGLE_SPREADSHEET_ID` dari URL spreadsheet, `GOOGLE_SHEET_TAB` sesuai nama tab, `GOOGLE_SERVICE_ACCOUNT_EMAIL` dari `client_email`, dan `GOOGLE_PRIVATE_KEY` dari `private_key` JSON. Tempel key dalam satu baris diapit `"..."` dengan `\n` literal, seperti pada JSON. Jangan menaruh JSON key di repository atau variabel `NEXT_PUBLIC_*`.
5. Jalankan ulang server pengembangan. Kirim satu pendaftaran uji ke **spreadsheet terpisah** yang memiliki header sama. Pastikan satu baris tersimpan pada kolom yang benar, periksa duplikat serta kegagalan akses, lalu gunakan spreadsheet pendaftaran nyata untuk eksperimen. Pisahkan sepenuhnya ID spreadsheet uji dan produksi.

Variabel lingkungan yang diperlukan:

| Variabel                       | Isi                                                                  |
| ------------------------------ | -------------------------------------------------------------------- |
| `GOOGLE_SPREADSHEET_ID`        | ID spreadsheet yang sesuai lingkungan                                |
| `GOOGLE_SHEET_TAB`             | Nama tab (huruf, angka, spasi, titik, garis bawah, atau tanda minus) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Email service account                                                |
| `GOOGLE_PRIVATE_KEY`           | Private key service account, rahasia                                 |

## Pengujian

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Checklist manual sebelum eksperimen:

- [ ] Homepage, navigasi Manfaat/Preview/Daftar Minat, CTA demo ke `/demo`, dan kembali ke Landing Page berfungsi.
- [ ] Preview ringkas dan label ilustrasi terlihat; demo dapat dibuka langsung tanpa login.
- [ ] KPI awal demo: 12 total, 8 aktif, 7 pernah interview, 2 pernah offering, 3 tidak dilanjutkan (2 ditolak dan 1 penawaran tidak diambil); 1 berhasil.
- [ ] Grafik industri dan posisi: segmen warna serta legenda sesuai kategori, jumlah segmen sama dengan total; interview dan offering tampil terpisah sebagai capaian historis.
- [ ] Filter industri, posisi, dan status memperbarui KPI, grafik, tahapan, dan insight; Reset mengembalikan semua data.
- [ ] Pilih FMCG dan Frontend Developer untuk menguji empty state; tombol Tampilkan semua mengembalikan data.
- [ ] Tahapan berbeda pada Management Trainee dan Business Analyst; status selesai, berjalan, berikutnya, dan tidak dicapai terbaca.
- [ ] Email kosong/tidak valid serta consent kosong memunculkan error dekat field dan input tetap ada.
- [ ] Status dan feedback boleh kosong. Loading menonaktifkan tombol; submit ganda tertahan.
- [ ] Success muncul hanya setelah baris Sheets terkonfirmasi; email duplikat ditangani.
- [ ] Saat Sheets gagal, muncul pesan gagal dan tombol Coba Lagi; tidak ada success palsu.
- [ ] Desktop serta ponsel (mis. lebar 320, 375, 768, 1440 px): tidak ada scroll horizontal, teks dan form tidak terpotong.
- [ ] Periksa hasil build/browser: tidak ada hydration error atau private key di bundle frontend.
- [ ] Dengan spreadsheet uji, cek kolom A–E, format timestamp UTC ISO 8601, email huruf kecil, dan consent `Ya`.

Pengujian otomatis memeriksa kalkulasi demo, konsistensi data, interaksi filter/reset/empty state melalui DOM simulasi, serta menggunakan mock untuk perilaku route dan Sheets. Pengujian enhancement **tidak mengirim data ke Google Sheets Production**. Pengujian Sheets nyata hanya boleh dilakukan pada spreadsheet terpisah.

## Eksperimen dan metrik

Target, belum realisasi: **20 pengunjung sasaran unik terverifikasi**, **minimal 5 email unik valid**, konversi **25%**. Sebelum membagikan link, buat catatan undangan pribadi dengan kode acak per orang, tanggal kirim, dan konfirmasi pembukaan link dari calon pengguna (misalnya balasan chat). Jangan mencatat isi chat, alamat IP, atau email pengunjung yang belum mendaftar di website. Hitung satu orang sekali; keluarkan kunjungan tim/pengujian dan buka ulang. Penyebut konversi ialah jumlah orang sasaran unik yang mengonfirmasi telah membuka halaman, pembilang ialah email unik valid di spreadsheet produksi. Catatan konfirmasi dikelola terpisah dari spreadsheet pendaftaran. Metode ini mengandalkan konfirmasi peserta, bukan pengukuran trafik otomatis, sehingga keterbatasannya dicatat dalam laporan.

## Deployment

Versi Landing Page sebelumnya sudah tersedia di GitHub dan Vercel (lihat tautan di bawah). **Enhancement `/demo` masih lokal**: perubahan ini belum di-commit, push, atau deploy. Setelah review dan persetujuan pemilik proyek, periksa `git diff` dan `git status`, lalu lakukan commit dan push ke `main`. Deployment otomatis dari `main` hanya boleh dipicu setelah persetujuan. `.env.local`, dokumen referensi, dan data responden tidak boleh ikut ter-commit. Uji tautan `/demo` dan regresi form pada URL deployment setelah publikasi; pengujian tulis Sheets gunakan lingkungan terpisah, bukan Production.

## Penggunaan AI Tools

AI digunakan untuk membantu implementasi komponen, integrasi route, penulisan dokumentasi, dan rancangan pengujian. Pemilik proyek tetap perlu meninjau kesesuaian PRD, menjalankan pengujian pada akun Google sendiri, serta memvalidasi hasil eksperimen.

## Batasan yang diketahui

- Pemeriksaan email duplikat memakai baca-sebelum-tulis di Google Sheets. Dua pengiriman bersamaan dapat melewati pemeriksaan; ini **tidak atomik**. Periksa email unik ketika menghitung hasil eksperimen.
- Tidak ada rate limiting terdistribusi. Untuk eksposur publik yang lebih luas, tambahkan proteksi spam/abuse sebelum skala lalu lintas naik.
- Google Sheets tidak dirancang sebagai basis data transaksi. Jika Google sempat menyimpan baris namun respons gagal diterima, retry dapat menghasilkan respons duplikat; verifikasi sheet sebelum menyimpulkan kegagalan permanen.
- Dataset demo disimpan di source code dan reset saat halaman dimuat ulang. Filter hanya mengubah tampilan di browser.

## Live Demo & Repository

- **Live Website:** https://lamarrapi-mvp.vercel.app/
- **GitHub Repository:** https://github.com/awalkarca29/lamarrapi-mvp

## Status Implementasi

Landing Page MVP telah diimplementasikan menggunakan Next.js,
TypeScript, dan Tailwind CSS.

Formulir minat telah terintegrasi dengan Google Sheets API
melalui server-side API Route dan berhasil diuji pada
lingkungan Production.

Product Preview dan Demo Dashboard menggunakan data ilustrasi dan belum
merupakan fitur tracking yang dapat digunakan secara langsung. Enhancement
setelah Checkpoint 3 belum dipublikasikan.
