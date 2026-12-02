/** Seluruh data di file ini fiktif dan hanya dipakai pada pengalaman demo. */
export type Industry = 'Perbankan' | 'Teknologi' | 'Konsultasi' | 'FMCG';
export type Position = 'Product Manager' | 'Business Analyst' | 'Frontend Developer' | 'Management Trainee / ODP';
export type ApplicationStatus = 'aktif' | 'berhasil' | 'tidak berhasil';
export type Outcome = 'menunggu' | 'diterima' | 'ditolak' | 'tawaran tidak diambil';
export type StageState = 'selesai' | 'berjalan' | 'berikutnya' | 'tidak dicapai';
export type Stage = { name: string; kind: 'lainnya' | 'interview' | 'offering' | 'hasil'; state: StageState };
export type DemoApplication = {
  id: string;
  companyName: string;
  jobPosition: Position;
  industry: Industry;
  applicationDate: string;
  currentStage: string;
  status: ApplicationStatus;
  stages: Stage[];
  outcome: Outcome;
  nextAction: string;
};

type StageDefinition = Omit<Stage, 'state'>;
const mt: StageDefinition[] = [
  { name: 'Lamaran', kind: 'lainnya' }, { name: 'Tes online', kind: 'lainnya' },
  { name: 'Psikotes', kind: 'lainnya' }, { name: 'Interview', kind: 'interview' },
  { name: 'Tes kesehatan', kind: 'lainnya' }, { name: 'Offering', kind: 'offering' },
  { name: 'Hasil akhir', kind: 'hasil' },
];
const ba: StageDefinition[] = [
  { name: 'Lamaran', kind: 'lainnya' }, { name: 'Seleksi CV', kind: 'lainnya' },
  { name: 'HR interview', kind: 'interview' }, { name: 'User interview', kind: 'interview' },
  { name: 'Studi kasus', kind: 'lainnya' }, { name: 'Offering', kind: 'offering' },
  { name: 'Hasil akhir', kind: 'hasil' },
];
const product: StageDefinition[] = [
  { name: 'Lamaran', kind: 'lainnya' }, { name: 'Seleksi CV', kind: 'lainnya' },
  { name: 'HR interview', kind: 'interview' }, { name: 'User interview', kind: 'interview' },
  { name: 'Studi kasus', kind: 'lainnya' }, { name: 'Offering', kind: 'offering' },
  { name: 'Hasil akhir', kind: 'hasil' },
];
const frontend: StageDefinition[] = [
  { name: 'Lamaran', kind: 'lainnya' }, { name: 'Seleksi CV', kind: 'lainnya' },
  { name: 'HR interview', kind: 'interview' }, { name: 'Tes teknis', kind: 'lainnya' },
  { name: 'User interview', kind: 'interview' }, { name: 'Offering', kind: 'offering' },
  { name: 'Hasil akhir', kind: 'hasil' },
];

function active(definitions: StageDefinition[], current: number): Stage[] {
  return definitions.map((stage, index) => ({ ...stage, state: index < current ? 'selesai' : index === current ? 'berjalan' : 'berikutnya' }));
}
function finished(definitions: StageDefinition[], lastReached: number): Stage[] {
  return definitions.map((stage, index) => ({ ...stage, state: index <= lastReached || index === definitions.length - 1 ? 'selesai' : 'tidak dicapai' }));
}
function entry(data: Omit<DemoApplication, 'stages' | 'currentStage'> & { flow: StageDefinition[]; currentIndex?: number; lastReached?: number }): DemoApplication {
  const { flow, currentIndex, lastReached, ...rest } = data;
  const stages = rest.status === 'aktif' ? active(flow, currentIndex!) : finished(flow, lastReached!);
  return { ...rest, stages, currentStage: rest.status === 'aktif' ? flow[currentIndex!].name : 'Hasil akhir' };
}

export const demoApplications: DemoApplication[] = [
  entry({ id: 'LR-01', companyName: 'PT Bank Arunika', jobPosition: 'Management Trainee / ODP', industry: 'Perbankan', applicationDate: '2026-11-04', status: 'aktif', outcome: 'menunggu', flow: mt, currentIndex: 2, nextAction: 'Pelajari petunjuk psikotes dan siapkan perangkat.' }),
  entry({ id: 'LR-02', companyName: 'PT Nusa Konsultasi', jobPosition: 'Business Analyst', industry: 'Konsultasi', applicationDate: '2026-10-22', status: 'aktif', outcome: 'menunggu', flow: ba, currentIndex: 3, nextAction: 'Siapkan contoh analisis untuk user interview.' }),
  entry({ id: 'LR-03', companyName: 'PT Bank Cakrawala', jobPosition: 'Management Trainee / ODP', industry: 'Perbankan', applicationDate: '2026-10-14', status: 'aktif', outcome: 'menunggu', flow: mt, currentIndex: 3, nextAction: 'Latih jawaban interview berdasarkan pengalamanmu.' }),
  entry({ id: 'LR-04', companyName: 'PT Bank Sagara', jobPosition: 'Product Manager', industry: 'Perbankan', applicationDate: '2026-09-27', status: 'tidak berhasil', outcome: 'ditolak', flow: product, lastReached: 1, nextAction: 'Tinjau kecocokan CV dengan persyaratan posisi.' }),
  entry({ id: 'LR-05', companyName: 'PT Bank Sinar', jobPosition: 'Business Analyst', industry: 'Perbankan', applicationDate: '2026-08-19', status: 'berhasil', outcome: 'diterima', flow: ba, lastReached: 5, nextAction: 'Proses seleksi selesai; tawaran diterima.' }),
  entry({ id: 'LR-06', companyName: 'PT Atlas Teknologi', jobPosition: 'Frontend Developer', industry: 'Teknologi', applicationDate: '2026-11-11', status: 'aktif', outcome: 'menunggu', flow: frontend, currentIndex: 3, nextAction: 'Latihan soal teknis dan cek kebutuhan tes.' }),
  entry({ id: 'LR-07', companyName: 'PT Piksel Karya', jobPosition: 'Product Manager', industry: 'Teknologi', applicationDate: '2026-11-18', status: 'aktif', outcome: 'menunggu', flow: product, currentIndex: 1, nextAction: 'Pantau undangan seleksi melalui kanal resmi.' }),
  entry({ id: 'LR-08', companyName: 'PT Orbit Digital', jobPosition: 'Product Manager', industry: 'Teknologi', applicationDate: '2026-09-08', status: 'tidak berhasil', outcome: 'ditolak', flow: product, lastReached: 3, nextAction: 'Catat pembelajaran dari sesi interview.' }),
  entry({ id: 'LR-09', companyName: 'PT Lentera Tech', jobPosition: 'Frontend Developer', industry: 'Teknologi', applicationDate: '2026-08-05', status: 'tidak berhasil', outcome: 'tawaran tidak diambil', flow: frontend, lastReached: 5, nextAction: 'Proses selesai; tawaran tidak diambil.' }),
  entry({ id: 'LR-10', companyName: 'PT Prisma Konsultan', jobPosition: 'Business Analyst', industry: 'Konsultasi', applicationDate: '2026-10-30', status: 'aktif', outcome: 'menunggu', flow: ba, currentIndex: 4, nextAction: 'Susun pendekatan untuk studi kasus.' }),
  entry({ id: 'LR-11', companyName: 'PT Prima Konsumen', jobPosition: 'Product Manager', industry: 'FMCG', applicationDate: '2026-11-21', status: 'aktif', outcome: 'menunggu', flow: product, currentIndex: 1, nextAction: 'Periksa kembali deskripsi pekerjaan.' }),
  entry({ id: 'LR-12', companyName: 'PT Nusantara Pangan', jobPosition: 'Product Manager', industry: 'FMCG', applicationDate: '2026-11-29', status: 'aktif', outcome: 'menunggu', flow: product, currentIndex: 0, nextAction: 'Simpan detail lowongan untuk persiapan berikutnya.' }),
];
