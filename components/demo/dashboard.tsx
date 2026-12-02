'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, CircleCheck, Lightbulb, RotateCcw } from 'lucide-react';
import { demoApplications, type DemoApplication, type StageState } from '@/lib/demo-data';
import { breakdown, emptyFilters, filterApplications, getInsights, industries, outcomeCategories, outcomeCategory, positions, summarize, type DemoFilters } from '@/lib/demo-analytics';

const outcomeLabel = Object.fromEntries(outcomeCategories.map(category => [category.key, category.label]));
const stageLabel: Record<StageState, string> = { selesai: 'Selesai', berjalan: 'Sedang berjalan', berikutnya: 'Berikutnya', 'tidak dicapai': 'Tidak dicapai' };
const stageClass: Record<StageState, string> = {
  selesai: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  berjalan: 'border-indigo-600 bg-indigo-600 text-white',
  berikutnya: 'border-slate-200 bg-white text-slate-600',
  'tidak dicapai': 'border-slate-200 bg-slate-100 text-slate-500',
};

function Metric({ label, value, helper }: { label: string; value: number; helper: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-2 text-xs leading-5 text-slate-500">{helper}</p></div>;
}

type BreakdownRow = ReturnType<typeof breakdown>[number];
function Breakdown({ title, rows, max }: { title: string; rows: BreakdownRow[]; max: number }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-label={title}>
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="mt-2 text-sm text-slate-600">Segmen menunjukkan status yang saling eksklusif; panjang batang menunjukkan total lamaran.</p>
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600" aria-label="Legenda status lamaran">{outcomeCategories.map(category => <span key={category.key} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${category.color}`} />{category.label}</span>)}</div>
    <div className="mt-5 space-y-5">{rows.map(row => <div key={row.name} role="img" aria-label={`${row.name}: ${row.total} lamaran, ${row.active} aktif, ${row.successful} berhasil, ${row.rejected} ditolak, ${row.declined} penawaran tidak diambil; ${row.interview} pernah interview, ${row.offering} pernah offering`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm"><strong>{row.name}</strong><span className="text-slate-600">{row.total} lamaran</span></div>
      <div className="mt-2 h-3.5 rounded-full bg-slate-100" style={{ width: `${row.total / max * 100}%` }}><div className="flex h-full overflow-hidden rounded-full">{outcomeCategories.map(category => row.outcomes[category.key] ? <span key={category.key} className={`h-full ${category.color}`} style={{ width: `${row.outcomes[category.key] / row.total * 100}%` }} /> : null)}</div></div>
      <p className="mt-2 text-xs leading-5 text-slate-600">{outcomeCategories.filter(category => row.outcomes[category.key]).map(category => `${row.outcomes[category.key]} ${category.label.toLowerCase()}`).join(' · ')}<span className="block text-slate-500">{row.interview} pernah interview · {row.offering} pernah offering</span></p>
    </div>)}</div>
  </section>;
}

function ApplicationCard({ application }: { application: DemoApplication }) {
  const formatDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const category = outcomeCategory(application);
  const lastReached = application.stages.slice(0, -1).filter(stage => stage.state === 'selesai').at(-1)?.name ?? 'Belum ada tahap selesai';
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-indigo-600">{application.companyName}</p><h3 className="mt-1 text-lg font-bold">{application.jobPosition}</h3><p className="mt-2 text-sm text-slate-500">{application.industry} · Melamar {formatDate.format(new Date(`${application.applicationDate}T00:00:00Z`))}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${category === 'aktif' ? 'bg-indigo-50 text-indigo-700' : category === 'berhasil' ? 'bg-emerald-50 text-emerald-800' : category === 'ditolak' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'}`}>{outcomeLabel[category]}</span></div>
    <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{application.status === 'aktif' ? <><strong>Tahap saat ini:</strong> {application.currentStage}</> : <><strong>Tahap terakhir dicapai:</strong> {lastReached}<span className="block mt-1"><strong>Hasil:</strong> {category === 'ditolak' ? 'Proses tidak dilanjutkan oleh perusahaan.' : category === 'penawaran tidak diambil' ? 'Penawaran diberikan oleh perusahaan, tetapi tidak diambil oleh pelamar.' : 'Penawaran diterima dan proses seleksi selesai.'}</span></>}</div>
    <ol className="mt-5 flex flex-wrap gap-2">{application.stages.map((stage, index) => <li key={`${application.id}-${stage.name}`} className={`rounded-lg border px-3 py-2 text-xs font-medium sm:text-sm ${stageClass[stage.state]}`} aria-label={`${stage.name}: ${stageLabel[stage.state]}`}>{index + 1}. {stage.name}<span className="ml-1 opacity-80">· {stageLabel[stage.state]}</span></li>)}</ol>
    <p className="mt-5 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600"><strong className="text-slate-900">Langkah berikutnya:</strong> {application.nextAction}</p>
  </article>;
}

export function DemoDashboard() {
  const [filters, setFilters] = useState<DemoFilters>(emptyFilters);
  const [showAll, setShowAll] = useState(false);
  const applications = filterApplications(demoApplications, filters);
  const summary = summarize(applications);
  const industryRows = breakdown(applications, 'industry', industries);
  const positionRows = breakdown(applications, 'jobPosition', positions);
  const max = Math.max(1, ...industryRows.map(row => row.total), ...positionRows.map(row => row.total));
  const insights = getInsights(applications);
  const hasFilters = Object.values(filters).some(Boolean);

  function changeFilter<K extends keyof DemoFilters>(key: K, value: DemoFilters[K]) {
    setFilters(previous => ({ ...previous, [key]: value }));
    setShowAll(false);
  }

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <a href="#demo-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Lewati navigasi</a>
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8 lg:px-10"><Link href="/" className="text-2xl font-extrabold tracking-tight text-indigo-600">LamarRapi</Link><nav aria-label="Navigasi demo" className="flex flex-wrap items-center gap-3 text-sm font-semibold"><a href="#ringkasan" className="rounded-lg px-2 py-2 text-slate-600 hover:text-indigo-700">Ringkasan</a><a href="#tahapan" className="rounded-lg px-2 py-2 text-slate-600 hover:text-indigo-700">Tahapan</a><Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-slate-700 hover:border-indigo-300"><ArrowLeft size={16} aria-hidden="true" />Landing Page</Link></nav></div></header>
    <main id="demo-content" className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 lg:px-10 lg:pt-7">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white sm:p-7 lg:py-6"><p className="inline-flex rounded-full bg-white/20 px-3 py-1.5 text-sm font-semibold">Demo Dashboard - Menggunakan Data Ilustrasi</p><h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Perjalanan Lamaranmu</h1><p className="mt-2 max-w-2xl text-base leading-7 text-indigo-50">Lihat contoh bagaimana progres, pola seleksi, dan langkah berikutnya dapat disajikan dalam satu tempat.</p><p className="mt-3 text-sm text-indigo-100">Simulasi ini tidak menyimpan atau membaca lamaran dan data pendaftar asli.</p></div>

      <section aria-label="Filter demo" className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Jelajahi data ilustrasi</h2><p className="mt-1 text-sm text-slate-600">Filter memengaruhi seluruh ringkasan, grafik, dan daftar di bawah.</p></div><button type="button" disabled={!hasFilters} onClick={() => { setFilters(emptyFilters); setShowAll(false); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"><RotateCcw size={16} aria-hidden="true" />Reset filter</button></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3"><label className="text-sm font-semibold">Industri<select value={filters.industry} onChange={event => changeFilter('industry', event.target.value as DemoFilters['industry'])} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-normal"><option value="">Semua industri</option>{industries.map(item => <option key={item} value={item}>{item}</option>)}</select></label><label className="text-sm font-semibold">Posisi<select value={filters.position} onChange={event => changeFilter('position', event.target.value as DemoFilters['position'])} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-normal"><option value="">Semua posisi</option>{positions.map(item => <option key={item} value={item}>{item}</option>)}</select></label><label className="text-sm font-semibold">Status Lamaran<select value={filters.status} onChange={event => changeFilter('status', event.target.value as DemoFilters['status'])} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-normal"><option value="">Semua status</option>{outcomeCategories.map(category => <option key={category.key} value={category.key}>{category.label}</option>)}</select></label></div>
      </section>

      {!applications.length ? <section role="status" className="mt-7 rounded-2xl border border-slate-200 bg-white p-10 text-center"><h2 className="text-xl font-bold">Belum ada data pada kombinasi ini</h2><p className="mt-3 text-slate-600">Coba ubah pilihan filter atau tampilkan semua data ilustrasi.</p><button type="button" onClick={() => setFilters(emptyFilters)} className="mt-5 min-h-11 rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700">Tampilkan semua</button></section> : <>
        <section id="ringkasan" className="mt-7"><div className="mb-4 flex items-center gap-2"><BriefcaseBusiness className="text-indigo-600" aria-hidden="true" /><h2 className="text-2xl font-bold">Ringkasan Progres</h2></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Metric label="Total lamaran" value={summary.total} helper="Jumlah pada filter saat ini" /><Metric label="Masih aktif" value={summary.active} helper="Proses yang belum berakhir" /><Metric label="Pernah interview" value={summary.interview} helper="Termasuk proses yang telah selesai" /><Metric label="Pernah offering" value={summary.offering} helper="Termasuk tawaran yang tidak diambil" /><Metric label="Tidak dilanjutkan" value={summary.unsuccessful} helper={`${summary.rejected} ditolak perusahaan · ${summary.declined} penawaran tidak diambil`} /></div>
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="font-bold">Status lamaran saat ini</h3><p className="mt-1 text-sm text-slate-600">{outcomeCategories.map(category => `${summary.outcomes[category.key]} ${category.label.toLowerCase()}`).join(' · ')}</p></div><span className="text-sm text-slate-500">{summary.total} lamaran</span></div><div className="mt-4 flex h-4 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${outcomeCategories.map(category => `${summary.outcomes[category.key]} ${category.label.toLowerCase()}`).join(', ')} dari ${summary.total} lamaran`}>{outcomeCategories.map(category => summary.outcomes[category.key] ? <span key={category.key} className={category.color} style={{ width: `${summary.outcomes[category.key] / summary.total * 100}%` }} /> : null)}</div><p className="mt-3 text-xs leading-5 text-slate-500">Keempat status saling eksklusif. Interview dan offering adalah capaian historis yang dapat tumpang tindih dengan status.</p></div>
        </section>

        <section className="mt-12" aria-labelledby="analysis-title"><div className="mb-5 flex items-center gap-2"><ChartNoAxesCombined className="text-indigo-600" aria-hidden="true" /><h2 id="analysis-title" className="text-2xl font-bold">Pola Hasil Lamaran</h2></div><div className="grid gap-5 lg:grid-cols-2"><Breakdown title="Berdasarkan industri" rows={industryRows} max={max} /><Breakdown title="Berdasarkan posisi" rows={positionRows} max={max} /></div></section>

        <section id="tahapan" className="mt-12"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-indigo-600">Alur yang berbeda di tiap perusahaan</p><h2 className="mt-2 text-2xl font-bold">Tahapan Seleksi</h2><p className="mt-2 text-sm text-slate-600">Selesai, sedang berjalan, berikutnya, dan tidak dicapai ditulis langsung pada tiap tahap.</p></div><span className="text-sm text-slate-500">{applications.length} lamaran sesuai filter</span></div><div className="space-y-4">{(showAll ? applications : applications.slice(0, 3)).map(application => <ApplicationCard key={application.id} application={application} />)}</div>{applications.length > 3 && <button type="button" onClick={() => setShowAll(value => !value)} className="mt-5 min-h-11 rounded-xl border border-indigo-300 bg-white px-5 font-semibold text-indigo-700 hover:bg-indigo-50">{showAll ? 'Tampilkan lebih sedikit' : `Tampilkan semua ${applications.length} lamaran`}</button>}</section>

        <section className="mt-12 grid gap-5 lg:grid-cols-[1.2fr_1fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Lightbulb className="text-indigo-600" aria-hidden="true" /><h2 className="text-xl font-bold">Kenali Pola Lamaranmu</h2></div><p className="mt-2 text-sm text-slate-600">Saran sederhana dari data yang sedang ditampilkan, bukan penilaian penyebab atau prediksi hasil.</p><ul className="mt-6 space-y-3">{insights.map(message => <li key={message} className="rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-slate-700">{message}</li>)}</ul></div><div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><CircleCheck className="text-indigo-600" aria-hidden="true" /><h2 className="text-xl font-bold">Persiapkan Langkah Berikutnya</h2></div><ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600"><li><strong className="block text-slate-900">Review CV</strong> Cocokkan pengalaman yang relevan dengan persyaratan posisi.</li><li><strong className="block text-slate-900">Persiapan interview</strong> Siapkan cerita singkat tentang proyek dan kontribusimu.</li><li><strong className="block text-slate-900">Tes online</strong> Cek petunjuk, perangkat, dan waktu pengerjaan.</li><li><strong className="block text-slate-900">Kelola jadwal</strong> Catat undangan resmi dan beri waktu untuk persiapan.</li></ul></div></section>
      </>}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-50 p-6"><div><p className="font-bold">Ingin membantu menguji konsep LamarRapi?</p><p className="mt-1 text-sm text-slate-600">Form minat tersedia di halaman publik.</p></div><Link href="/#daftar-minat" className="inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700">Daftar Minat</Link></div>
      <p className="mt-7 flex items-start gap-2 text-sm leading-6 text-slate-500"><CalendarDays size={17} className="mt-1 shrink-0" aria-hidden="true" />Seluruh perusahaan, tanggal, tahapan, dan rekomendasi di halaman ini bersifat ilustrasi. Filter hanya mengubah tampilan simulasi di browser; tidak ada data lamaran yang disimpan.</p>
    </main>
  </div>;
}
