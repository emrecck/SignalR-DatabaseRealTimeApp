# SignalR + MSSQL Gerçek Zamanlı E-Ticaret Paneli

MSSQL (`localhost`) üzerindeki ürün, stok ve satış değişikliklerini **ASP.NET Core SignalR** aracılığıyla **React** arayüzüne anlık olarak aktaran e-ticaret veri izleme uygulaması.

## Proje Yapısı

- `backend/` — ASP.NET Core SignalR Hub (`/hubs/ecommerce`) ve `Products` / `Sales` tabloları için `SqlTableDependency` abonelikleri
- `frontend/` — React + Vite + `@microsoft/signalr` + `recharts` + `lucide-react`
- `database/setup.sql` — MSSQL `ECommerceRealtimeDb` veritabanı, `Products` ve `Sales` tabloları ile örnek dummy veriler

## Kurulum ve Çalıştırma

### 1. Veritabanı (MSSQL localhost)
`backend/appsettings.json` içindeki `DefaultConnection` değerini kendi SQL Server örneğinize göre düzenleyin. SQL Server Authentication kullanıyorsanız parolayı kaynak koduna yazmak yerine ortam değişkeni veya .NET User Secrets kullanın.

Veritabanı ve tabloları oluşturmak için `database/setup.sql` betiğini SSMS veya Azure Data Studio üzerinden çalıştırabilirsiniz. **Dikkat:** Betik mevcut `Sales` ve `Products` tablolarını silip yeniden oluşturur. Demo modu yoktur; backend başlamadan önce veritabanı ve tablolar mevcut olmalıdır.

Veritabanında SQL Server Service Broker etkin olmalı ve bağlantı kullanıcısı SqlTableDependency'nin izleme nesnelerini oluşturma ve kullanma izinlerine sahip olmalıdır. Abonelik başlatma veya dinleme hataları için backend günlüklerini kontrol edin.

### 2. Backend (ASP.NET Core SignalR)
```powershell
cd backend
dotnet run
```
Backend `http://localhost:5008` adresinde çalışır.

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm run dev
```
Frontend `http://localhost:5173` adresinde açılır.

## Canlı veri

Bağlantı kurulduğunda ve yeniden kurulduğunda istemci SignalR üzerinden güncel panel verisini ister. `Products` veya `Sales` tablosunda INSERT, UPDATE veya DELETE olduğunda değişen satır ve işlem türü `ReceiveDatabaseChange` ile gönderilir; istemci paneli yeniden okuyarak grafikleri ve toplamları günceller. Satış grafiği son 50 işlemi, gelir ve satış adedi tüm `Sales` kayıtlarını, ürün grafikleri ise `Products` sütunlarını gösterir. Dolayısıyla bir satış eklendiğinde ürünün stok veya `SoldQuantity` alanlarının da değişmesi isteniyorsa bunlar ayrıca güncellenmelidir.

Mevcut satış simülasyonu ve stok ekleme düğmelerinin çağırdığı HTTP endpointleri bu backend'de henüz uygulanmamıştır; bu düğmeler kullanıldığında hata gösterilir. Canlı akışı sınamak için mevcut verilerinizi değiştirmeden önce yedek alın, ardından örneğin bir ürünün stok miktarını SQL ile güncelleyin.
