import { getDeities, getFilterOptions } from '@/lib/parseDeities';
import ApocryphaClient from './ApocryphaClient';

export default function Home() {
  const deities = getDeities();
  const { franchises, genres } = getFilterOptions(deities);

  return <ApocryphaClient deities={deities} franchises={franchises} genres={genres} />;
}
