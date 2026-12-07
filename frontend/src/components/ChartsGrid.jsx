import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#06b6d4', '#10b981', '#6366f1', '#f59e0b', '#f43f5e', '#8b5cf6'];

const tooltipStyle = {
  backgroundColor: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: '8px',
  color: '#f8fafc',
  fontSize: '12px',
};

export default function ChartsGrid({ snapshot }) {
  const products = snapshot.products || [];
  const recentSales = [...(snapshot.recentSales || [])].reverse();

  // 1. Anlık Satış Trendi (Son işlemler kronolojik)
  const salesTrendData = recentSales.map((sale) => ({
    time: new Date(sale.soldAt).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    tutar: sale.totalAmount,
    adet: sale.quantity,
    urun: sale.productName,
  }));

  // 2. Ürün Bazlı Satış & Stok Verisi
  const productBarData = products.map((p) => ({
    name: p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name,
    satis: p.soldQuantity,
    stok: p.stockQuantity,
    minStok: p.minStockLevel,
  }));

  // 3. Kategori Dağılımı
  const categoryMap = {};
  for (const p of products) {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = { name: p.category, value: 0, stock: 0 };
    }
    categoryMap[p.category].value += p.soldQuantity;
    categoryMap[p.category].stock += p.stockQuantity;
  }
  const categoryData = Object.values(categoryMap);

  return (
    <div className="charts-grid">
      {/* 1. Satış Trendi Area Chart */}
      <div className="card">
        <div className="chart-card-header">
          <h2>Anlık Satış & Gelir Trendi</h2>
          <span>Son {salesTrendData.length} işlem</span>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <AreaChart data={salesTrendData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value, name) =>
                  name === 'tutar'
                    ? [`₺${Number(value).toLocaleString('tr-TR')}`, 'Tutar']
                    : [`${value} adet`, 'Adet']
                }
              />
              <Area
                type="monotone"
                dataKey="tutar"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#revenueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Ürün Bazlı Satış Miktarları */}
      <div className="card">
        <div className="chart-card-header">
          <h2>Ürün Bazlı Satış Miktarları</h2>
          <span>Toplam satılan adet</span>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={productBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} angle={-12} textAnchor="end" height={50} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="satis" name="Satış Adedi" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Stok Miktarları vs Kritik Eşik */}
      <div className="card">
        <div className="chart-card-header">
          <h2>Stok Miktarları ve Kritik Eşik</h2>
          <span>Mevcut stok vs minimum seviye</span>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={productBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} angle={-12} textAnchor="end" height={50} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="stok" name="Mevcut Stok" fill="#6366f1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="minStok" name="Kritik Eşik" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Kategori Bazlı Satış Dağılımı */}
      <div className="card">
        <div className="chart-card-header">
          <h2>Kategori Bazlı Satış Dağılımı</h2>
          <span>Adet bazında pay</span>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={96}
                paddingAngle={4}
                dataKey="value"
              >
                {categoryData.map((entry, idx) => (
                  <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val) => [`${val} adet`, 'Satış']}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
