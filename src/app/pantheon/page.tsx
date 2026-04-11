import { getDeities } from '@/lib/parseDeities';
import PantheonBuilder from '@/components/PantheonBuilder';

export const metadata = {
  title: 'The Council of Twelve — The Apocrypha',
  description: 'Fill twelve divine roles from the archive. Your choices will be read back to you.',
};

export default function PantheonPage() {
  const allDeities = getDeities();
  return <PantheonBuilder allDeities={allDeities} />;
}
