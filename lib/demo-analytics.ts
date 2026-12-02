import { demoApplications, type DemoApplication, type Industry, type Position } from './demo-data';

export type OutcomeCategory = 'aktif' | 'berhasil' | 'ditolak' | 'penawaran tidak diambil';
export const outcomeCategories: { key: OutcomeCategory; label: string; color: string }[] = [
  { key: 'aktif', label: 'Aktif', color: 'bg-indigo-500' },
  { key: 'berhasil', label: 'Berhasil', color: 'bg-emerald-500' },
  { key: 'ditolak', label: 'Ditolak', color: 'bg-rose-500' },
  { key: 'penawaran tidak diambil', label: 'Penawaran tidak diambil', color: 'bg-amber-500' },
];

export function outcomeCategory(application: DemoApplication): OutcomeCategory {
  if (application.status === 'aktif') return 'aktif';
  if (application.status === 'berhasil') return 'berhasil';
  if (application.outcome === 'tawaran tidak diambil') return 'penawaran tidak diambil';
  if (application.outcome === 'ditolak') return 'ditolak';
  throw new Error(`Outcome lamaran ${application.id} tidak sesuai dengan statusnya`);
}

export type DemoFilters = { industry: Industry | ''; position: Position | ''; status: OutcomeCategory | '' };
export const emptyFilters: DemoFilters = { industry: '', position: '', status: '' };

export function filterApplications(applications: DemoApplication[], filters: DemoFilters): DemoApplication[] {
  return applications.filter(application => (!filters.industry || application.industry === filters.industry) && (!filters.position || application.jobPosition === filters.position) && (!filters.status || outcomeCategory(application) === filters.status));
}

export function reached(application: DemoApplication, kind: 'interview' | 'offering'): boolean {
  return application.stages.some(stage => stage.kind === kind && (stage.state === 'selesai' || stage.state === 'berjalan'));
}

export function summarize(applications: DemoApplication[]) {
  const outcomes = Object.fromEntries(outcomeCategories.map(category => [category.key, 0])) as Record<OutcomeCategory, number>;
  for (const application of applications) outcomes[outcomeCategory(application)] += 1;
  return {
    total: applications.length,
    active: outcomes.aktif,
    interview: applications.filter(application => reached(application, 'interview')).length,
    offering: applications.filter(application => reached(application, 'offering')).length,
    unsuccessful: outcomes.ditolak + outcomes['penawaran tidak diambil'],
    successful: outcomes.berhasil,
    rejected: outcomes.ditolak,
    declined: outcomes['penawaran tidak diambil'],
    outcomes,
  };
}

export function breakdown<T extends Industry | Position>(applications: DemoApplication[], field: 'industry' | 'jobPosition', categories: readonly T[]) {
  return categories.map(name => {
    const items = applications.filter(application => application[field] === name);
    return { name, ...summarize(items) };
  }).filter(row => row.total > 0);
}

export const industries: Industry[] = [...new Set(demoApplications.map(application => application.industry))];
export const positions: Position[] = [...new Set(demoApplications.map(application => application.jobPosition))];

export function getInsights(applications: DemoApplication[]): string[] {
  if (!applications.length) return [];
  const messages: string[] = [];
  const product = applications.filter(application => application.jobPosition === 'Product Manager');
  const noInterview = product.filter(application => !reached(application, 'interview')).length;
  if (product.length >= 2 && noInterview >= 2) messages.push(`${noInterview} dari ${product.length} lamaran Product Manager belum mencapai interview. Kamu bisa mempertimbangkan untuk meninjau kesesuaian CV dengan posisi yang dituju.`);
  const bankingInterviews = applications.filter(application => application.industry === 'Perbankan' && reached(application, 'interview')).length;
  if (bankingInterviews > 0) messages.push(`${bankingInterviews} lamaran di Perbankan pernah mencapai interview. Catat pengalaman seleksi sebelumnya untuk membantu persiapan sesi berikutnya.`);
  const active = applications.filter(application => application.status === 'aktif').length;
  if (active > 0) messages.push(`${active} proses masih aktif. Pilih persiapan yang paling dekat dengan tahapan saat ini dan cek jadwal melalui kanal resmi perusahaan.`);
  if (messages.length < 2) messages.push('Hasil setiap proses dapat berbeda. Tinjau posisi yang relevan dengan pengalaman dan minatmu tanpa menyimpulkan penyebab dari data ini saja.');
  return messages.slice(0, 3);
}
