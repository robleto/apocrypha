import { getDeities } from '@/lib/parseDeities';
import PantheonReading from '@/components/PantheonReading';

export const metadata = {
  title: 'My Pantheon — The Apocrypha',
  description: 'Your assembled gods. What they say about you.',
};

export default function PantheonPage() {
  const allDeities = getDeities();
  return <PantheonReading allDeities={allDeities} />;
}
