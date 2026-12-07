import * as signalR from "@microsoft/signalr";

const HUB_URL =
  import.meta.env.VITE_SIGNALR_HUB_URL ||
  "http://localhost:5008/hubs/ecommerce";
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5008";

export function createSignalRConnection({ onUpdate, onChange, onStatusChange, onError, onSubscriptionError }) {
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL)
    .withAutomaticReconnect([0, 2000, 5000, 10000])
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  let stopped = false;
  let retryTimer;
  let refreshTimer;
  let refreshing = false;
  let refreshPending = false;

  async function refreshSnapshot() {
    clearTimeout(refreshTimer);
    refreshPending = true;
    if (refreshing) return;
    refreshing = true;
    try {
      while (refreshPending && !stopped && connection.state === signalR.HubConnectionState.Connected) {
        refreshPending = false;
        const snapshot = await connection.invoke("RequestSnapshot");
        if (!stopped) onUpdate(snapshot);
      }
    } catch (error) {
      console.error("Panel verileri alınamadı:", error);
      if (!stopped) {
        onError("Veritabanı verileri alınamadı. Sunucu günlüklerini kontrol edin.");
        refreshTimer = setTimeout(refreshSnapshot, 5000);
      }
    } finally {
      refreshing = false;
      if (refreshPending && !stopped && connection.state === signalR.HubConnectionState.Connected) {
        void refreshSnapshot();
      }
    }
  }

  connection.on("ReceiveDatabaseChange", (change) => {
    onChange(change);
    void refreshSnapshot();
  });
  connection.on("ReceiveSubscriptionError", onSubscriptionError);

  connection.onreconnecting(() => {
    onStatusChange("reconnecting");
  });

  connection.onreconnected(() => {
    onStatusChange("connected");
    void refreshSnapshot();
  });

  connection.onclose(() => {
    if (!stopped) {
      onStatusChange("disconnected");
      retryTimer = setTimeout(start, 5000);
    }
  });

  async function start() {
    if (stopped) return;
    try {
      await connection.start();
      if (!stopped) {
        onStatusChange("connected");
        void refreshSnapshot();
      }
    } catch (error) {
      if (!stopped) {
        console.error("SignalR bağlantısı kurulamadı:", error);
        onStatusChange("disconnected");
        retryTimer = setTimeout(start, 5000);
      }
    }
  }

  return {
    start,
    stop: () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(refreshTimer);
      return connection.stop();
    },
  };
}
