import { Plus, ShoppingCart } from 'lucide-react';

export default function ProductTable({ products, onQuickSale, onRestock }) {
  const formatPrice = (val) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(val || 0);

  return (
    <div className="card">
      <div className="chart-card-header">
        <h2>Ürünler ve Canlı Stok Durumu</h2>
        <span>{products.length} ürün listeleniyor</span>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Ürün</th>
              <th>Kategori</th>
              <th>Fiyat</th>
              <th>Stok</th>
              <th>Satılan</th>
              <th>Durum</th>
              <th>Hızlı İşlem</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const isOut = p.stockQuantity <= 0;
              const isLow = !isOut && p.stockQuantity <= p.minStockLevel;
              const ratio = Math.min(100, Math.round((p.stockQuantity / Math.max(1, p.minStockLevel * 3)) * 100));
              const barColor = isOut ? '#f43f5e' : isLow ? '#f59e0b' : '#10b981';

              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td style={{ color: '#94a3b8' }}>{p.category}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.stockQuantity} adet</div>
                    <div className="stock-bar-bg">
                      <div
                        className="stock-bar-fill"
                        style={{ width: `${ratio}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </td>
                  <td>{p.soldQuantity}</td>
                  <td>
                    {isOut ? (
                      <span className="badge badge-danger">Tükendi</span>
                    ) : isLow ? (
                      <span className="badge badge-warn">Kritik</span>
                    ) : (
                      <span className="badge badge-ok">Stokta</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onQuickSale(p.id)}
                        disabled={isOut}
                        title="1 Adet Satış Yap"
                      >
                        <ShoppingCart size={13} /> Sat
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onRestock(p.id)}
                        title="+20 Stok Ekle"
                      >
                        <Plus size={13} /> 20
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
