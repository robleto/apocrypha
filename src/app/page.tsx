import { getDeities, getFilterOptions } from '@/lib/parseDeities';
import ApocryphaClient from './ApocryphaClient';

export default function Home() {
  const deities = getDeities();
  const { franchises, genres } = getFilterOptions(deities);

  // Featured pool: verified, older entries first — culturally established deities
  const featuredPool = deities
    .filter(d => d.confidence === 'Verified' && d.yearIntroduced && parseInt(d.yearIntroduced) < 2010)
    .sort((a, b) => parseInt(a.yearIntroduced) - parseInt(b.yearIntroduced));

  return <ApocryphaClient deities={deities} franchises={franchises} genres={genres} featuredPool={featuredPool} />;
}
