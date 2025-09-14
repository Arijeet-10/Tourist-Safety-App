import {DashboardHeader} from '@/components/dashboard-header';
import {Itinerary} from '@/components/itinerary';
import {MapView} from '@/components/map-view';
import SafetyScore from '@/components/safety-score';
import {SOSButton} from '@/components/sos-button';

export default function Home() {
  return (
    // Main container with a mobile app-like background
    <div className="flex h-screen w-full flex-col font-sans bg-gray-50 dark:bg-black">
      <DashboardHeader />
      
      {/* Scrollable main content area */}
      <main className="flex-1 flex-col gap-6 p-4 sm:p-6 overflow-y-auto">
        <div className="grid grid-cols-1 items-start gap-6">
            <MapView />
            <SafetyScore />
            <Itinerary />
        </div>
      </main>

      <SOSButton />
    </div>
  );
}
