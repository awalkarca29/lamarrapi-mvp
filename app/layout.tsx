import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LamarRapi | Perjalanan rekrutmen lebih terarah',
  description: 'Kenali konsep LamarRapi untuk memantau tahapan seleksi, jadwal, dan persiapan berikutnya. Daftarkan minatmu untuk validasi awal.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Ekstensi browser dapat menyisipkan atribut seperti cz-shortcut-listen sebelum hidrasi.
  // Batasi toleransi mismatch pada atribut body; konten halaman tetap diperiksa React.
  return <html lang="id"><body suppressHydrationWarning>{children}</body></html>;
}
