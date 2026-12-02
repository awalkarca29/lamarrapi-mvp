import type { Metadata } from 'next';
import { DemoDashboard } from '@/components/demo/dashboard';

export const metadata: Metadata = {
  title: 'Demo Dashboard | LamarRapi',
  description: 'Simulasi dashboard LamarRapi dengan data lamaran ilustratif, filter, tahapan seleksi, insight, dan tips persiapan.',
};

export default function DemoPage() { return <DemoDashboard />; }
