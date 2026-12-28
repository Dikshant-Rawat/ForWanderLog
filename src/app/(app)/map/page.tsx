import MapExplorer from '@/components/map/MapExplorer';
import { PageFrame, PageIntro } from '@/components/site';

export const metadata = { title: 'Explore the map · ForWanderlog' };

export default function MapPage() {
  return (
    <PageFrame active="/map">
      <main id="main-content" className="mx-auto max-w-[1324px] px-4 py-9 sm:px-8 sm:py-12">
        <PageIntro
          label="The local atlas"
          heading="Explore the map"
          text="Find cafés, food, sights, and open spaces. Start with our Delhi guide or look up places near you."
        />
        <MapExplorer />
      </main>
    </PageFrame>
  );
}