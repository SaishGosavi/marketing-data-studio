import { DetailsHeader } from './DetailsHeader';
import { DetailsTabs } from './DetailsTabs';
import { SummaryPanel } from './SummaryPanel';

export function DetailsPage() {
  return (
    <div className="details-page">
      <DetailsHeader />

      <div className="details-body">
        {/* Main content */}
        <div className="details-main">
          <DetailsTabs />
        </div>

        {/* Right sidebar */}
        <div className="details-sidebar">
          <SummaryPanel />
        </div>
      </div>
    </div>
  );
}
