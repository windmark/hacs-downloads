import type { ReactNode } from 'react';
import { formatDate, formatGrowthPercentage, formatSignedNumber } from './format';
import type { GrowthDelta, MetricGrowth } from './growth';

function GrowthCell({ label, delta, historyStatus }: { label: string; delta: GrowthDelta | null; historyStatus: 'loading' | 'ready' | 'error' }) {
  const direction = delta ? (delta.absolute > 0 ? 'up' : delta.absolute < 0 ? 'down' : 'flat') : 'pending';
  return (
    <div className={`growth-cell direction-${direction}`}>
      <span>{label}</span>
      <strong>{delta ? formatSignedNumber(delta.absolute) : '—'}</strong>
      <small>{delta ? formatGrowthPercentage(delta.percentage) : historyStatus === 'loading' ? 'Loading history' : historyStatus === 'error' ? 'History unavailable' : 'Collecting history'}</small>
    </div>
  );
}

export function StatCard({ label, value, note, icon, growth, historyStatus, loading = false }: { label: string; value: string; note: ReactNode; icon: ReactNode; growth?: MetricGrowth; historyStatus: 'loading' | 'ready' | 'error'; loading?: boolean }) {
  return (
    <article className={`stat-card${loading ? ' is-loading' : ''}`} aria-busy={loading}>
      <div className="stat-topline">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">{icon}</span>
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
      {!loading && growth && <div className="growth-deltas" title={growth.capturedAt ? `Growth snapshot captured ${formatDate(growth.capturedAt)}` : 'Growth history is being collected'}>
        <GrowthCell label={`${growth.day?.hours ?? 24} hours`} delta={growth.day} historyStatus={historyStatus} />
        <GrowthCell label="7 days" delta={growth.week} historyStatus={historyStatus} />
      </div>}
    </article>
  );
}
