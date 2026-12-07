import { Activity } from 'lucide-react';

export default function ActivityFeed({ events }) {
  const badgeClass = (type) => {
    if (type === 'SALE') return 'badge badge-ok';
    if (type === 'RESTOCK') return 'badge badge-warn';
    if (type === 'UPDATE') return 'badge badge-ok';
    return 'badge badge-warn';
  };

  return (
    <div className="card">
      <div className="chart-card-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={18} color="#06b6d4" /> Canlı SignalR Akışı
        </h2>
        <span>Son {events.length} olay</span>
      </div>
      <div className="feed-list">
        {events.length === 0 ? (
          <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Henüz canlı olay yok. Satış simüle edin veya MSSQL tablosunu güncelleyin.
          </div>
        ) : (
          events.map((ev, idx) => (
            <div className="feed-item" key={`${ev.id}-${idx}`}>
              <div className="feed-item-top">
                <span className={badgeClass(ev.type)}>{ev.type}</span>
                <span className="feed-time">
                  {new Date(ev.timestamp).toLocaleTimeString('tr-TR')}
                </span>
              </div>
              <div>{ev.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
