import { ThumbsUp, ThumbsDown, ChevronDown, MoreVertical, RefreshCw, Info } from 'lucide-react';
import { AUTOMATION_DETAIL, ACTIVITY_FEED, type ActivityItem as FeedActivityItem } from '@/data/automations';
import { ActivityTimeline, type TimelineActivity, type TimelineIconType } from '@/components/shared/ActivityTimeline';

function inferTimelineIcon(item: FeedActivityItem): { icon: TimelineIconType; color: string } {
  const b = item.boldText.toLowerCase();
  const d = item.description.toLowerCase();
  if (b.includes('note')) return { icon: 'note', color: '#ff5d2d' };
  if (b.includes('users') || d.includes('record updated')) return { icon: 'users', color: '#107cad' };
  if (d.includes('recall') || b.includes('recalled')) return { icon: 'recall', color: '#084968' };
  if (d.includes('approv') || b.includes('approv')) return { icon: 'approve', color: '#3ba755' };
  return { icon: 'task', color: '#3ba755' };
}

function mapActivityFeedToTimeline(items: FeedActivityItem[]): TimelineActivity[] {
  return items.slice(0, 5).map((item) => {
    const { icon, color } = inferTimelineIcon(item);
    const isNote = item.boldText.toLowerCase().includes('note');

    if (isNote) {
      return {
        id: item.id,
        icon,
        color,
        text: `${item.boldText} `,
        meta: item.description ? `${item.description} • ` : '',
        byLink: item.byUser,
      };
    }

    return {
      id: item.id,
      icon,
      color,
      bold: item.boldText,
      text: item.description ? ` ${item.description} ` : undefined,
      meta: [
        item.time,
        item.byUser ? `By ${item.byUser}` : 'By System',
      ].filter(Boolean).join(' • '),
    };
  });
}

export function SummaryPanel() {
  const d = AUTOMATION_DETAIL;
  const successRate = d.healthSuccessRate;
  const errorRate   = 100 - successRate;
  const timelineItems = mapActivityFeedToTimeline(ACTIVITY_FEED);

  return (
    <div className="summary-panel">

      {/* AI Summary card */}
      <div className="summary-card summary-card--elevated">
        <div className="summary-card__header">
          <span className="summary-card__title summary-card__title--figma">Summary</span>
          <button type="button" className="summary-card__menu" aria-label="More options">
            <MoreVertical size={16} strokeWidth={1.8} />
          </button>
        </div>
        <div className="summary-card__body">
          {/* AI generated badge */}
          <div className="summary-ai-badge">
            <span className="summary-ai-badge__icon" aria-hidden="true">✦</span>
            This content is AI generated
            <button type="button" className="summary-ai-badge__info" aria-label="More info">
              <Info size={12} strokeWidth={2} />
            </button>
          </div>

          {/* Timestamp */}
          <div className="summary-timestamp">
            Today at 9:00 AM
            <button type="button" aria-label="Refresh summary" className="summary-refresh-btn">
              <RefreshCw size={12} strokeWidth={2} />
            </button>
          </div>

          {/* Summary text */}
          <p className="summary-text">{d.aiSummary}</p>

          {/* Sources row */}
          <div className="summary-sources">
            <button type="button" className="summary-sources__btn">
              <ChevronDown size={13} strokeWidth={2} />
              Sources (3)
            </button>
            <div className="summary-feedback">
              <button type="button" aria-label="Thumbs up" className="summary-feedback__btn">
                <ThumbsUp size={14} strokeWidth={1.8} />
              </button>
              <button type="button" aria-label="Thumbs down" className="summary-feedback__btn">
                <ThumbsDown size={14} strokeWidth={1.8} />
              </button>
              <button type="button" aria-label="Collapse" className="summary-feedback__btn">
                <ChevronDown size={14} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Automation Health card */}
      <div className="summary-card summary-card--elevated">
        <div className="summary-card__header">
          <span className="summary-card__title summary-card__title--figma">Automation Health</span>
        </div>
        <div className="summary-card__body">
          <div className="health-metrics">
            <div className="health-metric">
              <div className="health-metric__label">Completed</div>
              <div className="health-metric__value">{d.healthCompleted}</div>
            </div>
            <div className="health-metric">
              <div className="health-metric__label">Failed</div>
              <div className="health-metric__value">{d.healthFailed}</div>
            </div>
            <div className="health-metric">
              <div className="health-metric__label">Avg Run Time</div>
              <div className="health-metric__value">{d.healthAvgRunTime}</div>
            </div>
          </div>

          {/* Health bar */}
          <div className="health-bar" role="progressbar"
            aria-label={`Success rate: ${successRate}%`}
            aria-valuenow={successRate} aria-valuemin={0} aria-valuemax={100}>
            <div className="health-bar__success" style={{ width: `${successRate}%` }} />
            <div className="health-bar__error"   style={{ width: `${errorRate}%`   }} />
          </div>

          <div className="health-legend">
            <span className="health-legend__item">
              <span className="health-legend__dot health-legend__dot--success" />
              Success Rate
            </span>
            <span className="health-legend__item">
              <span className="health-legend__dot health-legend__dot--error" />
              Error Rate
            </span>
          </div>
        </div>
      </div>

      {/* Recent Activity — same Activity Timeline as landing */}
      <div className="summary-card summary-card--elevated summary-card--activity">
        <div className="summary-card__header">
          <span className="summary-card__title summary-card__title--figma">Recent Activity</span>
        </div>
        <div className="summary-card__body summary-card__body--activity">
          <ActivityTimeline
            hideTitle
            items={timelineItems}
            listClassName="summary-activity-timeline"
          />
        </div>
      </div>

    </div>
  );
}
