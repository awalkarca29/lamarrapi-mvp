import Link from 'next/link';
import { SectionHeading } from '@/components/ui/section-heading';
import { demoApplications } from '@/lib/demo-data';
import { summarize } from '@/lib/demo-analytics';

const featured = demoApplications.slice(0, 2);
const summary = summarize(demoApplications);

export function Preview() {
  return <section id="preview" className="py-20 sm:py-24"><div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
    <SectionHeading eyebrow="Preview produk" title="Satu pandangan untuk semua peluangmu." description="Kenali bagaimana tahapan, hasil, dan persiapan berikutnya bisa dirangkum. Jelajahi detailnya di Demo Dashboard." />
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-xl font-bold">Tahapan berbeda, tetap mudah diikuti</h3><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Data Ilustrasi</span></div><div className="mt-6 space-y-3">{featured.map(item => <div key={item.id} className="rounded-xl bg-slate-50 p-5"><p className="font-bold">{item.companyName}</p><p className="mt-1 text-sm text-slate-600">{item.jobPosition}</p><p className="mt-3 text-sm text-indigo-700"><strong>Tahap saat ini:</strong> {item.currentStage}</p><p className="mt-2 text-sm leading-6 text-slate-600">Berikutnya: {item.nextAction}</p></div>)}</div></div>
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-7"><h3 className="text-xl font-bold">Ringkasan progres</h3><p className="mt-2 text-sm text-slate-600">Contoh ringkasan dari satu kumpulan data simulasi.</p><div className="mt-6 grid grid-cols-2 gap-3">{[['Total lamaran',summary.total],['Masih aktif',summary.active],['Pernah interview',summary.interview],['Pernah offering',summary.offering]].map(([label,value]) => <div key={label} className="rounded-xl bg-white p-4"><p className="text-2xl font-bold text-indigo-600">{value}</p><p className="mt-2 text-sm text-slate-600">{label}</p></div>)}</div><p className="mt-5 text-sm leading-6 text-slate-600">Di demo, kamu bisa membandingkan industri dan posisi, mencoba filter, serta melihat contoh insight dan tips.</p></div>
    </div>
    <div className="mt-7 flex flex-wrap items-center gap-4"><Link href="/demo" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 font-semibold text-white hover:bg-indigo-700">Lihat Demo Dashboard</Link><a href="#daftar-minat" className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 px-6 font-semibold text-slate-700 hover:border-indigo-400">Daftar Minat</a></div>
    <p className="mt-5 text-sm leading-6 text-slate-600">Data ilustrasi untuk memperkenalkan konsep LamarRapi. Fitur monitoring dan analisis lamaran belum tersedia pada MVP ini.</p>
  </div></section>;
}
