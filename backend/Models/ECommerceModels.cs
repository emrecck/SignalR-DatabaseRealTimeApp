namespace ECommerceRealtime.Api.Models;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public int MinStockLevel { get; set; } = 15;
    public int SoldQuantity { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class SaleRecord
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime SoldAt { get; set; } = DateTime.UtcNow;
}

public class ChangeEvent
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N")[..8];
    public string Type { get; set; } = "INFO"; // INSERT, UPDATE, DELETE, SALE, RESTOCK
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class DashboardSnapshot
{
    public List<Product> Products { get; set; } = new();
    public List<SaleRecord> RecentSales { get; set; } = new();
    public decimal TotalRevenue { get; set; }
    public int TotalSold { get; set; }
    public int TotalStock { get; set; }
    public int LowStockCount { get; set; }
    public bool DatabaseConnected { get; set; }
    public string? DatabaseError { get; set; }
    public string? SubscriptionError { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public ChangeEvent? LastChangeEvent { get; set; }
}
