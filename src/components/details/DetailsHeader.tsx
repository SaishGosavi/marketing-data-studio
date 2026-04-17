import { useNavigationStore } from '@/state/navigationStore';
import { AUTOMATION_DETAIL } from '@/data/automations';
import { LIcon } from '@/components/shared/LIcon';

export function DetailsHeader() {
  const navigate = useNavigationStore((s) => s.navigate);
  const d = AUTOMATION_DETAIL;

  return (
    <div className="details-header">
      <div className="dh-bar">

        {/* ── Left: icon + title ─────────────────────────────────── */}
        <div className="dh-title-group">
          <span className="dh-icon-circle" aria-hidden="true">
            <LIcon sprite="standard" name="process" size={20} className="dh-icon-circle__svg" />
          </span>
          <div className="dh-title-text">
            <span className="dh-record-type">Automation</span>
            <h1 className="dh-record-name" title={d.name}>{d.name}</h1>
          </div>
        </div>

        {/* ── Right: grouped pill buttons ───────────────────── */}
        <div className="dh-actions">
          <div className="dh-btn-group">
            <button
              type="button"
              className="dh-btn dh-btn--left"
              onClick={() => navigate('builder')}
            >
              Open in Builder
            </button>
            <button
              type="button"
              className="dh-btn dh-btn--right"
              onClick={() => navigate('run')}
            >
              Run Now
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
