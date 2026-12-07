import { DollarSign, ShoppingBag, Package, AlertTriangle } from 'lucide-react';

export default function KpiCards({ snapshot }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const cards = [
    {
      label: 'Toplam Gelir',
      value: formatCurrency(snapshot.totalRevenue),
      sub: 'Anlık veritabanı toplamı',
      icon: DollarSign,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.14)',
    },
    {
      label: 'Toplam Satış Adedi',
      value: (snapshot.totalSold || 0).toLocaleString('tr-TR'),
      sub: `${snapshot.recentSales?.length || 0} son işlem kaydı`,
      icon: ShoppingBag,
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.14)',
    },
    {
      label: 'Toplam Stok Miktarı',
      value: (snapshot.totalStock || 0).toLocaleString('tr-TR'),
      sub: `${snapshot.products?.length || 0} aktif ürün`,
      icon: Package,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.14)',
    },
    {
      label: 'Kritik Stok Uyarıları',
      value: snapshot.lowStockCount || 0,
      sub: 'Minimum eşik altındaki ürünler',
      icon: AlertTriangle,
      color: snapshot.lowStockCount > 0 ? '#f43f5e' : '#10b981',
      bg: snapshot.lowStockCount > 0 ? 'rgba(244, 63, 94, 0.14)' : 'rgba(16, 185, 129, 0.14)',
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div className="card kpi-card" key={c.label}>
            <div>
              <div className="kpi-label">{c.label}</div>
              <div className="kpi-value">{c.value}</div>
              <div className="kpi-sub">{c.sub}</div>
            </div>
            <div className="kpi-icon" style={{ background: c.bg, color: c.color }}>
              <Icon size={22} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
