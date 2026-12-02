import { describe, expect, it } from 'vitest';
import { demoApplications } from '../lib/demo-data';
import { breakdown, emptyFilters, filterApplications, getInsights, industries, outcomeCategory, outcomeCategories, positions, reached, summarize } from '../lib/demo-analytics';

describe('dashboard data ilustrasi', () => {
  it('menghitung KPI dan breakdown dari satu dataset', () => {
    const all = summarize(demoApplications);
    expect(all).toMatchObject({ total: 12, active: 8, interview: 7, offering: 2, unsuccessful: 3, successful: 1, rejected: 2, declined: 1 });
    expect(all.active + all.successful + all.unsuccessful).toBe(all.total);
    expect(Object.values(all.outcomes).reduce((sum, count) => sum + count, 0)).toBe(all.total);
    for (const field of ['industry', 'jobPosition'] as const) {
      const rows = breakdown(demoApplications, field, field === 'industry' ? industries : positions);
      for (const key of ['total', 'active', 'interview', 'offering', 'unsuccessful', 'successful', 'rejected', 'declined'] as const) {
        expect(rows.reduce((sum, row) => sum + row[key], 0)).toBe(all[key]);
      }
      for (const row of rows) expect(outcomeCategories.reduce((sum, category) => sum + row.outcomes[category.key], 0)).toBe(row.total);
    }
  });

  it('menjaga tahapan dan hasil akhir setiap lamaran konsisten', () => {
    expect(new Set(demoApplications.map(item => item.id)).size).toBe(demoApplications.length);
    for (const item of demoApplications) {
      expect(item.stages.at(-1)?.name).toBe('Hasil akhir');
      const current = item.stages.filter(stage => stage.state === 'berjalan');
      if (item.status === 'aktif') {
        expect(item.outcome).toBe('menunggu');
        expect(current).toHaveLength(1);
        expect(current[0].name).toBe(item.currentStage);
        expect(item.stages.at(-1)?.state).toBe('berikutnya');
      } else {
        expect(current).toHaveLength(0);
        expect(item.stages.at(-1)?.state).toBe('selesai');
        expect(item.outcome === 'diterima').toBe(item.status === 'berhasil');
      }
      if (item.outcome === 'tawaran tidak diambil' || item.outcome === 'diterima') expect(reached(item, 'offering')).toBe(true);
      expect(outcomeCategory(item)).toBe(item.outcome === 'tawaran tidak diambil' ? 'penawaran tidak diambil' : item.outcome === 'ditolak' ? 'ditolak' : item.status);
      if (reached(item, 'offering')) expect(reached(item, 'interview')).toBe(true);
      const firstNotReached = item.stages.findIndex(stage => stage.state === 'tidak dicapai');
      if (firstNotReached !== -1) expect(item.stages.slice(firstNotReached, -1).every(stage => stage.state === 'tidak dicapai')).toBe(true);
    }
  });

  it('filter industri, posisi, dan status mengubah KPI dan dapat menghasilkan empty state', () => {
    const banking = filterApplications(demoApplications, { ...emptyFilters, industry: 'Perbankan' });
    expect(summarize(banking)).toMatchObject({ total: 4, active: 2, interview: 2, offering: 1 });
    const product = filterApplications(demoApplications, { ...emptyFilters, position: 'Product Manager' });
    expect(summarize(product)).toMatchObject({ total: 5, interview: 1 });
    const combined = filterApplications(demoApplications, { industry: 'Teknologi', position: 'Product Manager', status: 'ditolak' });
    expect(combined.map(item => item.id)).toEqual(['LR-08']);
    expect(filterApplications(demoApplications, { industry: 'FMCG', position: 'Frontend Developer', status: '' })).toHaveLength(0);
    expect(filterApplications(demoApplications, emptyFilters)).toHaveLength(12);
    expect(summarize(filterApplications(demoApplications, { ...emptyFilters, status: 'ditolak' }))).toMatchObject({ total: 2, rejected: 2, declined: 0 });
    expect(summarize(filterApplications(demoApplications, { ...emptyFilters, status: 'penawaran tidak diambil' }))).toMatchObject({ total: 1, rejected: 0, declined: 1, offering: 1 });
  });

  it('insight mengikuti data yang sedang difilter tanpa mengklaim sebab kegagalan', () => {
    expect(getInsights(demoApplications)[0]).toContain('4 dari 5 lamaran Product Manager belum mencapai interview');
    expect(getInsights(filterApplications(demoApplications, { ...emptyFilters, industry: 'FMCG' })).some(text => text.includes('Perbankan'))).toBe(false);
    expect(getInsights([])).toEqual([]);
  });
});
