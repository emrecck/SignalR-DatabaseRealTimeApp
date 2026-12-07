-- =============================================================
-- SignalR E-Ticaret Gerçek Zamanlı İzleme Veritabanı Kurulumu
-- Hedef: MSSQL Server (localhost)
-- =============================================================

IF DB_ID('ECommerceRealtimeDb') IS NULL
BEGIN
    CREATE DATABASE ECommerceRealtimeDb;
END
GO

USE ECommerceRealtimeDb;
GO

IF OBJECT_ID('dbo.Sales', 'U') IS NOT NULL DROP TABLE dbo.Sales;
IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;
GO

CREATE TABLE dbo.Products (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Category NVARCHAR(80) NOT NULL,
    Price DECIMAL(18, 2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    MinStockLevel INT NOT NULL DEFAULT 15,
    SoldQuantity INT NOT NULL DEFAULT 0,
    UpdatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);
GO

CREATE TABLE dbo.Sales (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ProductId INT NOT NULL FOREIGN KEY REFERENCES dbo.Products(Id) ON DELETE CASCADE,
    Quantity INT NOT NULL,
    TotalAmount DECIMAL(18, 2) NOT NULL,
    SoldAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);
GO

-- Örnek Başlangıç Verileri (Dummy Data)
INSERT INTO dbo.Products (Name, Category, Price, StockQuantity, MinStockLevel, SoldQuantity)
VALUES
    (N'Kablosuz Kulaklık Pro', N'Elektronik', 2499.00, 42, 15, 128),
    (N'Mekanik Klavye RGB', N'Bilgisayar', 1850.00, 12, 15, 94),
    (N'Akıllı Saat Series X', N'Giyilebilir', 4299.00, 28, 10, 76),
    (N'4K Oyuncu Monitörü 27"', N'Bilgisayar', 8990.00, 8, 10, 52),
    (N'Ergonomik Ofis Koltuğu', N'Mobilya', 5400.00, 19, 8, 41),
    (N'USB-C Hızlı Şarj Adaptörü', N'Aksesuar', 650.00, 85, 20, 215),
    (N'Bluetooth Hoparlör Mini', N'Elektronik', 1290.00, 14, 15, 110);
GO

INSERT INTO dbo.Sales (ProductId, Quantity, TotalAmount, SoldAt)
VALUES
    (1, 2, 4998.00, DATEADD(MINUTE, -25, GETUTCDATE())),
    (6, 3, 1950.00, DATEADD(MINUTE, -18, GETUTCDATE())),
    (3, 1, 4299.00, DATEADD(MINUTE, -12, GETUTCDATE())),
    (2, 2, 3700.00, DATEADD(MINUTE, -7, GETUTCDATE())),
    (4, 1, 8990.00, DATEADD(MINUTE, -3, GETUTCDATE()));
GO

-- Canlı Test İçin Örnek Güncelleme Sorgusu:
-- UPDATE dbo.Products SET StockQuantity = StockQuantity - 2, SoldQuantity = SoldQuantity + 2, UpdatedAt = GETUTCDATE() WHERE Id = 1;
