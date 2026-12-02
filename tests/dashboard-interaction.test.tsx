// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { DemoDashboard } from '../components/demo/dashboard';

afterEach(cleanup);

describe('interaksi dashboard ilustrasi', () => {
  it('memfilter ringkasan dan daftar, lalu mengembalikan seluruh data', () => {
    render(<DemoDashboard />);
    expect(screen.getByText('12 lamaran sesuai filter')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Industri'), { target: { value: 'Perbankan' } });
    expect(screen.getByText('4 lamaran sesuai filter')).toBeTruthy();
    const bankingBar = within(screen.getByRole('region', { name: 'Berdasarkan industri' })).getByRole('img', { name: /Perbankan: 4 lamaran, 2 aktif, 1 berhasil, 1 ditolak, 0 penawaran tidak diambil; 2 pernah interview, 1 pernah offering/ });
    expect([...bankingBar.querySelectorAll('span[style]')].map(segment => (segment as HTMLElement).style.width)).toEqual(['50%', '25%', '25%']);

    fireEvent.click(screen.getByRole('button', { name: 'Reset filter' }));
    expect(screen.getByText('12 lamaran sesuai filter')).toBeTruthy();
  });

  it('menampilkan kondisi kosong dan tindakan untuk memulihkan filter', () => {
    render(<DemoDashboard />);
    fireEvent.change(screen.getByLabelText('Industri'), { target: { value: 'FMCG' } });
    fireEvent.change(screen.getByLabelText('Posisi'), { target: { value: 'Frontend Developer' } });
    expect(screen.getByRole('status')).toHaveProperty('textContent', expect.stringContaining('Belum ada data pada kombinasi ini'));
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan semua' }));
    expect(screen.getByText('12 lamaran sesuai filter')).toBeTruthy();
  });

  it('menampilkan seluruh kartu saat diminta dan memperbarui daftar saat status berubah', () => {
    render(<DemoDashboard />);
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan semua 12 lamaran' }));
    expect(screen.getAllByRole('article')).toHaveLength(12);
    fireEvent.change(screen.getByLabelText('Status Lamaran'), { target: { value: 'ditolak' } });
    expect(screen.getByText('2 lamaran sesuai filter')).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(within(screen.getByRole('region', { name: 'Berdasarkan posisi' })).getByRole('img', { name: /Product Manager: 2 lamaran, 0 aktif, 0 berhasil, 2 ditolak, 0 penawaran tidak diambil/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Status Lamaran'), { target: { value: 'penawaran tidak diambil' } });
    expect(screen.getByText('1 lamaran sesuai filter')).toBeTruthy();
    expect(screen.getByText('PT Lentera Tech')).toBeTruthy();
    expect(screen.getByText('Penawaran diberikan oleh perusahaan, tetapi tidak diambil oleh pelamar.')).toBeTruthy();
  });

  it('kombinasi industri, posisi, dan status menyelaraskan grafik, KPI, dan insight', () => {
    render(<DemoDashboard />);
    fireEvent.change(screen.getByLabelText('Industri'), { target: { value: 'Perbankan' } });
    fireEvent.change(screen.getByLabelText('Posisi'), { target: { value: 'Management Trainee / ODP' } });
    fireEvent.change(screen.getByLabelText('Status Lamaran'), { target: { value: 'aktif' } });
    expect(screen.getByText('2 lamaran sesuai filter')).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Berdasarkan industri' })).getByRole('img', { name: /Perbankan: 2 lamaran, 2 aktif/ })).toBeTruthy();
    expect(screen.getByText(/2 proses masih aktif/)).toBeTruthy();
  });
});
