import { useEffect, useState, useCallback } from "react";
import { Database, Radio, Zap, Play, Pause } from "lucide-react";
import {
  API_BASE_URL,
  createSignalRConnection,
} from "./services/signalrClient";
import KpiCards from "./components/KpiCards";
import ChartsGrid from "./components/ChartsGrid";
import ProductTable from "./components/ProductTable";
import ActivityFeed from "./components/ActivityFeed";

const INITIAL_SNAPSHOT = {
  products: [],
  recentSales: [],
  totalRevenue: 0,
  totalSold: 0,
  totalStock: 0,
  lowStockCount: 0,
  databaseConnected: false,
  databaseError: null,
  timestamp: new Date().toISOString(),
  lastChangeEvent: null,
};

export default function App() {
  const [snapshot, setSnapshot] = useState(INITIAL_SNAPSHOT);
  const [hubStatus, setHubStatus] = useState("disconnected"); // connected | reconnecting | disconnected
  const [events, setEvents] = useState([]);
  const [autoSimulate, setAutoSimulate] = useState(false);
  const [actionError, setActionError] = useState(null);

  const handleSnapshotUpdate = useCallback((data) => {
    setSnapshot(data);
  }, []);

  useEffect(() => {
    const connection = createSignalRConnection({
      onUpdate: handleSnapshotUpdate,
      onChange: (change) => {
        setEvents((prev) => [{
          id: change.id,
          type: change.changeType,
          message: `${change.tableName}: ${change.changeType} (ID: ${change.entity.id})`,
          timestamp: change.timestamp,
        }, ...prev].slice(0, 25));
      },
      onStatusChange: (status) => {
        setHubStatus(status);
        if (status !== "connected") {
          setSnapshot((prev) => ({ ...prev, databaseConnected: false, databaseError: "SignalR bağlantısı bekleniyor." }));
        }
      },
      onError: (message) => {
        setSnapshot((prev) => ({ ...prev, databaseConnected: false, databaseError: message }));
      },
      onSubscriptionError: (message) => {
        setSnapshot((prev) => ({ ...prev, subscriptionError: message }));
      },
    });

    void connection.start();

    return () => {
      void connection.stop();
    };
  }, [handleSnapshotUpdate]);

  const triggerSale = useCallback(async (productId = null) => {
    const query = productId ? `?productId=${productId}&quantity=1` : "";
    try {
      const response = await fetch(`${API_BASE_URL}/api/simulate-sale${query}`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setActionError(null);
    } catch (error) {
      console.error("Satış işlemi başarısız:", error);
      setAutoSimulate(false);
      setActionError("Satış işlemi başarısız. Backend satış endpointini kontrol edin.");
    }
  }, []);

  const triggerRestock = useCallback(async (productId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/products/${productId}/restock?amount=20`,
        {
          method: "POST",
        },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setActionError(null);
    } catch (error) {
      console.error("Stok işlemi başarısız:", error);
      setActionError("Stok işlemi başarısız. Backend stok endpointini kontrol edin.");
    }
  }, []);

  useEffect(() => {
    if (!autoSimulate) return;
    const id = setInterval(() => {
      triggerSale();
    }, 2500);
    return () => clearInterval(id);
  }, [autoSimulate, triggerSale]);

  const statusLabel =
    hubStatus === "connected"
      ? "SignalR: Canlı"
      : hubStatus === "reconnecting"
        ? "SignalR: Bağlanıyor..."
        : "SignalR: Kapalı";

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="header-title">
          <h1>
            <Radio size={24} color="#06b6d4" />
            E-Ticaret Gerçek Zamanlı Veri Paneli
          </h1>
          <p>
            MSSQL (localhost) + ASP.NET Core SignalR + React Canlı Grafik İzleme
          </p>
        </div>

        <div className="header-actions">
          <div className="status-pill">
            <span className={`status-dot ${hubStatus}`} />
            {statusLabel}
          </div>

          <div className="status-pill">
            <Database
              size={14}
              color={snapshot.databaseConnected ? "#10b981" : "#f59e0b"}
            />
            {snapshot.databaseConnected
              ? "MSSQL: Bağlı"
              : "MSSQL: Veri bekleniyor"}
          </div>

          <button className="btn btn-primary" onClick={() => triggerSale()}>
            <Zap size={16} /> Rastgele Satış Yap
          </button>

          <button
            className={`btn btn-secondary ${autoSimulate ? "active" : ""}`}
            onClick={() => setAutoSimulate((v) => !v)}
          >
            {autoSimulate ? <Pause size={16} /> : <Play size={16} />}
            {autoSimulate ? "Oto-Simülasyonu Durdur" : "Oto-Simülasyon"}
          </button>
        </div>
      </header>

      {!snapshot.databaseConnected && (
        <div className="db-banner">
          <span>
            <strong>Veritabanı verileri kullanılamıyor:</strong>{" "}
            {snapshot.databaseError || "Sunucu bağlantısı bekleniyor."}
          </span>
        </div>
      )}
      {snapshot.subscriptionError && (
        <div className="db-banner" role="alert">{snapshot.subscriptionError}</div>
      )}
      {actionError && <div className="db-banner" role="alert">{actionError}</div>}

      <KpiCards snapshot={snapshot} />
      <ChartsGrid snapshot={snapshot} />

      <div className="bottom-grid">
        <ProductTable
          products={snapshot.products || []}
          onQuickSale={(id) => triggerSale(id)}
          onRestock={triggerRestock}
        />
        <ActivityFeed events={events} />
      </div>
    </div>
  );
}
